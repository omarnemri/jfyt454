"use client";

import Link from "next/link";
import { formatViews, formatDuration, timeAgo, getInitials, cn } from "@/lib/utils";
import { CheckCircle, Clock } from "lucide-react";

interface VideoCardProps {
  video: {
    id: string;
    title: string;
    thumbnailUrl?: string | null;
    duration?: number | null;
    views: number;
    publishedAt?: string | Date | null;
    createdAt: string | Date;
    category?: string | null;
    author: {
      id: string;
      username: string;
      displayName: string;
      avatar?: string | null;
      isVerified: boolean;
    };
    _count?: { likes: number; comments: number };
  };
  layout?: "grid" | "list" | "compact";
  showChannel?: boolean;
}

export function VideoCard({ video, layout = "grid", showChannel = true }: VideoCardProps) {
  const displayDate = video.publishedAt || video.createdAt;

  if (layout === "list") {
    return (
      <Link
        href={`/watch/${video.id}`}
        className="flex gap-3 group hover:bg-zinc-900/60 p-2 rounded-md transition-colors"
      >
        <div className="relative w-40 aspect-video shrink-0 rounded-md overflow-hidden bg-zinc-900">
          {video.thumbnailUrl ? (
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-900">
              <Clock className="w-5 h-5 text-zinc-700" />
            </div>
          )}
          {video.duration && (
            <span className="absolute bottom-1 right-1 bg-black/60 backdrop-blur-sm text-zinc-200 rounded px-1.5 py-0.5 text-[10px] tracking-wider leading-none">
              {formatDuration(video.duration)}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0 py-0.5">
          <h3 className="font-semibold text-zinc-100 text-sm leading-snug line-clamp-2 tracking-tight group-hover:text-indigo-400 transition-colors">
            {video.title}
          </h3>
          <p className="text-zinc-500 text-xs mt-1">
            {formatViews(video.views)} views · {timeAgo(displayDate)}
          </p>
          {showChannel && (
            <div className="flex items-center gap-1.5 mt-2">
              <Avatar user={video.author} size="xs" />
              <span className="text-zinc-500 text-xs truncate">{video.author.displayName}</span>
              {video.author.isVerified && <CheckCircle className="w-3 h-3 text-indigo-500 shrink-0" />}
            </div>
          )}
        </div>
      </Link>
    );
  }

  return (
    <div className="group">
      <Link href={`/watch/${video.id}`} className="block">
        <div className="relative mb-3">
          {video.thumbnailUrl && (
            <div
              className="absolute inset-0 rounded-lg blur-2xl opacity-0 group-hover:opacity-20 transition-opacity duration-300 scale-95 overflow-hidden"
              aria-hidden="true"
            >
              <img
                src={video.thumbnailUrl}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="relative aspect-video rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800/50">
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-zinc-900">
                <Clock className="w-8 h-8 text-zinc-700" />
              </div>
            )}
            {video.duration && (
              <span className="absolute bottom-1.5 right-1.5 bg-black/60 backdrop-blur-sm text-zinc-200 rounded px-1.5 py-0.5 text-[10px] tracking-wider leading-none">
                {formatDuration(video.duration)}
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="flex gap-2.5">
        {showChannel && (
          <Link href={`/channel/${video.author.username}`} className="shrink-0 mt-0.5">
            <Avatar user={video.author} size="sm" />
          </Link>
        )}
        <div className="flex-1 min-w-0">
          <Link href={`/watch/${video.id}`}>
            <h3 className="font-semibold text-zinc-100 text-sm leading-snug line-clamp-2 tracking-tight hover:text-indigo-400 transition-colors">
              {video.title}
            </h3>
          </Link>
          {showChannel && (
            <Link href={`/channel/${video.author.username}`} className="flex items-center gap-1 mt-1">
              <span className="text-zinc-500 text-xs hover:text-zinc-300 transition-colors truncate">
                {video.author.displayName}
              </span>
              {video.author.isVerified && <CheckCircle className="w-3 h-3 text-indigo-500 shrink-0" />}
            </Link>
          )}
          <p className="text-zinc-500 text-xs mt-0.5">
            {formatViews(video.views)} views · {timeAgo(displayDate)}
          </p>
        </div>
      </div>
    </div>
  );
}

function Avatar({ user, size = "sm" }: { user: { avatar?: string | null; displayName: string }; size: "xs" | "sm" | "md" }) {
  const sizeClass = {
    xs: "w-5 h-5 text-[9px]",
    sm: "w-8 h-8 text-xs",
    md: "w-9 h-9 text-sm",
  }[size];

  return (
    <div className={cn("rounded-md bg-indigo-600 flex items-center justify-center text-white font-semibold overflow-hidden shrink-0", sizeClass)}>
      {user.avatar ? (
        <img src={user.avatar} alt={user.displayName} className="w-full h-full object-cover" />
      ) : (
        <span>{getInitials(user.displayName)}</span>
      )}
    </div>
  );
}
