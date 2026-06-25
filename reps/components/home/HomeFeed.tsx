"use client";

import { useState, useEffect } from "react";
import { VideoCard } from "@/components/video/VideoCard";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { VideoIcon } from "lucide-react";

const ALL_CATEGORIES = ["All", ...VIDEO_CATEGORIES];

export function HomeFeed() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    setPage(1);
    setVideos([]);
    loadVideos(1, category);
  }, [category]);

  async function loadVideos(p: number, cat: string) {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: p.toString(), limit: "24" });
      if (cat !== "All") params.set("category", cat);
      const res = await fetch(`/api/videos?${params}`);
      const data = await res.json();
      const newVideos = data.videos || [];
      if (p === 1) setVideos(newVideos);
      else setVideos((prev) => [...prev, ...newVideos]);
      setHasMore(p < (data.pagination?.pages || 1));
    } finally {
      setLoading(false);
    }
  }

  function loadMore() {
    const next = page + 1;
    setPage(next);
    loadVideos(next, category);
  }

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-baseline gap-3 mb-6">
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Discover</h1>
          <span className="text-zinc-600 text-xs tracking-wide">What&apos;s trending right now</span>
        </div>

        <div className="flex gap-0 overflow-x-auto pb-px scrollbar-hide border-b border-zinc-800/60">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 px-4 py-2 text-xs font-medium tracking-wide transition-all border-b-2 -mb-px ${
                category === cat
                  ? "text-zinc-100 border-indigo-500"
                  : "text-zinc-600 border-transparent hover:text-zinc-400 hover:border-zinc-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading && videos.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <VideoSkeleton key={i} />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800/60 flex items-center justify-center mb-4">
            <VideoIcon className="w-5 h-5 text-zinc-700" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-400 mb-1 tracking-tight">No videos yet</h3>
          <p className="text-zinc-600 text-xs">
            Be the first to upload a video in this category
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
          {hasMore && (
            <div className="flex justify-center mt-12">
              <button
                onClick={loadMore}
                disabled={loading}
                className="px-6 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-medium tracking-wide transition-colors disabled:opacity-40"
              >
                {loading ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function VideoSkeleton() {
  return (
    <div>
      <div className="aspect-video rounded-lg skeleton mb-3 border border-zinc-800/40" />
      <div className="flex gap-2.5">
        <div className="w-8 h-8 rounded-md skeleton shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-3.5 skeleton rounded w-full" />
          <div className="h-3.5 skeleton rounded w-4/5" />
          <div className="h-3 skeleton rounded w-2/3 mt-1" />
          <div className="h-3 skeleton rounded w-1/2" />
        </div>
      </div>
    </div>
  );
}
