"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { CommentSection } from "@/components/video/CommentSection";
import { VideoCard } from "@/components/video/VideoCard";
import { formatViews, timeAgo, getInitials, formatSubscribers } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  ThumbsUp, ThumbsDown, Share2, Bell, CheckCircle,
  Eye, Calendar, Tag, Flag,
} from "lucide-react";

export function WatchPage({ videoId }: { videoId: string }) {
  const { user } = useAuth();
  const [video, setVideo] = useState<any>(null);
  const [userLike, setUserLike] = useState<string | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [relatedVideos, setRelatedVideos] = useState<any[]>([]);
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => {
    loadVideo();
    loadRelated();
  }, [videoId]);

  async function loadVideo() {
    try {
      setLoading(true);
      const res = await fetch(`/api/videos/${videoId}`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      setVideo(data.video);
      setUserLike(data.userLike?.type || null);
      setIsSubscribed(data.isSubscribed || false);
      setLikes(data.video._count.likes || 0);
    } finally {
      setLoading(false);
    }
  }

  async function loadRelated() {
    try {
      const res = await fetch("/api/videos?limit=10");
      const data = await res.json();
      setRelatedVideos(data.videos || []);
    } catch {}
  }

  async function handleLike(type: "LIKE" | "DISLIKE") {
    if (!user) { toast.error("Sign in to like videos"); return; }
    const res = await fetch(`/api/videos/${videoId}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const data = await res.json();
    if (data.action === "removed") {
      setUserLike(null);
      if (type === "LIKE") setLikes((l) => Math.max(0, l - 1));
      else setDislikes((d) => Math.max(0, d - 1));
    } else if (data.action === "added") {
      setUserLike(type);
      if (type === "LIKE") setLikes((l) => l + 1);
      else setDislikes((d) => d + 1);
    } else if (data.action === "changed") {
      setUserLike(type);
      if (type === "LIKE") { setLikes((l) => l + 1); setDislikes((d) => Math.max(0, d - 1)); }
      else { setDislikes((d) => d + 1); setLikes((l) => Math.max(0, l - 1)); }
    }
  }

  async function handleSubscribe() {
    if (!user) { toast.error("Sign in to subscribe"); return; }
    const res = await fetch(`/api/users/${video.author.username}/subscribe`, { method: "POST" });
    const data = await res.json();
    setIsSubscribed(data.subscribed);
    toast.success(data.subscribed ? "Subscribed!" : "Unsubscribed");
  }

  function handleShare() {
    const url = window.location.href;
    navigator.clipboard?.writeText(url);
    toast.success("Link copied to clipboard!");
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="aspect-video rounded-xl skeleton mb-4" />
        <div className="h-8 skeleton rounded w-3/4 mb-3" />
        <div className="h-4 skeleton rounded w-1/2" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="max-w-7xl mx-auto text-center py-24">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Video not found</h2>
        <p className="text-gray-500 mb-4">This video may have been removed or is unavailable.</p>
        <Link href="/" className="px-6 py-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 transition-colors">
          Go Home
        </Link>
      </div>
    );
  }

  const displayDate = video.publishedAt || video.createdAt;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0">
          {video.videoUrl ? (
            <VideoPlayer src={video.videoUrl} poster={video.thumbnailUrl} title={video.title} />
          ) : (
            <div className="aspect-video rounded-xl bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
              <p className="text-gray-400">Video processing...</p>
            </div>
          )}

          <div className="mt-4">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
              {video.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 mt-3">
              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4" />
                  {formatViews(video.views)} views
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {timeAgo(displayDate)}
                </span>
                {video.category && (
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4" />
                    {video.category}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-gray-100 dark:bg-white/10 rounded-full overflow-hidden">
                  <button
                    onClick={() => handleLike("LIKE")}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-200 dark:hover:bg-white/20 ${
                      userLike === "LIKE" ? "text-indigo-600 dark:text-indigo-400" : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    {likes > 0 && <span>{formatViews(likes)}</span>}
                  </button>
                  <div className="w-px h-6 bg-gray-200 dark:bg-white/20" />
                  <button
                    onClick={() => handleLike("DISLIKE")}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-200 dark:hover:bg-white/20 ${
                      userLike === "DISLIKE" ? "text-red-500" : "text-gray-700 dark:text-gray-200"
                    }`}
                  >
                    <ThumbsDown className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>

                <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 transition-colors">
                  <Flag className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-gray-50 dark:bg-white/5 rounded-xl">
            <div className="flex items-center justify-between gap-4">
              <Link href={`/channel/${video.author.username}`} className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold overflow-hidden">
                  {video.author.avatar ? (
                    <img src={video.author.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    getInitials(video.author.displayName)
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-gray-900 dark:text-white">{video.author.displayName}</span>
                    {video.author.isVerified && <CheckCircle className="w-4 h-4 text-indigo-500" />}
                  </div>
                  <p className="text-sm text-gray-500">
                    {formatSubscribers(video.author._count.subscribers)} subscribers
                  </p>
                </div>
              </Link>

              <button
                onClick={handleSubscribe}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                  isSubscribed
                    ? "bg-gray-200 dark:bg-white/20 text-gray-700 dark:text-gray-200 hover:bg-red-100 dark:hover:bg-red-500/20 hover:text-red-600"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25"
                }`}
              >
                <Bell className="w-4 h-4" />
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            </div>

            {video.description && (
              <div className="mt-3 pt-3 border-t border-gray-200 dark:border-white/10">
                <p className={`text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap ${!showFullDesc ? "line-clamp-3" : ""}`}>
                  {video.description}
                </p>
                {video.description.length > 200 && (
                  <button
                    onClick={() => setShowFullDesc(!showFullDesc)}
                    className="mt-1 text-sm font-medium text-indigo-500 hover:underline"
                  >
                    {showFullDesc ? "Show less" : "Show more"}
                  </button>
                )}
                {video.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {video.tags.map((tag: string) => (
                      <span key={tag} className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs rounded-full">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {video.allowComments !== false && (
            <CommentSection videoId={videoId} />
          )}
        </div>

        <div className="xl:w-96 shrink-0">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Up Next</h3>
          <div className="space-y-2">
            {relatedVideos
              .filter((v) => v.id !== videoId)
              .slice(0, 8)
              .map((v) => (
                <VideoCard key={v.id} video={v} layout="list" />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
