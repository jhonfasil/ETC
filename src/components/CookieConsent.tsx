"use client";

import { useState, useEffect } from "react";
import { X, Cookie } from "lucide-react";
import Link from "next/link";

export default function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already consented
    const consent = localStorage.getItem("etcstack_cookie_consent");
    if (!consent) {
      // Show popup after a short delay for smooth entrance
      const timer = setTimeout(() => setIsVisible(true), 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem("etcstack_cookie_consent", "accepted");
    setIsVisible(false);
  };

  const handleDecline = () => {
    // NOTE: For true GDPR compliance, declining would require setting cookies 
    // to block analytics/ads, but for this structure, we simply hide the banner.
    localStorage.setItem("etcstack_cookie_consent", "declined");
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-4 right-4 md:left-auto md:right-6 z-[100] flex justify-center md:justify-end animate-in slide-in-from-bottom duration-500 fade-in">
      <div className="bg-[#15151C] border border-[#2A2A35] rounded-2xl shadow-2xl p-6 max-w-md w-full flex flex-col relative backdrop-blur-xl bg-opacity-95">
        <button 
          onClick={handleDecline} 
          className="absolute top-3 right-3 text-gray-500 hover:text-white transition-colors"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="flex items-start gap-4 mb-4">
          <div className="bg-purple-500/10 p-3 rounded-full shrink-0 border border-purple-500/20">
            <Cookie className="text-purple-400" size={24} />
          </div>
          <div>
            <h3 className="text-white font-bold text-lg mb-1">We value your privacy</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              We use cookies to enhance your browsing experience and analyze our traffic. 
              By clicking "Accept", you consent to our use of cookies. 
              Read our <Link href="/privacy" className="text-purple-400 hover:underline hover:text-purple-300 transition-colors">Privacy Policy</Link>.
            </p>
          </div>
        </div>

        <div className="flex gap-3 w-full">
          <button 
            onClick={handleDecline}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium bg-[#1E1E24] text-gray-300 border border-[#2A2A35] hover:text-white hover:border-gray-500 hover:bg-[#2A2A35] transition-all"
          >
            Decline
          </button>
          <button 
            onClick={handleAccept}
            className="flex-1 px-6 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:shadow-lg hover:shadow-purple-500/20 hover:opacity-90 transition-all"
          >
            Accept Cookies
          </button>
        </div>
      </div>
    </div>
  );
}