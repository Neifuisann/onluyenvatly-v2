import { createAvatarUploadUrl, saveMyAvatar } from "../actions";
import { avatarCopy } from "../avatar-copy";
import { AVATAR_SIDE, MAX_AVATAR_BYTES } from "../domain/avatar-limits";
import { accountFormCopy as t } from "../form-copy";

export type AvatarStatus = { tone: "ok" | "error"; text: string };

/** Center-crops to a square and encodes a small WebP in the browser. */
async function squareWebp(
  file: File,
): Promise<{ blob: Blob; side: number } | null> {
  if (!/^image\/(png|jpeg|webp|gif|bmp|avif)$/.test(file.type)) return null;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return null;
  }
  const side = Math.min(bitmap.width, bitmap.height);
  const out = Math.min(AVATAR_SIDE, side);
  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    out,
    out,
  );
  bitmap.close();
  for (const quality of [0.85, 0.7, 0.5]) {
    const blob = await new Promise<Blob | null>((r) =>
      canvas.toBlob(r, "image/webp", quality),
    );
    if (blob?.type !== "image/webp") return null;
    if (blob.size <= MAX_AVATAR_BYTES) return { blob, side: out };
  }
  return null;
}

const failed = (text: string): AvatarStatus => ({ tone: "error", text });

/** Crop, signed upload, save. Loaded once a picture is picked. */
export async function uploadAvatar(file: File): Promise<AvatarStatus> {
  const square = await squareWebp(file);
  if (!square) return failed(avatarCopy.avatarFailed);
  const ticket = await createAvatarUploadUrl({
    contentType: "image/webp",
    bytes: square.blob.size,
    width: square.side,
    height: square.side,
  }).catch(() => null);
  if (!ticket) return failed(t.avatarUploadFailed);
  if (!ticket.ok) return failed(ticket.message);
  const res = await fetch(ticket.data.uploadUrl, {
    method: "PUT",
    headers: {
      "content-type": "image/webp",
      "cache-control": "max-age=31536000",
      "x-upsert": "false",
    },
    body: square.blob,
  }).catch(() => null);
  if (!res?.ok) return failed(t.avatarUploadFailed);
  const saved = await saveMyAvatar(ticket.data.path);
  return saved.ok
    ? { tone: "ok", text: avatarCopy.avatarSaved }
    : failed(saved.message);
}
