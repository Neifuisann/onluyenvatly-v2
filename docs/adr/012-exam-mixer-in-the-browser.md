# ADR-012: Printed exam versions, mixed and written as Word files in the browser

- **Status:** Proposed (teacher request 2026-12, backlog B-16)
- **Date:** 2026-12-24

## Context
A teacher has one original exam and wants, say, six versions to print, as Word files with one answer table for all of them, not six online lessons. Or they have a bank (85 questions in 10 sections) and want 15 exams that each draw a question from every section. Papers hold formulas and pictures and must stay editable in Word.

Constraints: the free quotas (docs/08), and no key on a paper.

## Options
1. **Store each version as a lesson.** Reuses everything, but clutters the lesson list with copies nobody takes online, and still needs a Word export.
2. **A server route that builds the files.** CPU and response size count against the Hobby quota, and pictures would pass through functions (against ADR-006).
3. **Build them in the teacher's browser (chosen).**

## Decision
Option 3, `src/features/mixer`.
- **Mixing (pure, `domain/mix.ts`):** seeded, so the same lesson, settings and seed always give the same exams and a file can be downloaded again. Questions shuffle within their part (mcq, tf, short). Shared stems ("dùng cho câu 5 và câu 6") stay together and are renumbered, and so does a question that leans on the one before it ("ở câu trên", "kết quả câu 2"); options such as "Cả A và B" keep their place; letters named in a solution follow the shuffle.
- **Word files (`domain/docx.ts`, `omml.ts`, `zip.ts`):** OOXML written by hand, no dependency. Formulas are KaTeX's MathML turned into Word equations, so they can be edited.
- **State:** settings per lesson and the school's name in `localStorage`. Nothing is written to the database, so no migration.

## Consequences
- One cached read of the lesson per visit; mixing and downloading cost the server nothing.
- Editing the lesson changes the exams it gives, so an answer table must be downloaded together with its papers (the ZIP always holds both). The browser remembers the layout of the last papers downloaded (`domain/handed-out.ts`): when the same codes now stand for other papers, the page says so and, if only the settings changed, offers the way back.
- The wording rules (`domain/wording.test.ts`) are patterns, not understanding: a reference phrased some other way is not caught, so a teacher should still read one paper before printing.
- The settings stay on one device.
- Checked against the OOXML schema and a browser renderer; opening in desktop Word is for the owner to confirm before sign-off.
