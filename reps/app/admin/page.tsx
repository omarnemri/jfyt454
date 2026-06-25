"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { formatViews, timeAgo } from "@/lib/utils";
import {
  Shield, Users, Film, Eye, MessageCircle, AlertTriangle,
  CheckCircle, XCircle, Clock, ArrowUpRight, BarChart3,
  TrendingUp, UserX, Flag,
} from "lucide-react";

export default function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false); });
  }, [user]);

  if (!user || (user.role !== "ADMIN" && user.role !== "MODERATOR")) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <Shield className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h2>
          <p className="text-gray-500">You need admin privileges to access this area.</p>
        </div>
      </AppLayout>
    );
  }

  const adminCards = stats ? [
    { label: "Total Users", value: formatViews(stats.totalUsers), icon: Users, color: "indigo", href: "/admin/users" },
    { label: "Total Videos", value: formatViews(stats.totalVideos), icon: Film, color: "purple", href: "/admin/videos" },
    { label: "Total Views", value: formatViews(stats.totalViews), icon: Eye, color: "blue", href: null },
    { label: "Comments", value: formatViews(stats.totalComments), icon: MessageCircle, color: "green", href: null },
    { label: "Pending Review", value: stats.pendingModeration, icon: AlertTriangle, color: "yellow", href: "/admin/moderation" },
    { label: "Rejected Videos", value: stats.rejectedVideos, icon: XCircle, color: "red", href: "/admin/moderation" },
    { label: "New Users (30d)", value: stats.recentUsers, icon: TrendingUp, color: "pink", href: "/admin/users" },
    { label: "Published Videos", value: stats.publishedVideos, icon: CheckCircle, color: "emerald", href: null },
  ] : [];

  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-500/10 text-indigo-500",
    purple: "bg-purple-500/10 text-purple-500",
    blue: "bg-blue-500/10 text-blue-500",
    green: "bg-green-500/10 text-green-500",
    yellow: "bg-yellow-500/10 text-yellow-500",
    red: "bg-red-500/10 text-red-500",
    pink: "bg-pink-500/10 text-pink-500",
    emerald: "bg-emerald-500/10 text-emerald-500",
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-sm text-gray-500">Platform overview and management</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-28 rounded-xl skeleton" />)
            : adminCards.map(({ label, value, icon: Icon, color, href }) => {
                const card = (
                  <div className={`bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 p-4 ${href ? "hover:border-indigo-300 dark:hover:border-indigo-500/30 transition-all cursor-pointer" : ""}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {href && <ArrowUpRight className="w-4 h-4 text-gray-400" />}
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                  </div>
                );
                return href ? <Link key={label} href={href}>{card}</Link> : <div key={label}>{card}</div>;
              })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-yellow-500" />
              Quick Actions
            </h2>
            <div className="space-y-2">
              {[
                { href: "/admin/moderation", label: "Review Pending Videos", icon: Clock, badge: stats?.pendingModeration },
                { href: "/admin/users", label: "Manage Users", icon: Users, badge: null },
                { href: "/admin/moderation?status=REJECTED", label: "View Rejected Content", icon: XCircle, badge: null },
                { href: "/admin/reports", label: "User Reports", icon: Flag, badge: null },
              ].map(({ href, label, icon: Icon, badge }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors group"
                >
                  <div className="w-9 h-9 rounded-lg bg-gray-100 dark:bg-white/10 flex items-center justify-center group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/10 transition-colors">
                    <Icon className="w-4 h-4 text-gray-500 group-hover:text-indigo-500 transition-colors" />
                  </div>
                  <span className="flex-1 text-sm font-medium text-gray-700 dark:text-gray-300">{label}</span>
                  {badge !== null && badge !== undefined && badge > 0 && (
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full font-bold">{badge}</span>
                  )}
                  <ArrowUpRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                </Link>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 p-5">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-indigo-500" />
              Platform Health
            </h2>
            <div className="space-y-4">
              {[
                { label: "Content Approval Rate", value: stats ? (stats.publishedVideos / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-green-500" },
                { label: "Rejection Rate", value: stats ? (stats.rejectedVideos / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-red-500" },
                { label: "Pending Review", value: stats ? (stats.pendingModeration / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-yellow-500" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{Math.round(value)}%</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-white/10 rounded-full h-2">
                    <div className={`${color} h-2 rounded-full transition-all duration-500`} style={{ width: `${Math.min(value, 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
