/** `text` without accents or capitals, so "cafe" finds "Café". */
export function searchable(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
