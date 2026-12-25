/**
 * A minimal ZIP writer and reader (a .docx is a ZIP): the platform's own deflate and a
 * CRC table instead of a library. Works in browsers and Node.
 */

export type ZipEntry = { name: string; data: Uint8Array | string };

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

export function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of data) c = (CRC[(c ^ byte) & 0xff] as number) ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

async function deflate(data: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([data as BlobPart])
    .stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Already compressed: deflating again only costs time. */
const STORED = /\.(?:png|jpe?g|docx|zip)$/i;

export async function zip(
  entries: readonly ZipEntry[],
  now: Date = new Date(),
): Promise<Uint8Array> {
  const utf8 = new TextEncoder();
  const time =
    (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const date =
    (Math.max(0, now.getFullYear() - 1980) << 9) |
    ((now.getMonth() + 1) << 5) |
    now.getDate();
  const parts: Uint8Array[] = [];
  const directory: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const name = utf8.encode(entry.name);
    const raw =
      typeof entry.data === "string" ? utf8.encode(entry.data) : entry.data;
    const packed = STORED.test(entry.name) ? raw : await deflate(raw);
    // Fields shared by the local header and the directory record.
    const shared = new DataView(new ArrayBuffer(26));
    shared.setUint16(0, 20, true); // version needed
    shared.setUint16(2, 0x0800, true); // UTF-8 names
    shared.setUint16(4, packed === raw ? 0 : 8, true);
    shared.setUint16(6, time, true);
    shared.setUint16(8, date, true);
    shared.setUint32(10, crc32(raw), true);
    shared.setUint32(14, packed.length, true);
    shared.setUint32(18, raw.length, true);
    shared.setUint16(22, name.length, true);
    const common = new Uint8Array(shared.buffer);
    parts.push(bytes([0x50, 0x4b, 3, 4]), common, name, packed);

    const tail = new DataView(new ArrayBuffer(14));
    tail.setUint32(10, offset, true);
    directory.push(
      bytes([0x50, 0x4b, 1, 2, 20, 0]),
      common,
      new Uint8Array(tail.buffer),
      name,
    );
    offset += 4 + common.length + name.length + packed.length;
  }

  const size = directory.reduce((n, d) => n + d.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, offset, true);
  return concat([...parts, ...directory, new Uint8Array(end.buffer)]);
}

const bytes = (list: number[]) => Uint8Array.from(list);

function concat(chunks: readonly Uint8Array[]): Uint8Array {
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/** Past this a file is not an exam; a small ZIP can hide gigabytes. */
export const UNZIP_MAX = 80 * 1024 * 1024;

export type Unzipped = {
  has: (name: string) => boolean;
  /** Null when the entry is missing, damaged or over the limit. */
  read: (name: string) => Promise<Uint8Array | null>;
};

/** Opens a ZIP; entries are only inflated when read. Null if it isn't one. */
export function unzip(file: Uint8Array, max = UNZIP_MAX): Unzipped | null {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength);
  // The end record sits in the last 22 bytes, before a comment of ≤ 64 KB.
  let end = file.length - 22;
  const stop = Math.max(0, end - 0xffff);
  while (end >= stop && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < stop || end < 0) return null;

  const entries = new Map<
    string,
    { method: number; size: number; at: number }
  >();
  const utf8 = new TextDecoder();
  let at = view.getUint32(end + 16, true);
  const count = view.getUint16(end + 10, true);
  for (let i = 0; i < count; i++) {
    if (at + 46 > file.length || view.getUint32(at, true) !== 0x02014b50) break;
    const nameLength = view.getUint16(at + 28, true);
    const name = utf8.decode(file.subarray(at + 46, at + 46 + nameLength));
    entries.set(name.replace(/^\//, ""), {
      method: view.getUint16(at + 10, true),
      size: view.getUint32(at + 20, true),
      at: view.getUint32(at + 42, true),
    });
    at +=
      46 +
      nameLength +
      view.getUint16(at + 30, true) +
      view.getUint16(at + 32, true);
  }

  let left = max;
  return {
    has: (name) => entries.has(name),
    read: async (name) => {
      const e = entries.get(name);
      if (!e || e.at + 30 > file.length) return null;
      const from =
        e.at +
        30 +
        view.getUint16(e.at + 26, true) +
        view.getUint16(e.at + 28, true);
      const packed = file.subarray(from, from + e.size);
      const raw =
        e.method === 0
          ? packed.length <= left && packed
          : e.method === 8 && (await inflate(packed, left));
      if (!raw) return null;
      left -= raw.length;
      return raw;
    },
  };
}

async function inflate(
  data: Uint8Array,
  max: number,
): Promise<Uint8Array | null> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    const reader = new Blob([data as BlobPart])
      .stream()
      .pipeThrough(new DecompressionStream("deflate-raw"))
      .getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return concat(chunks);
      size += value.length;
      if (size > max) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }
}
