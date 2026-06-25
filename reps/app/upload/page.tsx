"use client";

import { useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  Upload, X, Film, ImageIcon, Tag, AlertCircle,
  CheckCircle, Clock, Loader,
} from "lucide-react";

export default function UploadPage() {
  const { user } = useAuth();
  const router = useRouter();
  const videoRef = useRef<HTMLInputElement>(null);
  const thumbnailRef = useRef<HTMLInputElement>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form, setForm] = useState({
    title: "", description: "", category: "", tags: "",
    visibility: "PUBLIC", allowComments: true, allowSharing: true,
  });

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) { toast.error("Video must be under 500MB"); return; }
    setVideoFile(file);
    if (!form.title) setForm((f) => ({ ...f, title: file.name.replace(/\.[^.]+$/, "") }));
  }

  function handleThumbnailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Thumbnail must be under 5MB"); return; }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  }

  async function uploadFile(file: File, type: "video" | "image"): Promise<string> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", type);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.url;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!videoFile) { toast.error("Please select a video to upload"); return; }
    if (!form.title.trim()) { toast.error("Please enter a title"); return; }
    setUploading(true);
    setUploadProgress(10);

    try {
      const videoUrl = await uploadFile(videoFile, "video");
      setUploadProgress(60);

      let thumbnailUrl = "";
      if (thumbnailFile) {
        thumbnailUrl = await uploadFile(thumbnailFile, "image");
      }
      setUploadProgress(80);

      const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category || null,
          tags,
          visibility: form.visibility,
          allowComments: form.allowComments,
          allowSharing: form.allowSharing,
          videoUrl,
          thumbnailUrl: thumbnailUrl || null,
        }),
      });

      setUploadProgress(100);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast.success("Video uploaded! AI moderation in progress...");
      router.push(`/watch/${data.video.id}`);
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <h2 className="text-2xl font-bold mb-2">Sign in to upload</h2>
          <p className="text-gray-500">You need an account to upload videos on REPS</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center">
            <Upload className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Upload Video</h1>
            <p className="text-sm text-gray-500">Share your content with the world</p>
          </div>
        </div>

        <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-indigo-700 dark:text-indigo-300">AI Content Moderation</p>
            <p className="text-indigo-600 dark:text-indigo-400 mt-0.5">
              All videos are automatically scanned by our AI system for policy violations before publishing.
              Approved videos go live instantly. Violations are flagged for review.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div
            onClick={() => videoRef.current?.click()}
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              videoFile
                ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
                : "border-gray-300 dark:border-white/20 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-gray-50 dark:hover:bg-white/5"
            }`}
          >
            <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={handleVideoChange} />
            {videoFile ? (
              <div className="flex items-center justify-center gap-3">
                <Film className="w-8 h-8 text-indigo-500" />
                <div className="text-left">
                  <p className="font-semibold text-gray-900 dark:text-white">{videoFile.name}</p>
                  <p className="text-sm text-gray-500">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setVideoFile(null); }}
                  className="ml-auto p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-12 h-12 text-gray-400 dark:text-gray-600 mx-auto mb-3" />
                <p className="font-semibold text-gray-700 dark:text-gray-300">Click to select a video</p>
                <p className="text-sm text-gray-400 mt-1">MP4, WebM, MOV up to 500MB</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={update("title")}
                  placeholder="Give your video a catchy title"
                  required
                  maxLength={100}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Description</label>
                <textarea
                  value={form.description}
                  onChange={update("description")}
                  placeholder="Describe your video..."
                  rows={4}
                  maxLength={5000}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category</label>
                <select
                  value={form.category}
                  onChange={update("category")}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                >
                  <option value="">Select a category</option>
                  {VIDEO_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
                  <Tag className="w-4 h-4" /> Tags
                </label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={update("tags")}
                  placeholder="gaming, tutorial, fun (comma separated)"
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Thumbnail</label>
                <div
                  onClick={() => thumbnailRef.current?.click()}
                  className="relative aspect-video rounded-xl border-2 border-dashed border-gray-300 dark:border-white/20 hover:border-indigo-400 dark:hover:border-indigo-500 overflow-hidden cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-white/5"
                >
                  <input ref={thumbnailRef} type="file" accept="image/*" className="hidden" onChange={handleThumbnailChange} />
                  {thumbnailPreview ? (
                    <>
                      <img src={thumbnailPreview} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setThumbnailFile(null); setThumbnailPreview(""); }}
                        className="absolute top-2 right-2 p-1 bg-black/60 rounded-full text-white"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-2">
                      <ImageIcon className="w-8 h-8 text-gray-400" />
                      <p className="text-sm text-gray-400">Upload thumbnail</p>
                      <p className="text-xs text-gray-400">JPG, PNG, WebP up to 5MB</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Visibility</label>
                <div className="grid grid-cols-3 gap-2">
                  {["PUBLIC", "UNLISTED", "PRIVATE"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, visibility: v }))}
                      className={`py-2 px-3 rounded-lg text-xs font-medium transition-all border ${
                        form.visibility === v
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:border-indigo-400"
                      }`}
                    >
                      {v.charAt(0) + v.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { field: "allowComments", label: "Allow comments" },
                  { field: "allowSharing", label: "Allow sharing" },
                ].map(({ field, label }) => (
                  <label key={field} className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form[field as keyof typeof form] as boolean}
                      onChange={update(field)}
                      className="w-4 h-4 rounded accent-indigo-600"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm text-gray-500">
                <span className="flex items-center gap-2"><Loader className="w-4 h-4 animate-spin text-indigo-500" /> Uploading & processing...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !videoFile}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-500/25 text-lg"
          >
            {uploading ? (
              <><Loader className="w-5 h-5 animate-spin" /> Uploading...</>
            ) : (
              <><Upload className="w-5 h-5" /> Publish Video</>
            )}
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
