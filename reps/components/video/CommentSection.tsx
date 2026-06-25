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
    <div className="mt-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <MessageCircle className="w-5 h-5" />
        {total} Comment{total !== 1 ? "s" : ""}
      </h3>

      {user && (
        <form onSubmit={submitComment} className="flex gap-3 mb-6">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt="" className="w-full h-full object-cover rounded-full" />
            ) : (
              getInitials(user.displayName)
            )}
          </div>
          <div className="flex-1">
            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-transparent border-b border-gray-200 dark:border-white/10 focus:border-indigo-500 dark:focus:border-indigo-400 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 py-1 transition-colors"
                maxLength={2000}
              />
              <button
                type="submit"
                disabled={!newComment.trim() || submitting}
                className="p-2 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      )}

      {!user && (
        <div className="mb-6 p-4 bg-gray-50 dark:bg-white/5 rounded-xl text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            <Link href="/login" className="text-indigo-500 hover:underline font-medium">Sign in</Link> to comment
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
          <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && comments.length < total && (
        <button
          onClick={() => loadComments(page + 1)}
          className="w-full mt-4 py-2 text-sm text-indigo-500 hover:text-indigo-400 font-medium flex items-center justify-center gap-1 transition-colors"
        >
          <ChevronDown className="w-4 h-4" />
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
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold overflow-hidden">
          {comment.author.avatar ? (
            <img src={comment.author.avatar} alt="" className="w-full h-full object-cover" />
          ) : (
            getInitials(comment.author.displayName)
          )}
        </div>
      </Link>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <Link href={`/channel/${comment.author.username}`} className="text-sm font-medium text-gray-900 dark:text-white hover:underline">
            {comment.author.displayName}
          </Link>
          {comment.isPinned && (
            <span className="text-xs text-indigo-500 font-medium">📌 Pinned</span>
          )}
          <span className="text-xs text-gray-400">{timeAgo(comment.createdAt)}</span>
        </div>
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{comment.content}</p>
        <div className="flex items-center gap-3 mt-2">
          <button className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors">
            <Heart className="w-3.5 h-3.5" />
            {comment._count.likes > 0 && comment._count.likes}
          </button>
          {comment._count.replies > 0 && (
            <button className="text-xs text-indigo-400 hover:underline">
              {comment._count.replies} {comment._count.replies === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 space-y-3 pl-4 border-l-2 border-gray-100 dark:border-white/10">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
