"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { getInitials, timeAgo, formatSubscribers } from "@/lib/utils";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  Shield, Users, Search, CheckCircle, XCircle, Star,
  UserCheck, UserX, ChevronDown, Film,
} from "lucide-react";

export default function AdminUsersPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    const timer = setTimeout(loadUsers, 400);
    return () => clearTimeout(timer);
  }, [search]);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}&limit=50`);
      const data = await res.json();
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(userId: string, action: string, role?: string) {
    setActionLoading(userId + action);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action, role }),
      });
      if (res.ok) {
        toast.success("User updated!");
        loadUsers();
      } else {
        toast.error("Action failed");
      }
    } finally {
      setActionLoading(null);
    }
  }

  const roleColors: Record<string, string> = {
    ADMIN: "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400",
    MODERATOR: "bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400",
    CREATOR: "bg-indigo-100 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    USER: "bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400",
  };

  if (!user || user.role !== "ADMIN") {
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
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">User Management</h1>
              <p className="text-sm text-gray-500">{users.length} users found</p>
            </div>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email, or username..."
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-20 skeleton rounded-xl" />)}
          </div>
        ) : (
          <div className="bg-white dark:bg-white/5 rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-white/10">
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider p-4">User</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider p-4">Role</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider p-4 hidden md:table-cell">Stats</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider p-4 hidden lg:table-cell">Joined</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider p-4">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold overflow-hidden shrink-0">
                            {u.avatar ? <img src={u.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(u.displayName)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Link href={`/channel/${u.username}`} className="font-medium text-gray-900 dark:text-white hover:text-indigo-600 text-sm">
                                {u.displayName}
                              </Link>
                              {u.isVerified && <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />}
                            </div>
                            <p className="text-xs text-gray-400">@{u.username} · {u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${roleColors[u.role]}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <div className="text-xs text-gray-500 space-y-0.5">
                          <p className="flex items-center gap-1"><Film className="w-3 h-3" /> {u._count.videos} videos</p>
                          <p className="flex items-center gap-1"><Users className="w-3 h-3" /> {formatSubscribers(u._count.subscribers)} subs</p>
                        </div>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className="text-xs text-gray-400">{timeAgo(u.createdAt)}</span>
                      </td>
                      <td className="p-4">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${u.isActive ? "bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400" : "bg-red-100 dark:bg-red-500/10 text-red-600 dark:text-red-400"}`}>
                          {u.isActive ? "Active" : "Banned"}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          {!u.isVerified && (
                            <button
                              onClick={() => handleAction(u.id, "verify")}
                              disabled={actionLoading === u.id + "verify"}
                              title="Verify user"
                              className="p-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 text-gray-400 hover:text-indigo-500 transition-colors"
                            >
                              <Star className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleAction(u.id, "toggle_active")}
                            disabled={actionLoading === u.id + "toggle_active" || u.id === user?.id}
                            title={u.isActive ? "Ban user" : "Unban user"}
                            className={`p-1.5 rounded-lg transition-colors ${u.isActive ? "hover:bg-red-50 dark:hover:bg-red-500/10 text-gray-400 hover:text-red-500" : "hover:bg-green-50 dark:hover:bg-green-500/10 text-gray-400 hover:text-green-500"}`}
                          >
                            {u.isActive ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                          </button>
                          {u.id !== user?.id && (
                            <select
                              value={u.role}
                              onChange={(e) => handleAction(u.id, "set_role", e.target.value)}
                              className="text-xs bg-gray-50 dark:bg-white/10 border border-gray-200 dark:border-white/20 rounded-lg px-1.5 py-1 text-gray-600 dark:text-gray-300"
                            >
                              <option value="USER">User</option>
                              <option value="CREATOR">Creator</option>
                              <option value="MODERATOR">Moderator</option>
                              <option value="ADMIN">Admin</option>
                            </select>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
