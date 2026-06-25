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

  const expanded = isOpen;

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-30 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed left-0 top-14 bottom-0 z-40 bg-zinc-950 border-r border-zinc-800/80 overflow-y-auto transition-all duration-200 scrollbar-hide",
          isOpen
            ? "w-56 translate-x-0"
            : "-translate-x-full lg:translate-x-0 lg:w-14 xl:w-52"
        )}
      >
        <nav className="py-4">
          <NavSection>
            {mainLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                icon={link.icon}
                active={pathname === link.href}
                expanded={expanded}
                onClick={onClose}
              />
            ))}
          </NavSection>

          {user && (
            <NavSection label="Library">
              <NavLink href="/notifications" label="Notifications" icon={Bell} active={pathname === "/notifications"} expanded={expanded} onClick={onClose} />
              <NavLink href="/history" label="History" icon={History} active={pathname === "/history"} expanded={expanded} onClick={onClose} />
              <NavLink href="/liked" label="Liked" icon={Heart} active={pathname === "/liked"} expanded={expanded} onClick={onClose} />
              <NavLink href="/playlists" label="Playlists" icon={BookmarkIcon} active={pathname === "/playlists"} expanded={expanded} onClick={onClose} />
            </NavSection>
          )}

          {user && (
            <NavSection label="Creator">
              <NavLink href="/upload" label="Upload" icon={Upload} active={pathname === "/upload"} expanded={expanded} onClick={onClose} />
              <NavLink href="/dashboard" label="Dashboard" icon={BarChart3} active={pathname.startsWith("/dashboard")} expanded={expanded} onClick={onClose} />
            </NavSection>
          )}

          <NavSection label="Browse">
            {categories.map((cat) => (
              <NavLink
                key={cat.href}
                href={cat.href}
                label={cat.label}
                icon={cat.icon}
                active={pathname + (typeof window !== "undefined" ? window.location.search : "") === cat.href}
                expanded={expanded}
                onClick={onClose}
              />
            ))}
          </NavSection>

          {(user?.role === "ADMIN" || user?.role === "MODERATOR") && (
            <NavSection label="Admin">
              <NavLink href="/admin" label="Admin Panel" icon={Shield} active={pathname.startsWith("/admin")} expanded={expanded} onClick={onClose} />
              <NavLink href="/admin/users" label="Users" icon={Users} active={pathname === "/admin/users"} expanded={expanded} onClick={onClose} />
            </NavSection>
          )}

          <NavSection>
            <NavLink href="/settings" label="Settings" icon={Settings} active={pathname === "/settings"} expanded={expanded} onClick={onClose} />
          </NavSection>
        </nav>
      </aside>
    </>
  );
}

function NavSection({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="mb-1">
      {label && (
        <p className="hidden xl:block px-4 pt-4 pb-1 text-[9px] font-semibold text-zinc-700 uppercase tracking-[0.14em]">
          {label}
        </p>
      )}
      {!label && <div className="h-3" />}
      <div>{children}</div>
      <div className="mx-4 mt-3 border-b border-zinc-800/50" />
    </div>
  );
}

function NavLink({
  href, label, icon: Icon, active, expanded, onClick,
}: {
  href: string; label: string; icon: React.ElementType;
  active: boolean; expanded: boolean; onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      title={label}
      className={cn(
        "relative flex items-center h-8 transition-all duration-150 group",
        "lg:justify-center xl:justify-start",
        expanded ? "justify-start" : "",
        active
          ? "text-zinc-100"
          : "text-zinc-600 hover:text-zinc-300"
      )}
    >
      {active && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-5 bg-indigo-500" />
      )}

      <span className={cn(
        "flex items-center justify-center shrink-0 transition-colors",
        "w-14 lg:w-14 xl:w-14",
        active ? "text-indigo-400" : "text-zinc-600 group-hover:text-zinc-400"
      )}>
        <Icon className="w-[15px] h-[15px]" strokeWidth={active ? 2 : 1.5} />
      </span>

      <span className={cn(
        "text-[12px] tracking-[-0.01em] truncate pr-3 transition-all",
        "hidden xl:block",
        expanded ? "!block" : "",
        active ? "font-semibold text-zinc-100" : "font-normal"
      )}>
        {label}
      </span>
    </Link>
  );
}
