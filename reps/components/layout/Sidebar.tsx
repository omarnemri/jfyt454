"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import {
  Home, TrendingUp, Compass, Bell, History, Heart, BookmarkIcon,
  Upload, BarChart3, Settings, Shield, Users,
  Gamepad2, Music, Trophy, Cpu, GraduationCap, Laugh, Globe, Utensils,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const mainLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/trending", label: "Trending", icon: TrendingUp },
  { href: "/explore", label: "Explore", icon: Compass },
];

const categories = [
  { href: "/explore?category=Gaming", label: "Gaming", icon: Gamepad2 },
  { href: "/explore?category=Music", label: "Music", icon: Music },
  { href: "/explore?category=Sports", label: "Sports", icon: Trophy },
  { href: "/explore?category=Technology", label: "Technology", icon: Cpu },
  { href: "/explore?category=Education", label: "Education", icon: GraduationCap },
  { href: "/explore?category=Comedy", label: "Comedy", icon: Laugh },
  { href: "/explore?category=Travel", label: "Travel", icon: Globe },
  { href: "/explore?category=Food", label: "Food", icon: Utensils },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const pathname = usePathname();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-30 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed left-0 top-14 bottom-0 z-40 bg-zinc-900/80 backdrop-blur-md border-r border-zinc-800/60 overflow-y-auto transition-all duration-300",
          isOpen
            ? "w-60 translate-x-0"
            : "-translate-x-full lg:translate-x-0 lg:w-16 xl:w-60"
        )}
      >
        <nav className="p-2 space-y-0.5">
          <SidebarSection>
            {mainLinks.map((link) => (
              <SidebarLink
                key={link.href}
                href={link.href}
                label={link.label}
                icon={<link.icon className="w-4 h-4 shrink-0" />}
                active={pathname === link.href}
                isOpen={isOpen}
                onClick={onClose}
              />
            ))}
          </SidebarSection>

          {user && (
            <SidebarSection title="Library" isOpen={isOpen}>
              <SidebarLink href="/notifications" label="Notifications" icon={<Bell className="w-4 h-4 shrink-0" />} active={pathname === "/notifications"} isOpen={isOpen} onClick={onClose} />
              <SidebarLink href="/history" label="Watch History" icon={<History className="w-4 h-4 shrink-0" />} active={pathname === "/history"} isOpen={isOpen} onClick={onClose} />
              <SidebarLink href="/liked" label="Liked Videos" icon={<Heart className="w-4 h-4 shrink-0" />} active={pathname === "/liked"} isOpen={isOpen} onClick={onClose} />
              <SidebarLink href="/playlists" label="Playlists" icon={<BookmarkIcon className="w-4 h-4 shrink-0" />} active={pathname === "/playlists"} isOpen={isOpen} onClick={onClose} />
            </SidebarSection>
          )}

          {user && (
            <SidebarSection title="Creator" isOpen={isOpen}>
              <SidebarLink href="/upload" label="Upload" icon={<Upload className="w-4 h-4 shrink-0" />} active={pathname === "/upload"} isOpen={isOpen} onClick={onClose} />
              <SidebarLink href="/dashboard" label="Dashboard" icon={<BarChart3 className="w-4 h-4 shrink-0" />} active={pathname.startsWith("/dashboard")} isOpen={isOpen} onClick={onClose} />
            </SidebarSection>
          )}

          <SidebarSection title="Browse" isOpen={isOpen}>
            {categories.map((cat) => (
              <SidebarLink
                key={cat.href}
                href={cat.href}
                label={cat.label}
                icon={<cat.icon className="w-4 h-4 shrink-0" />}
                active={pathname === cat.href}
                isOpen={isOpen}
                onClick={onClose}
              />
            ))}
          </SidebarSection>

          {(user?.role === "ADMIN" || user?.role === "MODERATOR") && (
            <SidebarSection title="Admin" isOpen={isOpen}>
              <SidebarLink href="/admin" label="Admin Panel" icon={<Shield className="w-4 h-4 shrink-0" />} active={pathname.startsWith("/admin")} isOpen={isOpen} onClick={onClose} />
              <SidebarLink href="/admin/users" label="Users" icon={<Users className="w-4 h-4 shrink-0" />} active={pathname === "/admin/users"} isOpen={isOpen} onClick={onClose} />
            </SidebarSection>
          )}

          <SidebarSection>
            <SidebarLink href="/settings" label="Settings" icon={<Settings className="w-4 h-4 shrink-0" />} active={pathname === "/settings"} isOpen={isOpen} onClick={onClose} />
          </SidebarSection>
        </nav>
      </aside>
    </>
  );
}

function SidebarSection({ children, title, isOpen }: { children: React.ReactNode; title?: string; isOpen?: boolean }) {
  return (
    <div className="pt-4 first:pt-0">
      {title && (
        <p className="px-3 pb-1.5 text-[9px] font-semibold text-zinc-600 uppercase tracking-[0.12em] hidden xl:block">
          {title}
        </p>
      )}
      <div className="space-y-px">{children}</div>
      <div className="mt-4 border-b border-zinc-800/50" />
    </div>
  );
}

function SidebarLink({
  href, label, icon, active, isOpen, onClick,
}: {
  href: string; label: string; icon: React.ReactNode;
  active: boolean; isOpen: boolean; onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "relative flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-150 group",
        active
          ? "text-zinc-100"
          : "text-zinc-500 hover:text-zinc-300"
      )}
    >
      {active && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-indigo-500 rounded-r-full" />
      )}
      <span className={cn(
        "transition-colors",
        active ? "text-indigo-400" : "text-zinc-500 group-hover:text-zinc-400"
      )}>
        {icon}
      </span>
      <span className={cn(
        "truncate transition-all",
        isOpen ? "block" : "xl:block hidden",
        active ? "font-semibold" : "font-normal"
      )}>
        {label}
      </span>
    </Link>
  );
}
