"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getInitials, timeAgo } from "@/lib/utils";
import { Heart, ChevronDown, Send, MessageCircle } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  isPinned: boolean;
  author: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string | null;
    isVerified: boolean;
  };
  replies?: Comment[];
  _count: { likes: number; replies: number };
}

export function CommentSection({ videoId }: { videoId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadComments();
  }, [videoId]);

  async function loadComments(p = 1) {
    try {
      setLoading(true);
      const res = await fetch(`/api/videos/${videoId}/comments?page=${p}`);
      const data = await res.json();
      if (p === 1) {
        setComments(data.comments || []);
      } else {
        setComments((prev) => [...prev, ...(data.comments || [])]);
      }
      setTotal(data.pagination?.total || 0);
      setPage(p);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !user) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setComments((prev) => [data.comment, ...prev]);
        setTotal((t) => t + 1);
        setNewComment("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-6 pt-6 border-t border-zinc-800/60">
      <h3 className="text-sm font-semibold text-zinc-100 mb-4 flex items-center gap-2 tracking-tight">
        <MessageCircle className="w-4 h-4 text-zinc-500" />
        {total} Comment{total !== 1 ? "s" : ""}
      </h3>

      {user && (
        <form onSubmit={submitComment} className="flex gap-3 mb-6">
          <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center text-white text-xs font-semibold shrink-0 overflow-hidden">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              getInitials(user.displayName)
            )}
          </div>
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-zinc-950 border-b border-zinc-800 focus:border-indigo-600 outline-none text-sm text-zinc-100 placeholder-zinc-600 py-1 transition-colors"
              maxLength={2000}
            />
            <button
              type="submit"
              disabled={!newComment.trim() || submitting}
              className="p-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      )}

      {!user && (
        <div className="mb-6 p-3 bg-zinc-900 border border-zinc-800/60 rounded-md text-center">
          <p className="text-zinc-500 text-sm">
            <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">Sign in</Link> to comment
          </p>
        </div>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-4">
          <div className="w-5 h-5 border-2 border-zinc-800 border-t-indigo-500 rounded-full animate-spin" />
        </div>
      )}

      {!loading && comments.length < total && (
        <button
          onClick={() => loadComments(page + 1)}
          className="w-full mt-4 py-2 text-xs text-zinc-500 hover:text-zinc-300 font-medium flex items-center justify-center gap-1 transition-colors"
        >
          <ChevronDown className="w-3.5 h-3.5" />
          Show more comments
        </button>
      )}
    </div>
  );
}

function CommentItem({ comment }: { comment: Comment }) {
  return (
    <div className="flex gap-3 group">
      <Link href={`/channel/${comment.author.username}`} className="shrink-0">
        <div className="w-7 h-7 rounded-md bg-zinc-700 flex items-center justify-center text-white text-xs font-semibold overflow-hidden">
          {comment.author.avatar ? (
            <img src={comment.author.avatar} alt="" className="w-full h-full object-cover" />
          ) : (
            getInitials(comment.author.displayName)
          )}
        </div>
      </Link>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Link href={`/channel/${comment.author.username}`} className="text-xs font-semibold text-zinc-300 hover:text-zinc-100 transition-colors">
            {comment.author.displayName}
          </Link>
          {comment.isPinned && (
            <span className="text-[10px] text-indigo-400 font-medium tracking-wide">Pinned</span>
          )}
          <span className="text-[11px] text-zinc-600">{timeAgo(comment.createdAt)}</span>
        </div>
        <p className="text-sm text-zinc-400 leading-relaxed">{comment.content}</p>
        <div className="flex items-center gap-3 mt-2">
          <button className="flex items-center gap-1 text-[11px] text-zinc-600 hover:text-zinc-400 transition-colors">
            <Heart className="w-3 h-3" />
            {comment._count.likes > 0 && comment._count.likes}
          </button>
          {comment._count.replies > 0 && (
            <button className="text-[11px] text-zinc-600 hover:text-indigo-400 transition-colors">
              {comment._count.replies} {comment._count.replies === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 space-y-3 pl-4 border-l border-zinc-800/60">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
