import type { Metadata } from "next";
import { Orbitron, Share_Tech_Mono, Rajdhani } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Topography from "@/components/Topography";

const orbitron = Orbitron({ 
  subsets: ["latin"], 
  variable: "--font-display",
  weight: ["400", "600", "700", "900"]
});

const shareTechMono = Share_Tech_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: "400"
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "A JOSE | IT Portfolio",
  description: "Cybersecurity, Cloud, and AI Portfolio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${orbitron.variable} ${shareTechMono.variable} ${rajdhani.variable} antialiased`}
      >
        {/* Fixed full-screen background. pointer-events-none so it never blocks clicks;
            Topography listens on window, so hover and click effects still work. */}
        <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
          <Topography
            color="#cc0000"
            lineCount={22}
            lineWidth={1.2}
            elevation={1}
            foreground={0.2}
            tilt={32}
            speed={0.25}
            direction="forward"
            glow={0.6}
            depthOfField={0.4}
            fog={0.35}
            brightness={0.8}
            hoverEffect="lift"
            clickEffect="pulse"
          />
        </div>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
