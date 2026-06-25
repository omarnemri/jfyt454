"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { getInitials, timeAgo } from "@/lib/utils";
import { Bell, Film, Heart, MessageCircle, Users, CheckCheck, Shield } from "lucide-react";

const notifIcon: Record<string, React.ReactNode> = {
  NEW_VIDEO: <Film className="w-4 h-4 text-indigo-500" />,
  NEW_COMMENT: <MessageCircle className="w-4 h-4 text-green-500" />,
  NEW_LIKE: <Heart className="w-4 h-4 text-pink-500" />,
  NEW_SUBSCRIBER: <Users className="w-4 h-4 text-orange-500" />,
  VIDEO_APPROVED: <CheckCheck className="w-4 h-4 text-green-500" />,
  VIDEO_REJECTED: <Shield className="w-4 h-4 text-red-500" />,
  SYSTEM: <Bell className="w-4 h-4 text-indigo-500" />,
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
        setLoading(false);
      });
  }, [user]);

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold">Sign in to see notifications</h2>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center relative">
              <Bell className="w-5 h-5 text-indigo-500" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-sm text-indigo-500 hover:underline font-medium flex items-center gap-1">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-3 animate-pulse p-4 rounded-xl">
                <div className="w-10 h-10 rounded-full skeleton" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 skeleton rounded w-full" />
                  <div className="h-3 skeleton rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20">
            <Bell className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-500 dark:text-gray-400">No notifications yet</h3>
            <p className="text-gray-400 text-sm mt-1">We&apos;ll notify you about new subscribers, comments, and more</p>
          </div>
        ) : (
          <div className="space-y-1">
            {notifications.map((notif) => (
              <div
                key={notif.id}
                className={`flex items-start gap-3 p-4 rounded-xl transition-colors ${
                  !notif.isRead ? "bg-indigo-50 dark:bg-indigo-500/10" : "hover:bg-gray-50 dark:hover:bg-white/5"
                }`}
              >
                {notif.triggeredBy ? (
                  <Link href={`/channel/${notif.triggeredBy.username}`} className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold overflow-hidden shrink-0">
                    {notif.triggeredBy.avatar ? (
                      <img src={notif.triggeredBy.avatar} alt="" className="w-full h-full object-cover" />
                    ) : getInitials(notif.triggeredBy.displayName)}
                  </Link>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center shrink-0">
                    {notifIcon[notif.type] || <Bell className="w-4 h-4 text-indigo-500" />}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white">{notif.message}</p>
                  {notif.video && (
                    <Link href={`/watch/${notif.video.id}`} className="text-xs text-indigo-500 hover:underline mt-0.5 block">
                      {notif.video.title}
                    </Link>
                  )}
                  <p className="text-xs text-gray-400 mt-1">{timeAgo(notif.createdAt)}</p>
                </div>
                {!notif.isRead && (
                  <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 shrink-0" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
