/**
 * Error and empty states. Its own file because every page loads the global
 * error boundary, which must not bring all of `messages.ts` (3 KB) with it.
 */
export const stateCopy = {
  errorTitle: "Có lỗi xảy ra",
  errorBody:
    "Trang chưa tải được, có thể do mất kết nối. Bạn thử lại sau giây lát nhé.",
  retry: "Thử lại",
  home: "Về trang chủ",
} as const;
