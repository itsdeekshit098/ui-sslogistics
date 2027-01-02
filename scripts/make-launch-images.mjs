/*
 * Draws the pictures an iPhone shows while the home-screen app opens, one per
 * screen size in src/app/launchScreens.json, and the same logo for the app's
 * own loading screen. Run it after changing that list or the icon:
 *   node scripts/make-launch-images.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const screens = JSON.parse(readFileSync(join(root, "src/app/launchScreens.json"), "utf8"));
const icon = join(root, "public/icons/icon-512.png");
const out = join(root, "public/icons/launch");
/** The icon's own navy, so its square edge does not show. */
const NAVY = "#0f172a";
/** Logo size in points; AdminBoot (admin/layout.styled.ts) uses the same. */
const LOGO = 200;

mkdirSync(out, { recursive: true });
await sharp(icon).resize(LOGO * 3).webp({ quality: 85 }).toFile(join(out, "logo.webp"));
// The same logo inside a script, for the screen the phone draws with no internet (public/opening.js).
const inline = await sharp(icon).resize(LOGO * 2).webp({ quality: 80 }).toBuffer();
writeFileSync(
  join(root, "public/openingLogo.js"),
  `/* Made by scripts/make-launch-images.mjs; do not edit. */\nself.OPENING_LOGO = "data:image/webp;base64,${inline.toString("base64")}";\n`,
);
for (const { width, height, ratio, clock } of screens) {
  const w = width * ratio;
  const h = height * ratio;
  const size = LOGO * ratio;
  // The app draws below the clock, so its middle is half the clock's height lower.
  const top = Math.round((h - size) / 2 + (clock * ratio) / 2);
  const logo = await sharp(icon).resize(size).toBuffer();
  await sharp({ create: { width: w, height: h, channels: 3, background: NAVY } })
    .composite([{ input: logo, left: Math.round((w - size) / 2), top }])
    .png({ palette: true, compressionLevel: 9 })
    .toFile(join(out, `${w}x${h}.png`));
}
