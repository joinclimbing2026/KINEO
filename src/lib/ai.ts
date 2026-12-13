import { STRINGS } from './i18n';
import { supabase } from './supabase';

/**
 * Ask Kineo. Production calls the Supabase Edge Function `ask-kineo`
 * (supabase/functions/ask-kineo), which holds the Claude API key server-side,
 * checks the `pro` entitlement and adds the user's recent routes as context.
 */
export async function askKineo(lang: 'th' | 'en', question: string, history: { from: 'me' | 'bot'; t: string }[], healthFlag: boolean): Promise<string> {
  if (supabase) {
    const { data, error } = await supabase.functions.invoke('ask-kineo', { body: { lang, question, history } });
    if (!error && data?.answer) return data.answer as string;
    // Never show a made-up answer when the real service fails.
    throw new Error(error?.message ?? 'ask_kineo_failed');
  }
  await new Promise((r) => setTimeout(r, 1100));
  const S = STRINGS[lang];
  const canned: Record<string, string> = lang === 'th' ? {
    [S.aiQ1]: 'Slab กับ Mantle ยังเป็นจุดอ่อน เดือนนี้ Slab ส่ง 1 จาก 4 Mantle ส่ง 1 จาก 3\n\nลองเล่น Slab ง่ายลงหนึ่งเกรด 3 เส้น เน้นวางเท้าเงียบแล้วค่อยถ่ายน้ำหนักขึ้นไป',
    [S.aiQ2]: 'V5 แดง (Overhang · Power) ลองมา 6 รอบแล้ว ใกล้มาก\n\nลองยกเท้าซ้ายให้สูงขึ้นอีกนิด แล้วดันสะโพกเข้าผนังก่อนเอื้อม',
    [S.aiQ3]: 'ลองแบบนี้ 10–15 นาที\n1. หมุนข้อไหล่ ข้อมือ สะโพก 3 นาที\n2. เส้นง่าย V0–V1 สัก 3–4 เส้น เน้นเท้าเงียบ\n3. แขวนบาร์เบาๆ 2–3 ชุด\nแล้วค่อยขึ้นเกรดจริง',
  } : {
    [S.aiQ1]: 'Slab and mantles are still your weak spots this month. Slab: 1 of 4 sent. Mantle: 1 of 3.\n\nTry 3 slabs one grade easier. Place your feet quietly and shift weight onto them before you reach.',
    [S.aiQ2]: 'Red V5 (Overhang · Power) — 6 attempts already, you are close.\n\nLift your left foot a little higher and push your hips into the wall before the reach.',
    [S.aiQ3]: 'Try this for 10–15 minutes:\n1. Circle shoulders, wrists and hips for 3 min\n2. 3–4 easy V0–V1 routes with quiet feet\n3. 2–3 light hangs\nThen move up to your real grades.',
  };
  let a = canned[question] ?? S.aiFallback;
  if (healthFlag && question === S.aiQ3) a += S.aiHealth;
  return a;
}
