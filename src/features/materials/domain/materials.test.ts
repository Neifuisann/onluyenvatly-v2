import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { compile } from "@mdx-js/mdx";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { describe, expect, it } from "vitest";
import { catalog } from "@/content/ly-thuyet/catalog";
import {
  allTopics,
  findTopic,
  foldVietnamese,
  materialRedirects,
  searchTopics,
  topicParams,
} from "./materials";
import type { MaterialCatalog } from "./types";

const CONTENT = join(process.cwd(), "src", "content", "ly-thuyet");

describe("theory catalog (S8-02)", () => {
  it("follows the 2018 programme: the chapters of each grade", () => {
    const core = (g: number) =>
      catalog
        .find((x) => x.grade === g)
        ?.chapters.map((c) => c.title)
        .filter((x) => x !== "Đọc thêm" && x !== "Chuyên đề học tập");
    expect(core(10)).toEqual([
      "Mở đầu",
      "Động học",
      "Động lực học",
      "Công, năng lượng, công suất",
      "Động lượng",
      "Chuyển động tròn",
      "Biến dạng của vật rắn",
    ]);
    expect(core(11)).toEqual([
      "Dao động",
      "Sóng",
      "Điện trường",
      "Dòng điện, mạch điện",
    ]);
    expect(core(12)).toEqual([
      "Vật lí nhiệt",
      "Khí lí tưởng",
      "Từ trường",
      "Vật lí hạt nhân và phóng xạ",
    ]);
    expect(allTopics(catalog)).toHaveLength(67);
  });

  it("keeps v1's reference links, all https", () => {
    const links = catalog.flatMap((g) => g.chapters.flatMap((c) => c.links));
    expect(links).toHaveLength(24);
    for (const l of links) {
      expect(l.url).toMatch(/^https:\/\//);
      expect(l.title.length).toBeGreaterThan(2);
    }
  });

  it("has unique URLs and one MDX file per topic, and nothing else", () => {
    const hrefs = allTopics(catalog).map((r) => r.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const p of topicParams(catalog))
      expect(
        existsSync(join(CONTENT, p.grade, p.chapter, `${p.slug}.mdx`)),
        `${p.grade}/${p.chapter}/${p.slug}`,
      ).toBe(true);
    const files = readdirSync(CONTENT, { recursive: true }).filter((f) =>
      String(f).endsWith(".mdx"),
    );
    expect(files).toHaveLength(67);
  });

  it("compiles every page with the app's plugins, formulas included", async () => {
    let formulas = 0;
    for (const p of topicParams(catalog)) {
      const source = readFileSync(
        join(CONTENT, p.grade, p.chapter, `${p.slug}.mdx`),
        "utf8",
      );
      const code = String(
        await compile(source, {
          remarkPlugins: [remarkMath],
          rehypePlugins: [[rehypeKatex, { strict: "ignore", trust: false }]],
        }),
      );
      const where = `${p.grade}/${p.chapter}/${p.slug}`;
      expect(code, where).not.toContain("katex-error");
      // Only the components mdx-components.tsx provides.
      const used = [...code.matchAll(/\{(\w+(?:, \w+)*)\} = _components/g)]
        .flatMap((m) => (m[1] ?? "").split(", "))
        .filter(Boolean);
      for (const name of used)
        expect(["Callout", "Drawing", "Formula", "Table"], where).toContain(
          name,
        );
      // No leftover MathJax `\(` or raw HTML from v1 (`\[` is an escaped
      // bracket now: MathJax's display delimiters became `$$`).
      expect(source, where).not.toMatch(/\\\(|<div|<span|style=/);
      formulas += (code.match(/className: "katex"/g) ?? []).length;
    }
    expect(formulas).toBeGreaterThan(100);
  }, 60_000);
});

const tiny: MaterialCatalog = [
  {
    grade: 11,
    chapters: [
      {
        slug: "dao-dong",
        title: "Dao động",
        description: "",
        links: [],
        topics: ["a", "b", "c"].map((slug) => ({
          slug,
          title: slug === "b" ? "Con lắc đơn" : `Bài ${slug}`,
          description: "",
          subtopics: slug === "c" ? ["Định luật Ohm"] : [],
        })),
      },
    ],
  },
];

describe("findTopic", () => {
  it("returns the topic with its neighbours in the chapter", () => {
    const hit = findTopic(tiny, {
      grade: "11",
      chapter: "dao-dong",
      slug: "b",
    });
    expect(hit?.topic.title).toBe("Con lắc đơn");
    expect(hit?.href).toBe("/ly-thuyet/11/dao-dong/b");
    expect(hit?.previous?.topic.slug).toBe("a");
    expect(hit?.next?.topic.slug).toBe("c");
    const first = findTopic(tiny, {
      grade: "11",
      chapter: "dao-dong",
      slug: "a",
    });
    expect(first?.previous).toBeNull();
  });

  it("is null for an unknown grade, chapter or slug", () => {
    for (const p of [
      { grade: "12", chapter: "dao-dong", slug: "a" },
      { grade: "11", chapter: "song", slug: "a" },
      { grade: "11", chapter: "dao-dong", slug: "z" },
    ])
      expect(findTopic(tiny, p)).toBeNull();
  });
});

describe("searchTopics", () => {
  it("ignores accents and case and needs every word", () => {
    expect(foldVietnamese("  Định  LUẬT Ohm ")).toBe("dinh luat ohm");
    expect(searchTopics(tiny, "con lac don").map((r) => r.topic.slug)).toEqual([
      "b",
    ]);
    expect(searchTopics(tiny, "ĐỊNH LUẬT")).toHaveLength(1); // a subtopic
    expect(searchTopics(tiny, "lop 11")).toHaveLength(3);
    expect(searchTopics(tiny, "con lac lo xo")).toEqual([]);
    expect(searchTopics(tiny, "   ")).toEqual([]);
  });

  it("puts titles with the whole query first", () => {
    const hits = searchTopics(catalog, "con lac don");
    expect(hits[0]?.topic.title).toBe("Con lắc đơn");
    expect(searchTopics(catalog, "dang nhiet")[0]?.href).toBe(
      "/ly-thuyet/12/khi-li-tuong/dinh-luat-boyle-charles",
    );
  });
});

describe("materialRedirects", () => {
  const redirects = materialRedirects(catalog);
  const hrefs = new Set(allTopics(catalog).map((r) => r.href));

  it("keeps every v1 page, also the ones merged into another", () => {
    const v1 = redirects.filter((r) => r.source.startsWith("/materials/"));
    expect(new Set(v1.map((r) => r.source)).size).toBe(56);
    expect(redirects).toContainEqual({
      source: "/materials/grade10/motion_kinematics/chuyen_dong_thang_deu",
      destination: "/ly-thuyet/10/chuyen-dong/chuyen-dong-thang-deu",
    });
    expect(redirects).toContainEqual({
      source: "/materials/grade12/song-co-song-am/song_am",
      destination: "/ly-thuyet/11/song/bai-4-song-am",
    });
  });

  it("sends moved pages to a real one in a single step", () => {
    expect(redirects).toContainEqual({
      source: "/ly-thuyet/12/dao-dong-co/bai-3-con-lac-don",
      destination: "/ly-thuyet/11/dao-dong/bai-3-con-lac-don",
    });
    const sources = redirects.map((r) => r.source);
    expect(new Set(sources).size).toBe(sources.length);
    for (const r of redirects) {
      expect(hrefs.has(r.destination), r.destination).toBe(true);
      expect(hrefs.has(r.source), r.source).toBe(false);
    }
  });

  it("has no link between pages that needs a redirect", () => {
    for (const p of topicParams(catalog)) {
      const source = readFileSync(
        join(CONTENT, p.grade, p.chapter, `${p.slug}.mdx`),
        "utf8",
      );
      for (const [, href = ""] of source.matchAll(/\]\((\/[^)]+)\)/g))
        expect(hrefs.has(href), `${p.slug} → ${href}`).toBe(true);
    }
  });
});
