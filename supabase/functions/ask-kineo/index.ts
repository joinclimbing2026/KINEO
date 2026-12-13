// Supabase Edge Function: ask-kineo
// Deploy:  supabase functions deploy ask-kineo
// Secrets: supabase secrets set ANTHROPIC_API_KEY=sk-ant-... ANTHROPIC_MODEL=<current Claude model id from docs.claude.com>
// The Claude API key never ships in the app.
import { createClient } from 'npm:@supabase/supabase-js@2';

const MODEL = Deno.env.get('ANTHROPIC_MODEL'); // required — pick a current model id from https://docs.claude.com/en/docs/about-claude/models

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') ?? '';
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await sb.auth.getUser(auth.replace('Bearer ', ''));
    if (!user) return json({ error: 'unauthorized' }, 401);
    if (!MODEL) return json({ error: 'missing ANTHROPIC_MODEL secret' }, 500);

    // Pro gate (mirrored from RevenueCat webhook)
    const { data: sub } = await sb.from('subscriptions').select('is_active, expires_at').eq('user_id', user.id).maybeSingle();
    const pro = !!sub?.is_active && (!sub.expires_at || new Date(sub.expires_at) > new Date());
    if (!pro) return json({ error: 'pro_required' }, 402);

    const { lang = 'th', question, history = [] } = await req.json();
    if (!question || String(question).length > 1000) return json({ error: 'bad_request' }, 400);

    // Context: last 60 routes + health flag (no free-text health note is sent unless consented)
    const [{ data: routes }, { data: health }] = await Promise.all([
      sb.from('routes').select('grade, hold_color, styles, status, attempts, created_at, gyms(name, grading)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(60),
      sb.from('health_info').select('status, note, consent_at').eq('user_id', user.id).maybeSingle(),
    ]);
    const healthLine = health?.status === 'yes' && health.consent_at ? `The user reported a health issue to be careful with${health.note ? `: "${health.note}"` : ''}. Always add a safety reminder and suggest seeing a doctor or physio before increasing load.` : '';

    const system = [
      'You are Kineo, a friendly indoor climbing coach inside the Kineo app.',
      `Reply in ${lang === 'th' ? 'Thai' : 'English'}, short and practical (max ~120 words), with concrete drills.`,
      'Base advice on the user\'s logged routes below. Never give medical diagnoses. Encourage checking safety with gym staff.',
      healthLine,
      `Recent routes (JSON): ${JSON.stringify(routes ?? []).slice(0, 12000)}`,
    ].join('\n');

    const messages = [
      ...history.slice(-8).map((m: { from: string; t: string }) => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.t })),
      { role: 'user', content: question },
    ].filter((m, i, a) => !(i === 0 && m.role === 'assistant') && !(i < a.length - 1 && m.role === 'user' && a[i + 1].role === 'user'));

    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: MODEL, max_tokens: 600, system, messages }),
    });
    if (!r.ok) return json({ error: 'llm_error', detail: await r.text() }, 502);
    const out = await r.json();
    const answer = out.content?.map((b: { type: string; text?: string }) => (b.type === 'text' ? b.text : '')).join('') ?? '';

    await sb.from('ai_messages').insert([{ user_id: user.id, role: 'user', content: question }, { user_id: user.id, role: 'assistant', content: answer }]);
    return json({ answer });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e) }, 500);
  }
});

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
