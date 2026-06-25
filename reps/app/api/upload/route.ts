import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const formData = await req.formData();
    const file = formData.get("file") as File;
    const type = formData.get("type") as string;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const maxSizeMB = type === "video" ? 500 : 5;
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      return NextResponse.json({ error: `File too large. Max ${maxSizeMB}MB` }, { status: 400 });
    }

    const allowedVideoTypes = ["video/mp4", "video/webm", "video/ogg", "video/avi", "video/mov", "video/quicktime"];
    const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

    if (type === "video" && !allowedVideoTypes.includes(file.type)) {
      return NextResponse.json({ error: "Invalid video format" }, { status: 400 });
    }
    if (type === "image" && !allowedImageTypes.includes(file.type)) {
      return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
    }

    const ext = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${ext}`;
    const uploadDir = join(process.cwd(), "public", "uploads", type === "video" ? "videos" : "images");

    await mkdir(uploadDir, { recursive: true });
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(join(uploadDir, fileName), buffer);

    const url = `/uploads/${type === "video" ? "videos" : "images"}/${fileName}`;
    return NextResponse.json({ url, fileName });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
