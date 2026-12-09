import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Civix-Pulse | Smart City Grievance Intelligence",
  description: "AI-powered civic grievance management system for Telangana. Report, track, and resolve infrastructure issues through Telegram AI integration and real-time satellite monitoring.",
  keywords: "civic grievance, smart city, Telangana, Hyderabad, AI, infrastructure, Telegram bot",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body className="bg-black text-white antialiased">
        {children}
      </body>
    </html>
  );
}
