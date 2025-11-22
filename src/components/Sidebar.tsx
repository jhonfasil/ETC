"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Layout, Code, FileText, Terminal, Menu, X, Lock, User, LogIn, MonitorPlay, ChevronUp, LogOut } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";

const menuItems = [
  { name: "Projects", href: "/", icon: Layout },
  { name: "Source Code", href: "/source-code", icon: Code },
  { name: "Courses", href: "/courses", icon: MonitorPlay },
  { name: "Posts", href: "/posts", icon: FileText },
];

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const pathname = usePathname();
  const { user, profile } = useAuth();
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setIsProfileOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-[#15151C] text-white rounded-lg border border-[#2A2A35] shadow-lg hover:bg-[#1E1E24] transition-colors"
        aria-label="Toggle Menu"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {isOpen && <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setIsOpen(false)} />}

      <aside className={`fixed top-0 left-0 z-50 h-screen w-64 bg-[#0a0a0e] border-r border-[#1F1F23] flex flex-col transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        <div className="p-6 border-b border-[#1F1F23]">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Terminal className="text-purple-500" />ETCstack<span className="text-purple-500">.</span>
          </h1>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-2">Menu</p>
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" : "text-gray-400 hover:bg-[#1F1F23] hover:text-white"}`}
              >
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
              </Link>
            );
          })}

          {profile?.role === "admin" && (
            <>
              <p className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 mt-6">Management</p>
              <Link href="/admin" onClick={() => setIsOpen(false)} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${pathname === "/admin" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" : "text-gray-400 hover:bg-[#1F1F23] hover:text-white"}`}>
                <Lock size={20} /> <span className="font-medium">Admin Panel</span>
              </Link>
            </>
          )}
        </nav>

        <div className="p-4 border-t border-[#1F1F23]">
          {user ? (
             <div className="relative" ref={profileRef}>
               {/* Dropdown Menu */}
               {isProfileOpen && (
                 <div className="absolute bottom-full left-0 w-full mb-2 bg-[#15151C] border border-[#2A2A35] rounded-xl shadow-xl overflow-hidden animate-in slide-in-from-bottom-2">
                   <button 
                     onClick={handleLogout}
                     className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-[#1E1E24] transition-colors text-sm font-medium"
                   >
                     <LogOut size={16} /> Sign Out
                   </button>
                 </div>
               )}

               {/* User Profile Button */}
               <button 
                 onClick={() => setIsProfileOpen(!isProfileOpen)}
                 className="w-full bg-[#15151C] p-3 rounded-lg border border-[#2A2A35] flex items-center gap-3 hover:border-purple-500/50 transition-colors group"
               >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col overflow-hidden text-left flex-1">
                  <span className="text-sm font-medium text-white truncate">{profile?.role === "admin" ? "Admin" : "User"}</span>
                  <span className="text-xs text-gray-500 truncate group-hover:text-gray-400 transition-colors">{user.email}</span>
                </div>
                <ChevronUp size={16} className={`text-gray-500 transition-transform duration-200 ${isProfileOpen ? "rotate-180" : ""}`} />
              </button>
            </div>
          ) : (
            <Link href="/auth" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 w-full bg-[#15151C] border border-[#2A2A35] text-gray-300 py-3 rounded-lg hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all">
               <LogIn size={18} /><span className="font-medium">Sign In</span>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}