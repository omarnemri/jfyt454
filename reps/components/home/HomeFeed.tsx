"use client";

import { useState, useEffect } from "react";
import { VideoCard } from "@/components/video/VideoCard";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { Play } from "lucide-react";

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

  const featuredVideo = videos[0];
  const gridVideos = videos.slice(1);

  return (
    <div>
      <div className="mb-8">
        <div className="flex items-baseline gap-3 mb-6">
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Discover</h1>
          <span className="text-zinc-700 text-xs tracking-wide">What&apos;s trending right now</span>
        </div>

        <div className="flex gap-0 overflow-x-auto pb-px scrollbar-hide border-b border-zinc-800/60">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 px-4 py-2 text-[11px] font-medium tracking-wide transition-all border-b-2 -mb-px ${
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
        <div>
          <div className="aspect-video rounded-lg skeleton mb-8 border border-zinc-800/40 max-h-96" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <VideoSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-36 text-center">
          <div className="w-12 h-12 rounded-lg bg-zinc-900 border border-zinc-800/60 flex items-center justify-center mb-4">
            <Play className="w-5 h-5 text-zinc-700 fill-zinc-700" />
          </div>
          <h3 className="text-sm font-semibold text-zinc-500 mb-1 tracking-tight">No videos yet</h3>
          <p className="text-zinc-700 text-xs max-w-xs">
            Be the first to upload a video in this category
          </p>
        </div>
      ) : (
        <>
          {featuredVideo && (
            <div className="mb-10">
              <p className="text-[9px] font-semibold text-zinc-700 uppercase tracking-[0.14em] mb-4">Featured</p>
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                <div className="lg:col-span-3">
                  <VideoCard video={featuredVideo} layout="featured" />
                </div>
                {gridVideos.slice(0, 2).length > 0 && (
                  <div className="lg:col-span-2 space-y-6">
                    {gridVideos.slice(0, 2).map((v) => (
                      <VideoCard key={v.id} video={v} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {gridVideos.slice(2).length > 0 && (
            <div>
              <p className="text-[9px] font-semibold text-zinc-700 uppercase tracking-[0.14em] mb-5">More Videos</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {gridVideos.slice(2).map((video) => (
                  <VideoCard key={video.id} video={video} />
                ))}
              </div>
            </div>
          )}

          {hasMore && (
            <div className="flex justify-center mt-14">
              <button
                onClick={loadMore}
                disabled={loading}
                className="px-8 py-2 rounded-md bg-zinc-900/60 hover:bg-zinc-900 border border-zinc-800/80 text-zinc-500 hover:text-zinc-200 text-xs font-medium tracking-wide transition-colors disabled:opacity-40"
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
        <div className="w-7 h-7 rounded-md skeleton shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-3.5 skeleton rounded w-full" />
          <div className="h-3.5 skeleton rounded w-4/5" />
          <div className="h-3 skeleton rounded w-2/3 mt-1" />
        </div>
      </div>
    </div>
  );
}
