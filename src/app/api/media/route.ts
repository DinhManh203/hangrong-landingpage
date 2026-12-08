import crypto from "node:crypto";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { guardBuilderApi } from "@/lib/api-guard";
import { getAdminSession } from "@/lib/auth";

export interface MediaAssetItem {
  url: string;
  name: string;
  kind: "image" | "video";
  source: "builtin" | "uploaded";
}

const BUILTIN_ASSETS: MediaAssetItem[] = [
  { url: "/logo-images/header_logo.png", name: "Logo Header", kind: "image", source: "builtin" },
  { url: "/logo-images/logo.png", name: "Logo Gốc", kind: "image", source: "builtin" },
  { url: "/gif/loading-rider-transparent.webp", name: "Linh vật Shipper (WebP)", kind: "image", source: "builtin" },
  { url: "/gif/loading-rider-transparent.gif", name: "Linh vật Shipper (GIF)", kind: "image", source: "builtin" },
  { url: "/stuff-images/paperplane/paper_plane.png", name: "Máy bay giấy", kind: "image", source: "builtin" },
  { url: "/videos/rick_roll_.mp4", name: "Video Trailer mặc định", kind: "video", source: "builtin" },
];

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const ALLOWED_MIME_TO_EXT: Record<string, { ext: string; kind: "image" | "video" }> = {
  "image/png": { ext: "png", kind: "image" },
  "image/jpeg": { ext: "jpg", kind: "image" },
  "image/webp": { ext: "webp", kind: "image" },
  "image/gif": { ext: "gif", kind: "image" },
  "image/avif": { ext: "avif", kind: "image" },
  "video/mp4": { ext: "mp4", kind: "video" },
  "video/webm": { ext: "webm", kind: "video" },
};
const VIDEO_EXTS = new Set([".mp4", ".webm"]);
const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  }

  const uploaded: MediaAssetItem[] = [];
  try {
    const entries = await readdir(UPLOAD_DIR, { withFileTypes: true });
    const filesWithMtime = await Promise.all(
      entries
        .filter((e) => e.isFile())
        .map(async (entry) => {
          const ext = path.extname(entry.name).toLowerCase();
          const kind = VIDEO_EXTS.has(ext)
            ? ("video" as const)
            : IMAGE_EXTS.has(ext)
              ? ("image" as const)
              : null;
          if (!kind) return null;
          const fileStat = await stat(path.join(UPLOAD_DIR, entry.name)).catch(() => null);
          return {
            url: `/uploads/${entry.name}`,
            name: entry.name,
            kind,
            source: "uploaded" as const,
            mtimeMs: fileStat?.mtimeMs ?? 0,
          };
        })
    );

    filesWithMtime
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.mtimeMs - a.mtimeMs)
      .forEach((item) =>
        uploaded.push({
          url: item.url,
          name: item.name,
          kind: item.kind,
          source: item.source,
        })
      );
  } catch {
    // Directory may not exist yet before first upload
  }

  return NextResponse.json({ assets: [...uploaded, ...BUILTIN_ASSETS] });
}

export async function POST(request: Request) {
  const guard = await guardBuilderApi(request, {
    rateKey: "media-upload",
    maxPerMinute: 25,
    requireMongo: false,
  });
  if (!guard.ok) return guard.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Dữ liệu tải lên không hợp lệ." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Vui lòng chọn tệp hợp lệ." }, { status: 400 });
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Dung lượng tệp tối đa là 20 MB." }, { status: 400 });
  }

  const spec = ALLOWED_MIME_TO_EXT[file.type.toLowerCase()];
  if (!spec) {
    return NextResponse.json(
      { error: "Chỉ hỗ trợ ảnh PNG/JPG/WebP/GIF/AVIF hoặc video MP4/WebM." },
      { status: 400 }
    );
  }

  const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${spec.ext}`;
  const targetPath = path.join(UPLOAD_DIR, safeName);

  try {
    await mkdir(UPLOAD_DIR, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await writeFile(targetPath, bytes);
    return NextResponse.json({
      asset: {
        url: `/uploads/${safeName}`,
        name: safeName,
        kind: spec.kind,
        source: "uploaded",
      } satisfies MediaAssetItem,
    });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      return NextResponse.json(
        {
          error:
            "Hệ thống tệp máy chủ đang ở chế độ chỉ đọc (read-only). Vui lòng dán trực tiếp link URL ảnh/video.",
        },
        { status: 507 }
      );
    }
    return NextResponse.json({ error: "Không thể lưu tệp lên máy chủ." }, { status: 500 });
  }
}
