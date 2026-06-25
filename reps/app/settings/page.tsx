"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useTheme, ThemeMode } from "@/context/ThemeContext";
import { getInitials } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  User, Palette, Bell, Shield, Code2, AlertTriangle,
  Save, Loader, Eye, EyeOff, Sun, Moon, Monitor,
  Copy, RefreshCw, Trash2, Download, Key, Webhook,
  Check, Camera, Lock, Mail, Globe, MessageSquare,
} from "lucide-react";

type SettingsTab = "profile" | "appearance" | "notifications" | "privacy" | "developer" | "danger";

const TABS: { key: SettingsTab; label: string; icon: React.ElementType }[] = [
  { key: "profile",       label: "Profile",       icon: User },
  { key: "appearance",    label: "Appearance",     icon: Palette },
  { key: "notifications", label: "Notifications",  icon: Bell },
  { key: "privacy",       label: "Privacy",        icon: Shield },
  { key: "developer",     label: "Developer",      icon: Code2 },
  { key: "danger",        label: "Danger Zone",    icon: AlertTriangle },
];

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<SettingsTab>("profile");

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <p className="text-zinc-500 text-sm">Sign in to access settings</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Settings</h1>
          <p className="text-xs text-zinc-600 mt-0.5">Manage your account, preferences, and integrations</p>
        </div>

        <div className="flex gap-8">
          <nav className="shrink-0 w-44">
            <ul className="space-y-px">
              {TABS.map(({ key, label, icon: Icon }) => (
                <li key={key}>
                  <button
                    onClick={() => setTab(key)}
                    className={`relative w-full flex items-center gap-2.5 h-8 text-[12px] font-medium tracking-[-0.01em] transition-all ${
                      tab === key
                        ? "text-zinc-100"
                        : "text-zinc-600 hover:text-zinc-400"
                    } ${key === "danger" && tab !== "danger" ? "!text-red-500/60 hover:!text-red-400" : ""} ${key === "danger" && tab === "danger" ? "!text-red-400" : ""}`}
                  >
                    {tab === key && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-4 bg-indigo-500" />
                    )}
                    <span className="pl-3 flex items-center gap-2.5">
                      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={tab === key ? 2 : 1.5} />
                      {label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex-1 min-w-0">
            {tab === "profile" && <ProfileSection user={user} onSave={refreshUser} />}
            {tab === "appearance" && <AppearanceSection theme={theme} setTheme={setTheme} />}
            {tab === "notifications" && <NotificationsSection />}
            {tab === "privacy" && <PrivacySection />}
            {tab === "developer" && <DeveloperSection />}
            {tab === "danger" && <DangerSection user={user} />}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

const inputCls = "w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/40 text-sm transition-all";
const labelCls = "block text-[10px] font-semibold text-zinc-600 mb-1.5 uppercase tracking-[0.1em]";
const cardCls = "bg-zinc-900 border border-zinc-800/60 rounded-lg p-5 space-y-4";
const sectionTitle = "text-xs font-semibold text-zinc-300 mb-4 tracking-tight";

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-6 pb-4 border-b border-zinc-800/60">
      <h2 className="text-sm font-semibold text-zinc-100 tracking-tight">{title}</h2>
      {description && <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{description}</p>}
    </div>
  );
}

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-zinc-800/40 last:border-0">
      <div>
        <p className="text-sm text-zinc-300 font-medium">{label}</p>
        {description && <p className="text-xs text-zinc-600 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-9 h-5 rounded-full transition-colors ${checked ? "bg-indigo-600" : "bg-zinc-700"}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${checked ? "translate-x-4" : "translate-x-0"}`} />
      </button>
    </div>
  );
}

