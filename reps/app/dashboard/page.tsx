"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { formatViews, timeAgo } from "@/lib/utils";
import {
  BarChart3, Eye, Heart, MessageCircle, Users, Upload,
  Film, TrendingUp, ArrowUpRight, CheckCircle, Clock, XCircle,
  Play,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((data) => { setStats(data); setLoading(false); });
  }, [user]);

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <h2 className="text-2xl font-bold">Sign in to access your dashboard</h2>
        </div>
      </AppLayout>
    );
  }

  const statCards = stats ? [
    { label: "Total Views", value: formatViews(stats.totalViews), icon: Eye, color: "indigo", change: "+12%" },
    { label: "Total Likes", value: formatViews(stats.totalLikes), icon: Heart, color: "pink", change: "+8%" },
    { label: "Comments", value: formatViews(stats.totalComments), icon: MessageCircle, color: "green", change: "+5%" },
    { label: "Subscribers", value: formatViews(stats.totalSubscribers), icon: Users, color: "orange", change: "+23%" },
    { label: "Videos", value: stats.totalVideos, icon: Film, color: "purple", change: null },
  ] : [];

  const colorMap: Record<string, string> = {
    indigo: "bg-indigo-500/10 text-indigo-500",
    pink: "bg-pink-500/10 text-pink-500",
    green: "bg-green-500/10 text-green-500",
    orange: "bg-orange-500/10 text-orange-500",
    purple: "bg-purple-500/10 text-purple-500",
  };

  const statusIcon = (status: string) => {
    if (status === "PUBLISHED") return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (status === "REJECTED") return <XCircle className="w-4 h-4 text-red-500" />;
    return <Clock className="w-4 h-4 text-yellow-500" />;
  };

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Creator Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome back, {user.displayName}</p>
            </div>
          </div>
          <Link
            href="/upload"
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors shadow-lg shadow-indigo-500/25"
          >
            <Upload className="w-4 h-4" />
            Upload Video
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-28 rounded-xl skeleton" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            {statCards.map(({ label, value, icon: Icon, color, change }) => (
              <div key={label} className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  {change && (
                    <span className="text-xs text-green-500 font-medium flex items-center gap-0.5">
                      <ArrowUpRight className="w-3 h-3" />
                      {change}
                    </span>
                  )}
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-white/10">
            <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-500" />
              Recent Videos
            </h2>
            <Link href={`/channel/${user.username}`} className="text-sm text-indigo-500 hover:underline font-medium flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-5 space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4 animate-pulse">
                  <div className="w-24 h-16 skeleton rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 skeleton rounded w-3/4" />
                    <div className="h-3 skeleton rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : stats?.recentVideos?.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Film className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 font-medium">No videos yet</p>
              <Link href="/upload" className="mt-3 text-indigo-500 hover:underline text-sm">Upload your first video</Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-white/5">
              {stats?.recentVideos?.map((video: any) => (
                <div key={video.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <Link href={`/watch/${video.id}`} className="shrink-0">
                    <div className="w-24 h-16 rounded-lg bg-gray-200 dark:bg-gray-800 overflow-hidden relative">
                      {video.thumbnailUrl ? (
                        <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Play className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/watch/${video.id}`} className="font-medium text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 line-clamp-1 text-sm">
                      {video.title}
                    </Link>
                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {formatViews(video.views)}</span>
                      <span className="flex items-center gap-1"><Heart className="w-3 h-3" /> {video._count.likes}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {video._count.comments}</span>
                      <span>{timeAgo(video.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {statusIcon(video.status)}
                    <span className={`text-xs font-medium ${
                      video.status === "PUBLISHED" ? "text-green-500" :
                      video.status === "REJECTED" ? "text-red-500" : "text-yellow-500"
                    }`}>{video.status.charAt(0) + video.status.slice(1).toLowerCase()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
