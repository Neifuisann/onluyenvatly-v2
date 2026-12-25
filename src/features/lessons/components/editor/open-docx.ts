import { uploadImage } from "@/features/media/components/upload-image";
import { imageMarkup } from "@/features/media/domain/upload";
import { type DocxPicture, readDocx } from "../../domain/docx-read";
import { parseLessonText } from "../../domain/parser";
import { type Tidied, tidyExam } from "../../domain/tidy";
import type { CodeEditorHandle } from "./code-editor";

export type OpenedDocx = Tidied & {
  /** Pictures the questions use, still to upload. */
  pictures: DocxPicture[];
  lostPictures: number;
  lostFormulas: number;
};

export const isDocx = (file: File) => /\.docx$/i.test(file.name);

/**
 * Reads a Word exam into the editor, after the questions already there, as
 * one undoable change. The file never leaves the browser. Says why when it
 * can't.
 */
export async function openDocx(
  file: File,
  editor: CodeEditorHandle,
): Promise<OpenedDocx | "unreadable" | "empty"> {
  const doc = await file
    .arrayBuffer()
    .then((b) => readDocx(new Uint8Array(b)))
    .catch(() => null);
  if (!doc) return "unreadable";

  // Numbers of an earlier file's pictures that are still waiting.
  const text = editor.text();
  const taken = Math.max(
    0,
    ...[...text.matchAll(/\[Hình (\d+)\]/g)].map((m) => Number(m[1])),
  );
  const renamed = (s: string) =>
    s.replace(/\[Hình (\d+)\]/g, (_, n) => `[Hình ${Number(n) + taken}]`);

  const questions = parseLessonText(text).lines.length;
  const tidied = tidyExam(doc.lines, { start: questions + 1 });
  if (!tidied) return "empty";
  const insert = renamed(tidied.text);
  const kept = text.trimEnd();
  const gap = kept ? "\n\n" : "";
  editor.apply([{ from: kept.length, to: text.length, insert: gap + insert }], {
    line: `${kept}${gap}`.split("\n").length,
  });
  const count = (token: string) => tidied.text.split(token).length - 1;
  return {
    ...tidied,
    text: insert,
    pictures: doc.pictures
      .filter((p) => tidied.text.includes(p.token))
      .map((p) => ({ ...p, token: renamed(p.token) })),
    // Only what the questions lost: a school's crest does not matter.
    lostPictures: count("[Hình]"),
    lostFormulas: count("[Công thức]"),
  };
}

/**
 * Uploads the pictures and puts each where its `[Hình n]` stands, if it still
 * does. Returns how many failed; their `[Hình n]` stay as a reminder.
 */
export async function uploadPictures(
  pictures: readonly DocxPicture[],
  editor: () => CodeEditorHandle | null,
  onProgress: (left: number) => void,
): Promise<number> {
  let failed = 0;
  let left = pictures.length;
  for (const p of pictures) {
    onProgress(left);
    left -= 1;
    if (!editor()?.text().includes(p.token)) continue;
    const bytes = await p.read();
    const sent =
      bytes &&
      (await uploadImage(new Blob([bytes as BlobPart], { type: p.type })));
    const h = editor();
    if (!h) return failed;
    if (!sent?.ok) {
      failed += 1;
      continue;
    }
    const markup = imageMarkup(sent.data.path, sent.data);
    const edits = [];
    const now = h.text();
    for (
      let at = now.indexOf(p.token);
      at >= 0;
      at = now.indexOf(p.token, at + 1)
    )
      edits.push({ from: at, to: at + p.token.length, insert: markup });
    if (edits.length) h.apply(edits);
  }
  return failed;
}
