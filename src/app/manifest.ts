import type { MetadataRoute } from "next";

/**
 * Lets a phone put the admin portal on its home screen. Opened from that
 * icon it runs full screen, with no address bar ("standalone"), and starts
 * on the dashboard (which sends a signed-out person to /login). The page's
 * own `themeColor` meta (light and dark) still tints the status bar.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin",
    name: "SS Logistics",
    short_name: "SS Logistics",
    description: "Sri Srinivasa Secure Logistics operations portal",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    background_color: "#161d2d",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // The logo sits well inside the middle 80%, so the same picture survives an Android mask.
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
