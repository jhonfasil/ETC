import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import Sidebar from "../components/Sidebar"; 
import CookieConsent from "@/components/CookieConsent"; // Import Cookie Consent

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ETCstack | Full Stack Web Development",
  description: "Full Stack Web Development Projects, Courses, and Blog",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#0F0F15] text-white min-h-screen`}>
        <AuthProvider>
          <div className="flex min-h-screen">
            {/* The Sidebar stays fixed on the left */}
            <Sidebar />
            
            {/* Main Content Area */}
            <main className="flex-1 md:ml-64 p-8">
              {children}
            </main>
          </div>
          
          {/* Global Cookie Consent Popup */}
          <CookieConsent />
        </AuthProvider>
      </body>
    </html>
  );
}