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
    navigator.clipboard?.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="aspect-video rounded-lg skeleton mb-4" />
        <div className="h-6 skeleton rounded w-3/4 mb-3" />
        <div className="h-4 skeleton rounded w-1/2" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="max-w-7xl mx-auto text-center py-24">
        <h2 className="text-lg font-semibold text-zinc-100 mb-2 tracking-tight">Video not found</h2>
        <p className="text-zinc-500 text-sm mb-6">This video may have been removed or is unavailable.</p>
        <Link href="/" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-md transition-colors">
          Go Home
        </Link>
      </div>
    );
  }

  const displayDate = video.publishedAt || video.createdAt;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col xl:flex-row gap-8">
        <div className="flex-1 min-w-0">
          {video.videoUrl ? (
            <VideoPlayer src={video.videoUrl} poster={video.thumbnailUrl} title={video.title} />
          ) : (
            <div className="aspect-video rounded-lg bg-zinc-900 border border-zinc-800/60 flex items-center justify-center">
              <p className="text-zinc-600 text-sm">Video processing...</p>
            </div>
          )}

          <div className="mt-4">
            <h1 className="text-lg font-semibold text-zinc-100 leading-snug tracking-tight">
              {video.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 mt-3 pt-3 border-t border-zinc-800/60">
              <div className="flex items-center gap-4 text-xs text-zinc-500">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" />
                  {formatViews(video.views)} views
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  {timeAgo(displayDate)}
                </span>
                {video.category && (
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" />
                    {video.category}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-md overflow-hidden">
                  <button
                    onClick={() => handleLike("LIKE")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-zinc-800 ${
                      userLike === "LIKE" ? "text-indigo-400" : "text-zinc-400"
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    {likes > 0 && <span>{formatViews(likes)}</span>}
                  </button>
                  <div className="w-px h-5 bg-zinc-800" />
                  <button
                    onClick={() => handleLike("DISLIKE")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors hover:bg-zinc-800 ${
                      userLike === "DISLIKE" ? "text-red-400" : "text-zinc-400"
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleShare}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share
                </button>

                <button className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-400 transition-colors">
                  <Flag className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 bg-zinc-900 border border-zinc-800/60 rounded-lg">
            <div className="flex items-center justify-between gap-4">
              <Link href={`/channel/${video.author.username}`} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-indigo-600 flex items-center justify-center text-white font-semibold text-sm overflow-hidden shrink-0">
                  {video.author.avatar ? (
                    <img src={video.author.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    getInitials(video.author.displayName)
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-zinc-100 text-sm tracking-tight">{video.author.displayName}</span>
                    {video.author.isVerified && <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />}
                  </div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {formatSubscribers(video.author._count.subscribers)} subscribers
                  </p>
                </div>
              </Link>

              <button
                onClick={handleSubscribe}
                className={`flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-semibold tracking-wide transition-colors ${
                  isSubscribed
                    ? "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 border border-zinc-700"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white"
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>
            </div>

            {video.description && (
              <div className="mt-3 pt-3 border-t border-zinc-800/60">
                <p className={`text-sm text-zinc-400 leading-relaxed whitespace-pre-wrap ${!showFullDesc ? "line-clamp-3" : ""}`}>
                  {video.description}
                </p>
                {video.description.length > 200 && (
                  <button
                    onClick={() => setShowFullDesc(!showFullDesc)}
                    className="mt-1.5 text-xs font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    {showFullDesc ? "Show less" : "Show more"}
                  </button>
                )}
                {video.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {video.tags.map((tag: string) => (
                      <span key={tag} className="px-2 py-0.5 bg-zinc-800 text-zinc-400 text-[11px] rounded tracking-wide">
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

        <div className="xl:w-80 shrink-0">
          <p className="text-[10px] font-semibold text-zinc-600 uppercase tracking-[0.12em] mb-3">Up Next</p>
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
