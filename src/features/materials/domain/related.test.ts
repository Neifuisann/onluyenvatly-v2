import { describe, expect, it } from "vitest";
import { catalog } from "@/content/ly-thuyet/catalog";
import { relatedTopics } from "./related";

const slugs = (
  title: string,
  grade: number | null = 12,
  chapter: string | null = null,
) => relatedTopics(catalog, { title, chapter, grade }).map((r) => r.topic.slug);

describe("relatedTopics", () => {
  it("finds the page behind the teacher's own lesson names", () => {
    expect(slugs("1.2 SỰ CHUYỂN THỂ")[0]).toBe("cau-truc-chat-su-chuyen-the");
    expect(slugs("1.3 THANG NHIỆT ĐỘ, NHIỆT KẾ")[0]).toBe(
      "nhiet-do-thang-nhiet-do",
    );
    expect(slugs("2.2 CÁC ĐẲNG QUÁ TRÌNH, PHƯƠNG TRÌNH TTKLT")[0]).toBe(
      "dinh-luat-boyle-charles",
    );
    expect(slugs("2.3 ÁP SUẤT, ĐỘNG NĂNG PHÂN TỬ")[0]).toBe(
      "ap-suat-dong-nang-phan-tu",
    );
    expect(slugs("Con lắc lò xo - buổi 2", 11)[0]).toBe("bai-2-con-lac-lo-xo");
  });

  it("suggests nothing for a mixed test", () => {
    for (const title of [
      "KT CK1 K12 25-26",
      "2425 SỞ BẠC LIÊU",
      "K12 ÔN TẬP LÝ THUYẾT CUỐI HK2 2024-2025",
      "",
    ])
      expect(slugs(title), title).toEqual([]);
  });

  it("falls back to the chapter, and to another grade", () => {
    expect(slugs("Bài 3", 12, "Khí lí tưởng").length).toBeGreaterThan(0);
    expect(slugs("Con lắc đơn", 12)[0]).toBe("bai-3-con-lac-don");
    expect(slugs("Con lắc đơn", null)[0]).toBe("bai-3-con-lac-don");
    // The old programme had oscillations in grade 12.
    expect(slugs("Dao động điều hòa", 12)[0]).toBe("bai-1-dao-dong-dieu-hoa");
    expect(slugs("Đề số 4", 12, "Dao động cơ")).toEqual([
      "bai-1-dao-dong-dieu-hoa",
      "bai-2-con-lac-lo-xo",
    ]);
    expect(slugs("Đề số 4", 12, "Đề thi thử")).toEqual([]);
  });

  it("never returns more than asked", () => {
    const all = relatedTopics(
      catalog,
      { title: "Con lắc lò xo, con lắc đơn", chapter: null, grade: 11 },
      1,
    );
    expect(all).toHaveLength(1);
  });
});
