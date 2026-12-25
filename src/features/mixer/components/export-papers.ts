import type { Question } from "@/features/lessons/schema";
import { mathSegments, parseMarkdownLite } from "@/lib/markdown-lite";
import { mediaUrl } from "@/lib/media";
import { type ZipEntry, zip } from "@/lib/zip";
import {
  answersDocx,
  examDocx,
  fileSlug,
  type PaperAssets,
  type PaperHeader,
  type PaperImage,
} from "../domain/docx";
import { answerParts, type Exam } from "../domain/mix";
import { mathmlOf, mathmlToOmml } from "../domain/omml";
import { mixerCopy as t } from "../messages";

/**
 * Builds the Word files in the browser (loaded on the first download): no
 * function time or bandwidth of ours, and the canvas turns WebP pictures,
 * which older Word versions cannot open, into PNG.
 */

const DOCX =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export type PaperJob = {
  exams: readonly Exam[];
  header: PaperHeader;
  /** KaTeX HTML of a formula, from the page's formula cache. */
  tex: (tex: string, display: boolean) => string | undefined;
  solutions: boolean;
};

export type PaperFile = {
  name: string;
  blob: Blob;
  missingImages: number;
  /** Formulas printed as their source. */
  rawFormulas: number;
};

const textsOf = (q: Question) => [
  q.stem,
  q.explanation ?? "",
  ...(q.type === "mcq" ? q.options.map((o) => o.text) : []),
  ...(q.type === "tf" ? q.statements.map((s) => s.text) : []),
];

function mediaPaths(exams: readonly Exam[]): string[] {
  const out = new Set<string>();
  for (const { items } of exams)
    for (const { question: q } of items) {
      if (q.image) out.add(q.image.path);
      if (q.type === "mcq")
        for (const o of q.options) if (o.image) out.add(o.image.path);
      for (const text of textsOf(q))
        for (const node of parseMarkdownLite(text).flat())
          if (node.t === "image") out.add(node.path);
    }
  return [...out];
}

async function loadImage(path: string): Promise<PaperImage | null> {
  const url = mediaUrl(path);
  if (!url) return null;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob);
    const { width, height } = bitmap;
    const native = { "image/png": "png", "image/jpeg": "jpeg" } as const;
    const ext = native[blob.type as keyof typeof native];
    if (ext)
      return {
        data: new Uint8Array(await blob.arrayBuffer()),
        ext,
        width,
        height,
      };
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    // Transparent drawings are printed on white paper.
    context.fillStyle = "white";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 0, 0);
    const png = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/png"),
    );
    return png
      ? {
          data: new Uint8Array(await png.arrayBuffer()),
          ext: "png",
          width,
          height,
        }
      : null;
  } catch {
    return null;
  }
}

/** Formulas and images of the job, each converted once. */
async function assetsOf(job: PaperJob) {
  const paths = mediaPaths(job.exams);
  const loaded = await Promise.all(paths.map(loadImage));
  const images = new Map<string, PaperImage>();
  loaded.forEach((image, i) => {
    if (image) images.set(paths[i] as string, image);
  });
  const cache = new Map<string, string | null>();
  const assets: PaperAssets = {
    images,
    math: (tex, display) => {
      const key = `${display ? "D" : "I"}${tex}`;
      const hit = cache.get(key);
      if (hit !== undefined) return hit;
      const mathml = mathmlOf(job.tex(tex, display) ?? "");
      const omml = mathml ? mathmlToOmml(mathml) : null;
      cache.set(key, omml);
      return omml;
    },
  };
  /** What did not make it; ask once the documents are written. */
  const problems = () => ({
    missingImages: paths.length - images.size,
    rawFormulas: [...cache.values()].filter((v) => v === null).length,
  });
  return { assets, problems };
}

const file = (
  name: string,
  data: Uint8Array,
  type: string,
  problems = { missingImages: 0, rawFormulas: 0 },
): PaperFile => ({
  name,
  blob: new Blob([data as BlobPart], { type }),
  ...problems,
});

export async function exportExam(
  job: PaperJob,
  exam: Exam,
  solved: boolean,
): Promise<PaperFile> {
  const { assets, problems } = await assetsOf({ ...job, exams: [exam] });
  const docx = await examDocx(exam, job.header, assets, solved);
  return file(
    `${t.files[solved ? "solution" : "exam"](exam.code)}.docx`,
    docx,
    DOCX,
    problems(),
  );
}

export async function exportAnswers(job: PaperJob): Promise<PaperFile> {
  return file(
    `${t.files.answers}.docx`,
    await answersDocx(job.exams, job.header, answerParts(job.exams)),
    DOCX,
  );
}

/** Every paper, the answer table and, when asked for, the solutions. */
export async function exportAll(job: PaperJob): Promise<PaperFile> {
  const { assets, problems } = await assetsOf(job);
  const entries: ZipEntry[] = [
    {
      name: `${t.files.answers}.docx`,
      data: await answersDocx(job.exams, job.header, answerParts(job.exams)),
    },
  ];
  for (const exam of job.exams) {
    entries.push({
      name: `${t.files.exam(exam.code)}.docx`,
      data: await examDocx(exam, job.header, assets),
    });
    if (job.solutions)
      entries.push({
        name: `${t.files.solutionFolder}/${t.files.solution(exam.code)}.docx`,
        data: await examDocx(exam, job.header, assets, true),
      });
  }
  return file(
    `${fileSlug(job.header.title)}-${job.exams.length}-ma-de.zip`,
    await zip(entries),
    "application/zip",
    problems(),
  );
}

/** Formulas the exams show, so a download can wait for the last ones. */
export function formulasOf(exams: readonly Exam[]) {
  return exams.flatMap((e) =>
    e.items.flatMap((i) => textsOf(i.question).flatMap(mathSegments)),
  );
}

export function saveFile({ name, blob }: PaperFile) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  // Some mobile browsers read the blob after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
