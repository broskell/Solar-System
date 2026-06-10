import type { Metadata } from "next";
import "./globals.css";
import { AccessibilityProvider } from "@/context/AccessibilityContext";

export const metadata: Metadata = {
  title: "Out of the Dark | Immersive Solar System Scrollytelling",
  description: "A cinematic, physics-based scrollytelling journey through the Solar System. Experience scale realism, eclipses, spacetime gravity grids, and the cosmic web.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AccessibilityProvider>
          {children}
        </AccessibilityProvider>
      </body>
    </html>
  );
}
