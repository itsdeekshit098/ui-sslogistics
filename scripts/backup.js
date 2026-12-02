/* eslint-disable @typescript-eslint/no-require-imports */
const { createClient } = require("@supabase/supabase-js");
const ws = require("ws");
const { google } = require("googleapis");
const fs = require("fs");
const path = require("path");

// Environment Variables required from GitHub Actions
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
// The app's two buckets. SUPABASE_BUCKETS (comma separated) can override; the old
// single SUPABASE_BUCKET secret is deliberately ignored (it pointed at "documents").
const SUPABASE_BUCKETS = (
  process.env.SUPABASE_BUCKETS || "vehicle-documents,attachments"
)
  .split(",")
  .map((b) => b.trim())
  .filter(Boolean);
const failures = [];
let downloadedCount = 0;
const GDRIVE_CLIENT_ID = process.env.GDRIVE_CLIENT_ID;
const GDRIVE_CLIENT_SECRET = process.env.GDRIVE_CLIENT_SECRET;
const GDRIVE_REFRESH_TOKEN = process.env.GDRIVE_REFRESH_TOKEN;
const GDRIVE_FOLDER_ID = process.env.GDRIVE_FOLDER_ID;

const DB_DUMP_FILE = "db-backup.sql";
const STORAGE_DUMP_DIR = "storage-backup";
const ZIP_FILE_NAME = `backup-${new Date().toISOString().split("T")[0]}.zip`;

if (
  !SUPABASE_URL ||
  !SUPABASE_SERVICE_KEY ||
  !GDRIVE_FOLDER_ID ||
  !GDRIVE_CLIENT_ID ||
  !GDRIVE_CLIENT_SECRET ||
  !GDRIVE_REFRESH_TOKEN
) {
  console.error("Missing required environment variables for OAuth2/Supabase.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  realtime: { transport: ws },
});

async function downloadFolder(bucketName, folderPath = "") {
  console.log(`Listing files in ${bucketName}/${folderPath || "<root>"}`);

  let allFiles = [];
  let currentOffset = 0;
  const limit = 1000;

  while (true) {
    const { data: files, error } = await supabase.storage
      .from(bucketName)
      .list(folderPath, {
        limit: limit,
        offset: currentOffset,
      });

    if (error) {
      console.error("Error listing files:", error);
      failures.push(`list ${bucketName}/${folderPath}`);
      return;
    }

    if (!files || files.length === 0) {
      break;
    }

    allFiles.push(...files);

    if (files.length < limit) {
      break;
    }

    currentOffset += limit;
  }

  if (allFiles.length === 0) {
    return;
  }

  for (const file of allFiles) {
    const fullPath = folderPath ? `${folderPath}/${file.name}` : file.name;

    // If there is no metadata, Supabase treats it as a folder representation
    if (!file.metadata) {
      if (file.name !== ".emptyFolderPlaceholder") {
        await downloadFolder(bucketName, fullPath);
      }
      continue;
    }

    console.log(`Downloading: ${fullPath}`);
    const { data: fileData, error: downloadError } = await supabase.storage
      .from(bucketName)
      .download(fullPath);

    if (downloadError) {
      console.error(`Failed to download ${fullPath}:`, downloadError);
      failures.push(`download ${bucketName}/${fullPath}`);
      continue;
    }

    const buffer = Buffer.from(await fileData.arrayBuffer());

    // Create local directory if needed
    const localDir = path.join(STORAGE_DUMP_DIR, bucketName, folderPath);
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }

    const localPath = path.join(STORAGE_DUMP_DIR, bucketName, fullPath);
    fs.writeFileSync(localPath, buffer);
    downloadedCount++;
  }
}

async function createZip() {
  console.log(`Creating zip archive: ${ZIP_FILE_NAME}`);
  const { ZipArchive } = await import("archiver");
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(ZIP_FILE_NAME);
    const archive = new ZipArchive({
      zlib: { level: 9 }, // maximum compression
    });

    output.on("close", function () {
      console.log(`Zip archive complete. ${archive.pointer()} total bytes.`);
      resolve();
    });

    archive.on("warning", function (err) {
      if (err.code === "ENOENT") {
        console.warn(err);
      } else {
        reject(err);
      }
    });

    archive.on("error", function (err) {
      reject(err);
    });

    archive.pipe(output);

    // Append the database dump if it exists
    if (fs.existsSync(DB_DUMP_FILE)) {
      archive.file(DB_DUMP_FILE, { name: DB_DUMP_FILE });
      console.log(`Added ${DB_DUMP_FILE} to zip.`);
    } else {
      console.warn(
        `WARNING: ${DB_DUMP_FILE} not found. Continuing without database dump.`,
      );
    }

    // Append the storage folder
    if (fs.existsSync(STORAGE_DUMP_DIR)) {
      archive.directory(STORAGE_DUMP_DIR, "storage");
      console.log(`Added storage directory to zip.`);
    }

    archive.finalize();
  });
}

async function uploadToGoogleDrive() {
  console.log("Authenticating with Google Drive via OAuth2 refresh token...");

  const oauth2Client = new google.auth.OAuth2(
    GDRIVE_CLIENT_ID,
    GDRIVE_CLIENT_SECRET,
    "https://developers.google.com/oauthplayground",
  );

  oauth2Client.setCredentials({
    refresh_token: GDRIVE_REFRESH_TOKEN,
  });

  const drive = google.drive({ version: "v3", auth: oauth2Client });

  console.log(`Uploading ${ZIP_FILE_NAME} to Google Drive...`);

  const fileMetadata = {
    name: ZIP_FILE_NAME,
    parents: [GDRIVE_FOLDER_ID],
  };

  const media = {
    mimeType: "application/zip",
    body: fs.createReadStream(ZIP_FILE_NAME),
  };

  try {
    const file = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: "id, name",
    });
    console.log(`Upload successful! File ID: ${file.data.id}`);
  } catch (err) {
    console.error("Error uploading to Google Drive:", err.message);
    if (err.response && err.response.data) {
      console.error(err.response.data);
    }
    process.exit(1);
  }
}

async function main() {
  try {
    if (!fs.existsSync(STORAGE_DUMP_DIR)) {
      fs.mkdirSync(STORAGE_DUMP_DIR, { recursive: true });
    }

    console.log("========= [1/3] Downloading Supabase Storage =========");
    for (const bucket of SUPABASE_BUCKETS) {
      await downloadFolder(bucket);
    }
    console.log(
      `Downloaded ${downloadedCount} files from ${SUPABASE_BUCKETS.join(", ")}.`,
    );
    if (failures.length > 0) {
      throw new Error(
        `${failures.length} storage listing/download failures, refusing to upload an incomplete backup:\n${failures.join("\n")}`,
      );
    }

    console.log("\n========= [2/3] Zipping Files =========");
    await createZip();

    console.log("\n========= [3/3] Uploading to Google Drive =========");
    await uploadToGoogleDrive();

    console.log("\n✅ Backup process completed successfully!");
  } catch (error) {
    console.error("Backup failed:", error);
    process.exit(1);
  }
}

main();