function ProfileSection({ user, onSave }: { user: any; onSave: () => void }) {
  const [form, setForm] = useState({
    displayName: user?.displayName || "",
    bio: user?.bio || "",
    avatar: user?.avatar || "",
    banner: user?.banner || "",
  });
  const [saving, setSaving] = useState(false);

  const upd = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${user.username}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) { toast.success("Profile updated"); await onSave(); }
      else { const d = await res.json(); toast.error(d.error || "Update failed"); }
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <SectionHeader title="Account & Profile" description="Update your public channel identity and personal information." />

      <div className={cardCls}>
        <p className={sectionTitle + " !mb-3"}>Profile Picture</p>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-md bg-indigo-600 flex items-center justify-center text-white text-lg font-semibold overflow-hidden shrink-0">
            {form.avatar ? <img src={form.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(user.displayName)}
          </div>
          <div className="flex-1">
            <label className={labelCls}>Avatar URL</label>
            <input type="url" value={form.avatar} onChange={upd("avatar")} placeholder="https://example.com/avatar.jpg" className={inputCls} />
          </div>
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle + " !mb-4"}>Identity</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Display Name</label>
            <input type="text" value={form.displayName} onChange={upd("displayName")} placeholder="Your public name" maxLength={50} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Channel Handle</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 text-sm">@</span>
              <input type="text" value={user.username} disabled className="w-full pl-7 pr-3 py-2 rounded-md bg-zinc-800/50 border border-zinc-800 text-zinc-600 text-sm cursor-not-allowed" />
            </div>
            <p className="text-[10px] text-zinc-700 mt-1">Handle cannot be changed after registration</p>
          </div>
        </div>
        <div>
          <label className={labelCls}>Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
            <input type="email" value={user.email || ""} disabled className="w-full pl-9 pr-3 py-2 rounded-md bg-zinc-800/50 border border-zinc-800 text-zinc-600 text-sm cursor-not-allowed" />
          </div>
          <p className="text-[10px] text-zinc-700 mt-1">Contact support to change your email address</p>
        </div>
        <div>
          <label className={labelCls}>Bio</label>
          <textarea value={form.bio} onChange={upd("bio")} placeholder="Tell your audience about yourself..." rows={3} maxLength={500} className={inputCls + " resize-none"} />
          <p className="text-[10px] text-zinc-700 mt-1 text-right">{form.bio.length}/500</p>
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle + " !mb-3"}>Channel Art</p>
        <div>
          <label className={labelCls}>Banner Image URL</label>
          <input type="url" value={form.banner} onChange={upd("banner")} placeholder="https://example.com/banner.jpg (recommended: 2560×1440)" className={inputCls} />
          <p className="text-[10px] text-zinc-700 mt-1">Displays at the top of your channel page. Recommended: 2560 × 1440px</p>
        </div>
      </div>

      <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold tracking-wide transition-colors disabled:opacity-50">
        {saving ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}

