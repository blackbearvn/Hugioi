/* Poster trước, tài nguyên chơi trước trên màn nhỏ hoặc kết nối tiết kiệm dữ liệu. */
export function deferEntryMedia(root = globalThis) {
  const connection = root.navigator?.connection;
  return !!(root.matchMedia?.('(max-width: 900px), (pointer: coarse)')?.matches ||
    connection?.saveData || /^(?:slow-2g|2g|3g)$/.test(connection?.effectiveType || ''));
}
