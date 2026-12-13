/**
 * Client-side content filter for user-generated text (nickname, route note).
 * Light first line of defence (Apple 1.2). Server-side check should be added with Supabase.
 * TODO(PO): review / extend the word lists (TH + EN). Keep entries lowercase.
 */
const BLOCKED = [
  'fuck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'porn', 'rape', 'whore',
  'เหี้ย', 'สัส', 'ควย', 'หี', 'เย็ด', 'แม่ง', 'ไอ้สัตว์', 'อีดอก', 'ข่มขืน',
];
const norm = (s: string) => s.toLowerCase().replace(/[\s._\-*]+/g, '');

export function isClean(text: string): boolean {
  const n = norm(text);
  return !BLOCKED.some((w) => n.includes(w));
}