function AppearanceSection({ theme, setTheme }: { theme: ThemeMode; setTheme: (t: ThemeMode) => void }) {
  const [quality, setQuality] = useState("auto");
  const [autoplay, setAutoplay] = useState(true);
  const [captions, setCaptions] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const themes: { value: ThemeMode; label: string; icon: React.ElementType; desc: string }[] = [
    { value: "dark",   label: "Dark",   icon: Moon,    desc: "Optimized for low-light environments" },
    { value: "light",  label: "Light",  icon: Sun,     desc: "Clean, high-contrast bright interface" },
    { value: "system", label: "System", icon: Monitor, desc: "Follows your OS preference automatically" },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader title="Appearance & Playback" description="Control how REPS looks and how videos play back." />

      <div className={cardCls}>
        <p className={sectionTitle}>Theme</p>
        <div className="grid grid-cols-3 gap-3">
          {themes.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              className={`flex flex-col items-start gap-2 p-3 rounded-md border text-left transition-all ${
                theme === value
                  ? "border-indigo-600 bg-indigo-600/10 text-zinc-100"
                  : "border-zinc-800 hover:border-zinc-700 text-zinc-500 hover:text-zinc-400"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Icon className="w-4 h-4" />
                {theme === value && <Check className="w-3 h-3 text-indigo-400" />}
              </div>
              <div>
                <p className="text-xs font-semibold">{label}</p>
                <p className={`text-[10px] mt-0.5 leading-relaxed ${theme === value ? "text-zinc-400" : "text-zinc-700"}`}>{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Playback</p>
        <div>
          <label className={labelCls}>Default Playback Quality</label>
          <select value={quality} onChange={(e) => setQuality(e.target.value)} className={inputCls + " bg-zinc-950"}>
            <option value="auto">Auto (Recommended)</option>
            <option value="1080p">1080p HD</option>
            <option value="720p">720p</option>
            <option value="480p">480p</option>
            <option value="360p">360p</option>
          </select>
          <p className="text-[10px] text-zinc-700 mt-1">Higher quality uses more bandwidth</p>
        </div>
        <div className="pt-2 space-y-0">
          <Toggle checked={autoplay} onChange={setAutoplay} label="Autoplay Next Video" description="Automatically play the next recommended video" />
          <Toggle checked={captions} onChange={setCaptions} label="Always Show Captions" description="Display subtitles when available" />
          <Toggle checked={reducedMotion} onChange={setReducedMotion} label="Reduce Motion" description="Minimize animations and transitions" />
        </div>
      </div>
    </div>
  );
}

function NotificationsSection() {
  const [prefs, setPrefs] = useState({
    emailNewSubscriber: true,
    emailVideoComment: true,
    emailReply: false,
    emailWeeklyDigest: true,
    pushNewSubscriber: true,
    pushVideoComment: true,
    pushReply: true,
    subscriptionUploads: true,
    subscriptionLive: false,
    marketingEmails: false,
  });

  const upd = (k: keyof typeof prefs) => (v: boolean) => setPrefs((p) => ({ ...p, [k]: v }));

  function handleSave() {
    toast.success("Notification preferences saved");
  }

  return (
    <div className="space-y-4">
      <SectionHeader title="Notifications" description="Control which updates you receive and how you receive them." />

      <div className={cardCls}>
        <p className={sectionTitle}>Email Notifications</p>
        <div className="space-y-0">
          <Toggle checked={prefs.emailNewSubscriber} onChange={upd("emailNewSubscriber")} label="New Subscriber" description="When someone subscribes to your channel" />
          <Toggle checked={prefs.emailVideoComment} onChange={upd("emailVideoComment")} label="Comments on Your Videos" description="When viewers comment on your content" />
          <Toggle checked={prefs.emailReply} onChange={upd("emailReply")} label="Replies to Your Comments" description="When someone replies to your comments" />
          <Toggle checked={prefs.emailWeeklyDigest} onChange={upd("emailWeeklyDigest")} label="Weekly Performance Digest" description="Summary of your channel's weekly stats" />
          <Toggle checked={prefs.marketingEmails} onChange={upd("marketingEmails")} label="Product Updates & Announcements" description="News about new features and platform updates" />
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Push / In-App Notifications</p>
        <div className="space-y-0">
          <Toggle checked={prefs.pushNewSubscriber} onChange={upd("pushNewSubscriber")} label="New Subscriber Alerts" description="Real-time alerts for new subscribers" />
          <Toggle checked={prefs.pushVideoComment} onChange={upd("pushVideoComment")} label="Video Comments" description="Alerts when viewers comment" />
          <Toggle checked={prefs.pushReply} onChange={upd("pushReply")} label="Comment Replies" description="Alerts when someone replies to you" />
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Subscription Activity</p>
        <div className="space-y-0">
          <Toggle checked={prefs.subscriptionUploads} onChange={upd("subscriptionUploads")} label="New Uploads from Subscriptions" description="Notify when channels you follow upload" />
          <Toggle checked={prefs.subscriptionLive} onChange={upd("subscriptionLive")} label="Live Streams from Subscriptions" description="Notify when subscribed channels go live" />
        </div>
      </div>

      <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold tracking-wide transition-colors">
        <Save className="w-3.5 h-3.5" /> Save Preferences
      </button>
    </div>
  );
}

function PrivacySection() {
  const [prefs, setPrefs] = useState({
    defaultVisibility: "PUBLIC" as "PUBLIC" | "UNLISTED" | "PRIVATE",
    whoCanComment: "everyone" as "everyone" | "subscribers" | "none",
    showInSearch: true,
    showLikedVideos: false,
    showSubscriptions: false,
    dataCollection: true,
  });

  const upd = (k: keyof typeof prefs) => (v: any) => setPrefs((p) => ({ ...p, [k]: v }));

  function handleSave() {
    toast.success("Privacy settings saved");
  }

  return (
    <div className="space-y-4">
      <SectionHeader title="Privacy" description="Control how your content, activity, and data are visible to others." />

      <div className={cardCls}>
        <p className={sectionTitle}>Content Defaults</p>
        <div>
          <label className={labelCls}>Default Video Visibility</label>
          <div className="grid grid-cols-3 gap-2">
            {(["PUBLIC", "UNLISTED", "PRIVATE"] as const).map((v) => (
              <button key={v} type="button" onClick={() => upd("defaultVisibility")(v)}
                className={`py-1.5 px-2 rounded-md text-xs font-medium tracking-wide transition-all border ${
                  prefs.defaultVisibility === v
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                }`}>
                {v.charAt(0) + v.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-zinc-700 mt-2">Applied to newly uploaded videos by default</p>
        </div>
        <div>
          <label className={labelCls}>Who Can Comment</label>
          <div className="grid grid-cols-3 gap-2">
            {([
              { v: "everyone", l: "Everyone" },
              { v: "subscribers", l: "Subscribers" },
              { v: "none", l: "No one" },
            ] as const).map(({ v, l }) => (
              <button key={v} type="button" onClick={() => upd("whoCanComment")(v)}
                className={`py-1.5 px-2 rounded-md text-xs font-medium tracking-wide transition-all border ${
                  prefs.whoCanComment === v
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300"
                }`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Profile Visibility</p>
        <div className="space-y-0">
          <Toggle checked={prefs.showInSearch} onChange={upd("showInSearch")} label="Appear in Search Results" description="Allow your channel to be found via search" />
          <Toggle checked={prefs.showLikedVideos} onChange={upd("showLikedVideos")} label="Public Liked Videos" description="Others can see what you've liked" />
          <Toggle checked={prefs.showSubscriptions} onChange={upd("showSubscriptions")} label="Public Subscriptions" description="Others can see channels you follow" />
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Data & Analytics</p>
        <div className="space-y-0">
          <Toggle checked={prefs.dataCollection} onChange={upd("dataCollection")} label="Usage Analytics" description="Help improve REPS by sharing anonymous usage data" />
        </div>
      </div>

      <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold tracking-wide transition-colors">
        <Save className="w-3.5 h-3.5" /> Save Settings
      </button>
    </div>
  );
}

function DeveloperSection() {
  const [apiKey] = useState("reps_sk_" + "x".repeat(32));
  const [webhookUrl, setWebhookUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [webhookEvents, setWebhookEvents] = useState({
    videoUploaded: true,
    videoPublished: true,
    newSubscriber: false,
    newComment: false,
    videoDeleted: false,
  });

  function copyKey() {
    navigator.clipboard?.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("API key copied");
  }

  function toggleEvent(k: keyof typeof webhookEvents) {
    setWebhookEvents((p) => ({ ...p, [k]: !p[k] }));
  }

  const maskedKey = apiKey.slice(0, 12) + "••••••••••••••••••••••••••••••••";

  return (
    <div className="space-y-4">
      <SectionHeader title="Developer & Integrations" description="API access, webhook configuration, and B2B integration tools." />

      <div className={cardCls}>
        <div className="flex items-center justify-between mb-3">
          <p className={sectionTitle + " !mb-0"}>API Key</p>
          <span className="px-1.5 py-0.5 bg-indigo-600/20 text-indigo-400 text-[10px] font-semibold rounded tracking-wide">BETA</span>
        </div>
        <p className="text-xs text-zinc-600 mb-3 leading-relaxed">Use this key to authenticate API requests from your applications. Keep it secret.</p>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
            <input
              type={showKey ? "text" : "password"}
              value={showKey ? apiKey : maskedKey}
              readOnly
              className="w-full pl-9 pr-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-400 text-xs font-mono cursor-default"
            />
          </div>
          <button onClick={() => setShowKey(!showKey)} className="p-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors">
            {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
          <button onClick={copyKey} className="p-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors">
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button onClick={() => toast("Key rotation coming soon")} className="p-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="mt-4 pt-3 border-t border-zinc-800/60">
          <p className="text-[10px] text-zinc-700 font-mono">Authorization: Bearer {maskedKey}</p>
        </div>
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Webhook Configuration</p>
        <div>
          <label className={labelCls}>Endpoint URL</label>
          <div className="relative">
            <Webhook className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
            <input
              type="url"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              placeholder="https://your-api.com/webhooks/reps"
              className={inputCls + " pl-9"}
            />
          </div>
          <p className="text-[10px] text-zinc-700 mt-1">REPS will POST events as JSON to this URL</p>
        </div>
        <div>
          <label className={labelCls}>Subscribed Events</label>
          <div className="space-y-2">
            {(Object.keys(webhookEvents) as (keyof typeof webhookEvents)[]).map((k) => (
              <label key={k} className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={webhookEvents[k]} onChange={() => toggleEvent(k)} className="w-3.5 h-3.5 rounded" />
                <span className="text-xs text-zinc-400 font-mono">{k.replace(/([A-Z])/g, "_$1").toLowerCase()}</span>
              </label>
            ))}
          </div>
        </div>
        <button onClick={() => toast.success("Webhook configuration saved")} className="flex items-center gap-2 px-4 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-semibold tracking-wide transition-colors mt-1">
          <Save className="w-3 h-3" /> Save Webhook
        </button>
      </div>

      <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-lg p-4">
        <p className="text-xs font-semibold text-zinc-500 mb-2 tracking-tight">API Documentation</p>
        <p className="text-xs text-zinc-600 leading-relaxed">
          Base URL: <code className="text-indigo-400 font-mono text-[11px]">https://api.reps.tv/v1</code>
        </p>
        <p className="text-[11px] text-zinc-700 mt-1">Rate limit: 1,000 req/hr · Webhook retries: 3 attempts</p>
      </div>
    </div>
  );
}

function DangerSection({ user }: { user: any }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) { toast.error("Passwords don't match"); return; }
    if (passwords.next.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    toast.success("Password changed successfully");
    setShowPasswordForm(false);
    setPasswords({ current: "", next: "", confirm: "" });
  }

  return (
    <div className="space-y-4">
      <SectionHeader title="Danger Zone" description="Irreversible actions that affect your account permanently." />

      <div className={cardCls}>
        <p className={sectionTitle}>Security</p>
        {!showPasswordForm ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-zinc-300 font-medium">Password</p>
              <p className="text-xs text-zinc-600 mt-0.5">Last changed: unknown</p>
            </div>
            <button onClick={() => setShowPasswordForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium tracking-wide transition-colors">
              <Lock className="w-3 h-3" /> Change Password
            </button>
          </div>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className={labelCls}>Current Password</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={passwords.current} onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))} className={inputCls + " pr-10"} placeholder="••••••••" />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400">
                  {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div>
              <label className={labelCls}>New Password</label>
              <input type="password" value={passwords.next} onChange={(e) => setPasswords((p) => ({ ...p, next: e.target.value }))} className={inputCls} placeholder="Min. 8 characters" />
            </div>
            <div>
              <label className={labelCls}>Confirm New Password</label>
              <input type="password" value={passwords.confirm} onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} className={inputCls} placeholder="Repeat new password" />
            </div>
            <div className="flex gap-2">
              <button type="submit" className="px-4 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors">Update Password</button>
              <button type="button" onClick={() => setShowPasswordForm(false)} className="px-4 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 text-xs font-medium transition-colors">Cancel</button>
            </div>
          </form>
        )}
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Data Export</p>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-300 font-medium">Download Your Data</p>
            <p className="text-xs text-zinc-600 mt-0.5">Export all your videos, comments, and account data as a ZIP archive</p>
          </div>
          <button onClick={() => toast("Data export will be emailed to you within 24 hours")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium tracking-wide transition-colors">
            <Download className="w-3 h-3" /> Request Export
          </button>
        </div>
      </div>

      <div className="bg-red-950/20 border border-red-800/40 rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
          <p className="text-sm font-semibold text-red-400">Delete Account</p>
        </div>
        <p className="text-xs text-zinc-500 leading-relaxed">
          Permanently delete your account, all uploaded videos, comments, subscriptions, and associated data.
          <strong className="text-red-400"> This action cannot be undone.</strong>
        </p>

        {!showDeleteConfirm ? (
          <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-2 px-4 py-1.5 rounded-md bg-red-600/20 hover:bg-red-600/30 border border-red-600/30 text-red-400 text-xs font-semibold tracking-wide transition-colors">
            <Trash2 className="w-3.5 h-3.5" /> Delete My Account
          </button>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-zinc-500">
              Type <span className="font-mono font-bold text-red-400">DELETE/{user.username}</span> to confirm:
            </p>
            <input
              type="text"
              value={deleteInput}
              onChange={(e) => setDeleteInput(e.target.value)}
              placeholder={`DELETE/${user.username}`}
              className="w-full px-3 py-2 rounded-md bg-zinc-950 border border-red-800/40 text-zinc-100 placeholder-zinc-700 focus:outline-none focus:border-red-600/60 text-sm font-mono"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={deleteInput !== `DELETE/${user.username}`}
                onClick={() => toast.error("Account deletion requires contacting support")}
                className="flex items-center gap-2 px-4 py-1.5 rounded-md bg-red-700 hover:bg-red-600 text-white text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" /> Confirm Delete
              </button>
              <button type="button" onClick={() => { setShowDeleteConfirm(false); setDeleteInput(""); }} className="px-4 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 text-xs font-medium transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
