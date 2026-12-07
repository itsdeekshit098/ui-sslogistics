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
      { src: "/icons/icon-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any" },
      // A solid navy square, as the Flutter app's icon (a see-through one gets a white
      // backing on an iPhone). The logo sits inside the middle 80%, so it survives an Android mask.
      { src: "/icons/icon-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
