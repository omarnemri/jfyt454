"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { timeAgo, getInitials } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  Shield, AlertTriangle, CheckCircle, XCircle, Clock,
  Eye, Film, ChevronDown, Info,
} from "lucide-react";

function ModerationContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(searchParams.get("status") || "NEEDS_REVIEW");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    loadReports();
  }, [status]);

  async function loadReports() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/moderation?status=${status}`);
      const data = await res.json();
      setReports(data.reports || []);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(reportId: string, action: "approve" | "reject") {
    setActionLoading(reportId);
    try {
      const res = await fetch("/api/admin/moderation", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, action, notes: reviewNotes[reportId] || "" }),
      });
      if (res.ok) {
        toast.success(action === "approve" ? "Video approved!" : "Video rejected!");
        setReports((r) => r.filter((report) => report.id !== reportId));
      } else {
        toast.error("Action failed");
      }
    } finally {
      setActionLoading(null);
    }
  }

  const statusTabs = [
    { key: "PENDING", label: "Pending", icon: Clock, color: "text-gray-500" },
    { key: "NEEDS_REVIEW", label: "Needs Review", icon: AlertTriangle, color: "text-yellow-500" },
    { key: "APPROVED", label: "Approved", icon: CheckCircle, color: "text-green-500" },
    { key: "REJECTED", label: "Rejected", icon: XCircle, color: "text-red-500" },
  ];

  const violationColors: Record<string, string> = {
    GRAPHIC_VIOLENCE: "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400",
    EXPLICIT_ADULT_CONTENT: "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400",
    HATE_SPEECH: "bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400",
    DANGEROUS_CONTENT: "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400",
    COPYRIGHTED_MUSIC: "bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    SEXUALLY_SUGGESTIVE: "bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400",
    INAPPROPRIATE_EXPOSURE: "bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    HARASSMENT: "bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400",
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Content Moderation</h1>
          <p className="text-sm text-gray-500">AI-powered + manual review queue</p>
        </div>
      </div>

      <div className="flex gap-1 border-b border-gray-200 dark:border-white/10 mb-6">
        {statusTabs.map(({ key, label, icon: Icon, color }) => (
          <button
            key={key}
            onClick={() => setStatus(key)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
              status === key
                ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                : `border-transparent ${color} hover:text-gray-900 dark:hover:text-white`
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-32 skeleton rounded-xl" />)}
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20">
          <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">Queue is clear</h3>
          <p className="text-gray-400 text-sm mt-1">No videos in {status.toLowerCase().replace("_", " ")} status</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
              <div className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-32 h-20 rounded-lg bg-gray-200 dark:bg-gray-800 overflow-hidden shrink-0">
                    {report.video.thumbnailUrl ? (
                      <img src={report.video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Film className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link href={`/watch/${report.video.id}`} target="_blank" className="font-semibold text-gray-900 dark:text-white hover:text-indigo-600 line-clamp-1">
                          {report.video.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs overflow-hidden">
                            {report.video.author.avatar ? (
                              <img src={report.video.author.avatar} alt="" className="w-full h-full object-cover" />
                            ) : getInitials(report.video.author.displayName)}
                          </div>
                          <Link href={`/channel/${report.video.author.username}`} className="text-xs text-gray-500 hover:underline">
                            @{report.video.author.username}
                          </Link>
                          <span className="text-gray-300 dark:text-gray-600">·</span>
                          <span className="text-xs text-gray-400">{timeAgo(report.createdAt)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link href={`/watch/${report.video.id}`} target="_blank" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 transition-colors">
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                      {report.aiScore !== null && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-gray-400">AI Risk:</span>
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            report.aiScore > 0.7 ? "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400" :
                            report.aiScore > 0.4 ? "bg-yellow-100 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400" :
                            "bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400"
                          }`}>
                            {Math.round(report.aiScore * 100)}%
                          </span>
                        </div>
                      )}
                      {report.autoAction && (
                        <span className="text-xs text-gray-400">
                          AI: <span className="font-medium">{report.autoAction}</span>
                        </span>
                      )}
                    </div>

                    {report.violationTypes?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {report.violationTypes.map((v: string) => (
                          <span key={v} className={`text-xs px-2 py-0.5 rounded-full font-medium ${violationColors[v] || "bg-gray-100 dark:bg-white/10 text-gray-500"}`}>
                            {v.replace(/_/g, " ")}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {(status === "NEEDS_REVIEW" || status === "PENDING") && (
                  <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/10">
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Review notes (optional)..."
                        value={reviewNotes[report.id] || ""}
                        onChange={(e) => setReviewNotes((n) => ({ ...n, [report.id]: e.target.value }))}
                        className="flex-1 px-3 py-2 rounded-lg bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <button
                        onClick={() => handleAction(report.id, "approve")}
                        disabled={actionLoading === report.id}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleAction(report.id, "reject")}
                        disabled={actionLoading === report.id}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                )}

                {report.reviewNotes && (
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-white/5 rounded-lg">
                    <p className="text-xs text-gray-500 font-medium mb-1">Review Notes:</p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">{report.reviewNotes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ModerationPage() {
  const { user } = useAuth();
  if (!user || (user.role !== "ADMIN" && user.role !== "MODERATOR")) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <Shield className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold">Access Denied</h2>
        </div>
      </AppLayout>
    );
  }
  return (
    <AppLayout>
      <Suspense fallback={<div>Loading...</div>}>
        <ModerationContent />
      </Suspense>
    </AppLayout>
  );
}
