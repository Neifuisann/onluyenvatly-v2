/**
 * Words shared by every confirm dialog and action status line, so a "Hủy"
 * reads the same on every screen. Its own file: client components import it
 * without pulling all of `messages.ts`.
 */
export const actionCopy = {
  cancel: "Hủy",
  close: "Đóng",
  confirm: "Xác nhận",
  working: "Đang xử lý…",
} as const;
