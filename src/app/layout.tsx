import type { Metadata } from "next";
import { Orbitron, Share_Tech_Mono, Rajdhani } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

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
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          className="fixed top-0 left-0 w-full h-full object-cover -z-10 brightness-[.4] contrast-[1.2]"
        >
          <source src="/videos/bg.mp4" type="video/mp4" />
        </video>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
