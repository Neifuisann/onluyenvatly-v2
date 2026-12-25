/**
 * Theory materials (S8-02), in the order of the 2018 programme (B-17). Pages
 * came from v1 (`legacyPaths`); some have moved since (`movedFrom`), and the
 * newer ones have neither.
 */
export type MaterialTopic = {
  /** URL segment, unique within its chapter. */
  slug: string;
  title: string;
  /** One or two sentences for the card and `<meta name="description">`. */
  description: string;
  subtopics: string[];
  /** v1 paths under `materials/` without `.html`, for their redirects. */
  legacyPaths?: string[];
  /** Earlier addresses under `/ly-thuyet/`, redirected here. */
  movedFrom?: string[];
};

/** A reference on another site (v1 grade 12 materials.json). */
export type MaterialLink = { title: string; url: string; group: string };

export type MaterialChapter = {
  slug: string;
  title: string;
  description: string;
  topics: MaterialTopic[];
  links: MaterialLink[];
};

export type MaterialGrade = {
  grade: 10 | 11 | 12;
  chapters: MaterialChapter[];
};

export type MaterialCatalog = MaterialGrade[];
