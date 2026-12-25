/** Which experiment opens on which theory page: `grade/topic slug`. */
export type LabId =
  | "fall"
  | "projectile"
  | "collision"
  | "circular"
  | "spring"
  | "pendulum"
  | "ripple"
  | "young"
  | "string"
  | "field"
  | "circuit"
  | "phase"
  | "gas"
  | "induction"
  | "decay";

const TOPICS: Record<string, LabId> = {
  "10/roi-tu-do": "fall",
  "10/chuyen-dong-nem": "projectile",
  "10/bao-toan-dong-luong": "collision",
  "10/va-cham": "collision",
  "10/chuyen-dong-tron-deu": "circular",
  "11/bai-1-dao-dong-dieu-hoa": "spring",
  "11/bai-2-con-lac-lo-xo": "spring",
  "11/bai-3-con-lac-don": "pendulum",
  "11/bai-2-giao-thoa-song": "ripple",
  "11/giao-thoa-anh-sang": "young",
  "11/bai-3-song-dung": "string",
  "11/bai-1-dien-tich-dinh-luat-coulomb": "field",
  "11/bai-2-dien-truong-cuong-do-dien-truong": "field",
  "11/bai-3-dien-the-hieu-dien-the": "field",
  "11/bai-2-dien-tro-dinh-luat-ohm": "circuit",
  "11/bai-3-nguon-dien": "circuit",
  "12/cau-truc-chat-su-chuyen-the": "phase",
  "12/nhiet-nong-chay-nhiet-hoa-hoi": "phase",
  "12/dinh-luat-boyle-charles": "gas",
  "12/phuong-trinh-trang-thai": "gas",
  "12/ap-suat-dong-nang-phan-tu": "gas",
  "12/tu-thong-cam-ung-dien-tu": "induction",
  "12/bai-3-phong-xa": "decay",
};

export const labTopics = Object.keys(TOPICS);

export const labFor = (grade: number, slug: string): LabId | undefined =>
  TOPICS[`${grade}/${slug}`];

/** Every experiment, in the order of the programme: grade 10 to 12. */
export const LAB_IDS: readonly LabId[] = [...new Set(Object.values(TOPICS))];

export const isLabId = (id: string): id is LabId =>
  (LAB_IDS as readonly string[]).includes(id);

export const labHref = (id: LabId) => `/thi-nghiem/${id}`;

/** The grade whose theory first uses it. */
export const labGrade = (id: LabId): number =>
  Number(labTopics.find((k) => TOPICS[k] === id)?.split("/")[0]);

/** `n` experiments for a student: their grade's first, then the others. */
export function labsForGrade(grade: number | null, n: number): LabId[] {
  const own = (id: LabId) => (labGrade(id) === grade ? 0 : 1);
  // The newest programme's first when the grade is unknown.
  const order = grade === null ? [...LAB_IDS].reverse() : [...LAB_IDS];
  return order.sort((a, b) => own(a) - own(b)).slice(0, n);
}
