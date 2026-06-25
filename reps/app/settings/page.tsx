"use client";

import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { getInitials } from "@/lib/utils";
import toast from "react-hot-toast";
import { User, Camera, Save, Loader } from "lucide-react";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    bio: "",
    avatar: user?.avatar || "",
    banner: "",
  });
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("profile");

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${user.username}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Profile updated!");
        await refreshUser();
      } else {
        const data = await res.json();
        toast.error(data.error || "Update failed");
      }
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">Sign in to access settings</h2>
        </div>
      </AppLayout>
    );
  }

  const inputCls = "w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/40 text-sm transition-all";
  const labelCls = "block text-[11px] font-medium text-zinc-500 mb-1.5 uppercase tracking-wide";

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-lg font-semibold text-zinc-100 tracking-tight">Settings</h1>
          <p className="text-sm text-zinc-500 mt-0.5">Manage your account and profile</p>
        </div>

        <div className="flex gap-0 border-b border-zinc-800/60 mb-8">
          {[{ key: "profile", label: "Profile", icon: User }].map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-medium tracking-wide border-b-2 transition-colors ${
                tab === key
                  ? "border-indigo-500 text-zinc-100"
                  : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-800/60 rounded-lg p-5">
            <h2 className="text-sm font-semibold text-zinc-100 mb-4 flex items-center gap-2 tracking-tight">
              <Camera className="w-4 h-4 text-indigo-400" />
              Profile Picture
            </h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-md bg-indigo-600 flex items-center justify-center text-white text-lg font-semibold overflow-hidden shrink-0">
                {form.avatar ? (
                  <img src={form.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  getInitials(user.displayName)
                )}
              </div>
              <div className="flex-1">
                <label className={labelCls}>Avatar URL</label>
                <input
                  type="url"
                  value={form.avatar}
                  onChange={update("avatar")}
                  placeholder="https://example.com/avatar.jpg"
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800/60 rounded-lg p-5 space-y-4">
            <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2 tracking-tight">
              <User className="w-4 h-4 text-indigo-400" />
              Profile Info
            </h2>

            <div>
              <label className={labelCls}>Username</label>
              <input
                type="text"
                value={user.username}
                disabled
                className="w-full px-3 py-2 rounded-md bg-zinc-800/50 border border-zinc-800 text-zinc-600 text-sm cursor-not-allowed"
              />
              <p className="text-[11px] text-zinc-700 mt-1">Username cannot be changed</p>
            </div>

            <div>
              <label className={labelCls}>Display Name</label>
              <input
                type="text"
                value={form.displayName}
                onChange={update("displayName")}
                placeholder="Your display name"
                maxLength={50}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Bio</label>
              <textarea
                value={form.bio}
                onChange={update("bio")}
                placeholder="Tell the world about yourself..."
                rows={3}
                maxLength={500}
                className={inputCls + " resize-none"}
              />
              <p className="text-[11px] text-zinc-700 mt-1">{form.bio.length}/500</p>
            </div>

            <div>
              <label className={labelCls}>Banner URL</label>
              <input
                type="url"
                value={form.banner}
                onChange={update("banner")}
                placeholder="https://example.com/banner.jpg"
                className={inputCls}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold tracking-wide transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
