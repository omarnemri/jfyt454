"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { useAuth } from "@/context/AuthContext";
import { formatSubscribers, getInitials, timeAgo } from "@/lib/utils";
import toast from "react-hot-toast";
import { Bell, CheckCircle, Film, Calendar } from "lucide-react";

export default function ChannelPage() {
  const { username } = useParams() as { username: string };
  const { user } = useAuth();
  const [channel, setChannel] = useState<any>(null);
  const [videos, setVideos] = useState<any[]>([]);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("videos");

  useEffect(() => {
    loadChannel();
    loadVideos();
  }, [username]);

  async function loadChannel() {
    try {
      const res = await fetch(`/api/users/${username}`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      setChannel(data.user);
      setIsSubscribed(data.isSubscribed || false);
    } finally {
      setLoading(false);
    }
  }

  async function loadVideos() {
    try {
      const res = await fetch(`/api/users/${username}/videos?limit=20`);
      const data = await res.json();
      setVideos(data.videos || []);
    } catch {}
  }

  async function handleSubscribe() {
    if (!user) { toast.error("Sign in to subscribe"); return; }
    const res = await fetch(`/api/users/${username}/subscribe`, { method: "POST" });
    const data = await res.json();
    setIsSubscribed(data.subscribed);
    setChannel((c: any) => ({
      ...c,
      _count: {
        ...c._count,
        subscribers: data.subscribed ? c._count.subscribers + 1 : c._count.subscribers - 1,
      },
    }));
    toast.success(data.subscribed ? "Subscribed!" : "Unsubscribed");
  }

  if (loading) {
    return (
      <AppLayout>
        <div className="max-w-6xl mx-auto">
          <div className="h-48 skeleton rounded-xl mb-4" />
          <div className="flex gap-4 mb-8">
            <div className="w-24 h-24 rounded-full skeleton" />
            <div className="flex-1 space-y-2 pt-2">
              <div className="h-6 skeleton rounded w-48" />
              <div className="h-4 skeleton rounded w-32" />
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!channel) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Channel not found</h2>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <div
          className="h-48 md:h-64 rounded-2xl mb-0 relative overflow-hidden"
          style={{
            background: channel.banner
              ? `url(${channel.banner}) center/cover no-repeat`
              : "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>

        <div className="relative -mt-12 px-4 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-950 bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-3xl overflow-hidden shadow-xl">
              {channel.avatar ? (
                <img src={channel.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                getInitials(channel.displayName)
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{channel.displayName}</h1>
                {channel.isVerified && <CheckCircle className="w-6 h-6 text-indigo-500" />}
              </div>
              <p className="text-gray-500 dark:text-gray-400">@{channel.username}</p>
              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                <span className="font-semibold text-gray-900 dark:text-white">{formatSubscribers(channel._count.subscribers)}</span> subscribers
                <span>·</span>
                <span className="font-semibold text-gray-900 dark:text-white">{channel._count.videos}</span> videos
                <span>·</span>
                <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Joined {timeAgo(channel.createdAt)}</span>
              </div>
            </div>
            {user?.username !== username && (
              <button
                onClick={handleSubscribe}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
                  isSubscribed
                    ? "bg-gray-200 dark:bg-white/20 text-gray-700 dark:text-gray-200 hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-600"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25"
                }`}
              >
                <Bell className="w-4 h-4" />
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            )}
          </div>

          {channel.bio && (
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-6 max-w-2xl">{channel.bio}</p>
          )}

          <div className="flex gap-1 border-b border-gray-200 dark:border-white/10 mb-6">
            {[
              { key: "videos", label: "Videos", icon: Film },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                  tab === key
                    ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {videos.length === 0 ? (
            <div className="text-center py-16">
              <Film className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">No videos yet</h3>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {videos.map((video) => (
                <VideoCard key={video.id} video={video} showChannel={false} />
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
