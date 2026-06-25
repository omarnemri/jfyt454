"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/ui/Logo";
import { cn, getInitials } from "@/lib/utils";
import {
  Search, Upload, Bell, Menu, Sun, Moon, ChevronDown,
  User, Settings, LogOut, Shield, BarChart3,
} from "lucide-react";

export function Navbar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [notifCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("reps-theme") || "dark";
    setIsDark(stored === "dark");
    document.documentElement.classList.toggle("dark", stored === "dark");
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem("reps-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800/50">
      <div className="flex items-center h-full px-4 gap-4">
        <button
          onClick={onMenuToggle}
          className="p-1.5 rounded-md hover:bg-zinc-800/70 transition-colors text-zinc-500 hover:text-zinc-300"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/" className="shrink-0">
          <Logo size="sm" />
        </Link>

        <form onSubmit={handleSearch} className="flex-1 max-w-lg mx-auto">
          <div className="relative flex items-center">
            <Search className="absolute left-3 w-3.5 h-3.5 text-zinc-600 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos, creators..."
              className="w-full h-8 pl-9 pr-4 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-600/70 focus:ring-1 focus:ring-indigo-600/30 text-sm transition-all"
            />
          </div>
        </form>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-md hover:bg-zinc-800/70 transition-colors text-zinc-500 hover:text-zinc-300"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <>
              <Link
                href="/upload"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold tracking-wide transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
              </Link>

              <Link
                href="/notifications"
                className="relative p-1.5 rounded-md hover:bg-zinc-800/70 transition-colors text-zinc-500 hover:text-zinc-300"
              >
                <Bell className="w-4 h-4" />
                {notifCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-indigo-600 rounded-full text-white text-[9px] flex items-center justify-center font-bold">
                    {notifCount > 9 ? "9+" : notifCount}
                  </span>
                )}
              </Link>

              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-1.5 p-1 rounded-md hover:bg-zinc-800/70 transition-colors"
                >
                  <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold overflow-hidden">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.displayName} className="w-full h-full object-cover" />
                    ) : (
                      getInitials(user.displayName)
                    )}
                  </div>
                  <ChevronDown className="w-3 h-3 text-zinc-600 hidden sm:block" />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 top-10 w-52 bg-zinc-900 border border-zinc-800/80 rounded-lg shadow-2xl shadow-black/60 py-1 z-50">
                    <div className="px-3 py-2.5 border-b border-zinc-800/80">
                      <p className="font-semibold text-zinc-100 text-sm tracking-tight">{user.displayName}</p>
                      <p className="text-zinc-500 text-xs mt-0.5">@{user.username}</p>
                    </div>
                    <div className="py-1">
                      <DropdownItem href={`/channel/${user.username}`} icon={<User className="w-3.5 h-3.5" />} label="Your Channel" onClick={() => setShowDropdown(false)} />
                      <DropdownItem href="/dashboard" icon={<BarChart3 className="w-3.5 h-3.5" />} label="Creator Dashboard" onClick={() => setShowDropdown(false)} />
                      <DropdownItem href="/settings" icon={<Settings className="w-3.5 h-3.5" />} label="Settings" onClick={() => setShowDropdown(false)} />
                      {(user.role === "ADMIN" || user.role === "MODERATOR") && (
                        <DropdownItem href="/admin" icon={<Shield className="w-3.5 h-3.5" />} label="Admin Panel" onClick={() => setShowDropdown(false)} />
                      )}
                      <div className="border-t border-zinc-800/80 mt-1 pt-1">
                        <button
                          onClick={() => { setShowDropdown(false); logout(); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-red-400/80 hover:text-red-400 hover:bg-zinc-800/60 transition-colors text-sm"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-md text-sm font-medium text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold tracking-wide transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function DropdownItem({ href, icon, label, onClick }: { href: string; icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2 text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100 transition-colors text-sm"
    >
      {icon}
      {label}
    </Link>
  );
}
