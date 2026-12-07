import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@wrksz/themes/next";
import { AuthProvider } from "@/context/AuthContext";
import { MaintenanceProvider } from "@/context/MaintenanceContext";
import { MaintenanceGate } from "@/components/maintenanceGate";
import { StyledComponentsRegistry } from "@ui/styles/registry";
import { InstallAppListener } from "@/components/installApp";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sri Srinivasa Secure Logistics (SSLogistics)",
  description:
    "Premium transport and operations management by Sri Srinivasa Secure Logistics (SSL). Reliable and secure enterprise logistics solutions.",
  icons: {
    icon: "/favicon.png",
    // ?v= changes when the picture does: an iPhone keeps an icon it has seen.
    apple: "/icons/apple-touch-icon.png?v=2",
  },
  // Opened from the iPhone home screen, the portal runs full screen (see
  // app/manifest.ts for Android). "default" keeps a solid status bar, so the
  // top bar is not drawn under the clock.
  appleWebApp: {
    capable: true,
    title: "SS Logistics",
    statusBarStyle: "default",
  },
  keywords: [
    "srisrinivasasecurelogistics",
    "sri srinivasa secure logistics",
    "secure logistics",
    "sslogistics",
    "sri srinivasa",
    "ssl",
    "sstc",
    "sstcl",
    "sst",
    "transport",
    "transportation",
    "fleet management",
    "KIA Motors operations",
    "KIA logistics partner",
    "supply chain",
    "freight transport",
    "trucking",
    "commercial vehicles",
    "logistics management",
    "logistics company India",
  ],
};

// viewportFit "cover" lets the mobile app bar and drawer extend under the
// notch and home indicator (they pad themselves with env(safe-area-inset-*)).
// themeColor tints the phone browser chrome to match the app bar (--card).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#161d2d" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.variable} suppressHydrationWarning>
        <StyledComponentsRegistry>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <AuthProvider>
              <MaintenanceProvider>
                <MaintenanceGate>{children}</MaintenanceGate>
                <InstallAppListener />
              </MaintenanceProvider>
            </AuthProvider>
          </ThemeProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
