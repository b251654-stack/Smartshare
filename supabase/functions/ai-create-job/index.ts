import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type AiKind = 'text' | 'image' | 'image_edit' | 'video' | 'voice' | 'speech' | 'translation' | '3d';

const creditCosts: Record<AiKind, number> = {
  text: 1,
  translation: 1,
  speech: 1,
  image: 3,
  image_edit: 3,
  voice: 2,
  video: 10,
  '3d': 8,
};

const blockedTerms = [
  /\b(csam|sexual minor|minor sexual)\b/i,
  /\b(make|create|synthesize).*(weapon|bomb)\b/i,
];

Deno.serve(async request => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  if (!supabaseUrl || !serviceRoleKey || !anonKey) {
    return new Response(JSON.stringify({ error: 'Supabase AI backend is not configured' }), {
      status: 503,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const authHeader = request.headers.get('Authorization');
  if (!authHeader) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const admin = createClient(supabaseUrl, serviceRoleKey);
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: authError } = await userClient.auth.getUser();
  if (authError || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  let body: { feature?: string; kind?: AiKind; prompt?: string; input?: Record<string, unknown> };
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const kind = body.kind;
  const prompt = body.prompt?.trim();
  const feature = body.feature?.trim();
  if (!kind || !(kind in creditCosts) || !prompt || !feature) {
    return new Response(JSON.stringify({ error: 'feature, kind, and prompt are required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  if (prompt.length > 10000) {
    return new Response(JSON.stringify({ error: 'Prompt is too long' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (blockedTerms.some(pattern => pattern.test(prompt))) {
    const { error: moderationError } = await admin.from('ai_moderation_events').insert({
      user_id: user.id,
      reason: 'blocked_prompt',
      prompt_snippet: prompt.slice(0, 500),
    });
    if (moderationError) console.error('Could not write AI moderation event.', moderationError);
    return new Response(JSON.stringify({ error: 'This prompt could not be processed under content safety rules' }), {
      status: 422,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const since = new Date(Date.now() - 60_000).toISOString();
  const { count, error: rateLimitError } = await admin
    .from('ai_jobs')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', since);
  if (rateLimitError) throw rateLimitError;
  if ((count ?? 0) >= 10) {
    return new Response(JSON.stringify({ error: 'AI rate limit reached. Please wait one minute.' }), {
      status: 429,
      headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '60' },
    });
  }

  const creditsUsed = creditCosts[kind];
  const providerType = kind === 'image_edit' ? 'IMAGE' : kind.toUpperCase();
  const configured = kind === 'text' || kind === 'translation'
    ? Boolean(Deno.env.get('AI_TEXT_API_KEY'))
    : kind === 'image' || kind === 'image_edit'
      ? Boolean(Deno.env.get('AI_IMAGE_API_KEY'))
      : Boolean(Deno.env.get(`AI_${providerType}_API_URL`) && Deno.env.get(`AI_${providerType}_API_KEY`));
  if (!configured) {
    return new Response(JSON.stringify({
      error: `The ${kind} AI provider is not configured on the server.`,
      setupRequired: `Configure AI_${providerType}_API_KEY${kind === 'text' || kind === 'translation' ? '' : ` and AI_${providerType}_API_URL`} in Supabase Edge Function secrets.`,
    }), {
      status: 503,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: reserved, error: reserveError } = await admin.rpc('reserve_ai_credits', {
    target_user_id: user.id,
    credit_cost: creditsUsed,
  });
  if (reserveError) throw reserveError;
  if (!reserved) {
    return new Response(JSON.stringify({ error: 'Not enough AI credits' }), {
      status: 402,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const { data: job, error: jobError } = await admin.from('ai_jobs').insert({
    user_id: user.id,
    feature,
    kind,
    status: 'processing',
    prompt,
    input: body.input ?? {},
    credits_used: creditsUsed,
  }).select('id').single();
  if (jobError || !job) {
    const { error: refundError } = await admin.rpc('refund_ai_credits', {
      target_user_id: user.id,
      credit_amount: creditsUsed,
    });
    if (refundError) console.error('Could not refund AI credits after a job could not be created.', refundError);
    throw jobError ?? new Error('Could not create AI job');
  }

  try {
    let output: unknown;
    let provider = 'unconfigured';

    if (kind === 'text' || kind === 'translation') {
      const apiUrl = Deno.env.get('AI_TEXT_API_URL') ?? 'https://api.openai.com/v1/chat/completions';
      const apiKey = Deno.env.get('AI_TEXT_API_KEY');
      if (!apiKey) throw new Error('AI_TEXT_API_KEY is not configured');
      const model = Deno.env.get('AI_TEXT_MODEL') ?? 'gpt-4o-mini';
      provider = 'text';
      const isAgent = body.input?.agent === true;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          ...(isAgent ? { response_format: { type: 'json_object' } } : {}),
          messages: [
            { role: 'system', content: isAgent
              ? 'You are PIXORA Creative Agent. Return ONLY valid JSON with this shape: {"title":"short heading","subtitle":"supporting copy","background":"#hex","accent":"#hex","elements":[{"type":"text","text":"...","role":"heading"},{"type":"text","text":"...","role":"body"},{"type":"shape","shape":"circle","color":"#hex"}]}. Create concise, professional copy and 2-5 editable objects. Never include markdown. Honor the users request and any brand instructions.'
              : 'You are the PIXORA professional creative writing assistant.' },
            { role: 'user', content: prompt },
          ],
        }),
      });
      if (!response.ok) throw new Error(`text_provider_status_${response.status}`);
      const data = await response.json();
      const text = data.choices?.[0]?.message?.content ?? '';
      if (!text) throw new Error('text_provider_empty_response');
      if (isAgent) {
        let design: unknown;
        try {
          design = JSON.parse(text);
        } catch {
          throw new Error('creative_agent_invalid_json');
        }
        output = { text, design };
      } else {
        output = { text };
      }
    } else if (kind === 'image' || kind === 'image_edit') {
      const apiUrl = Deno.env.get('AI_IMAGE_API_URL') ?? 'https://api.openai.com/v1/images/generations';
      const apiKey = Deno.env.get('AI_IMAGE_API_KEY');
      if (!apiKey) throw new Error('AI_IMAGE_API_KEY is not configured');
      const model = Deno.env.get('AI_IMAGE_MODEL') ?? 'gpt-image-1';
      provider = 'image';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt,
          n: 1,
          size: String(body.input?.size ?? '1024x1024'),
        }),
      });
      if (!response.ok) throw new Error(`image_provider_status_${response.status}`);
      const data = await response.json();
      output = { images: data.data?.map((item: { url?: string; b64_json?: string }) => item.url ?? item.b64_json) ?? [] };
    } else {
      const providerUrl = Deno.env.get(`AI_${kind.toUpperCase()}_API_URL`);
      const providerKey = Deno.env.get(`AI_${kind.toUpperCase()}_API_KEY`);
      if (!providerUrl || !providerKey) {
        throw new Error(`${kind}_provider_not_configured`);
      }
      provider = kind;
      const response = await fetch(providerUrl, {
        method: 'POST',
        headers: { Authorization: `Bearer ${providerKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, ...body.input }),
      });
      if (!response.ok) throw new Error(`${kind}_provider_status_${response.status}`);
      output = await response.json();
    }

    const { error: completionError } = await admin.from('ai_jobs').update({
      status: 'completed',
      output,
      completed_at: new Date().toISOString(),
    }).eq('id', job.id);
    if (completionError) throw completionError;
    const { error: usageError } = await admin.from('ai_usage').insert({
      user_id: user.id,
      job_id: job.id,
      feature,
      kind,
      credits: creditsUsed,
      provider,
      metadata: body.input ?? {},
    });
    if (usageError) throw usageError;

    return new Response(JSON.stringify({ jobId: job.id, status: 'completed', output }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI generation failed';
    const { error: refundError } = await admin.rpc('refund_ai_credits', {
      target_user_id: user.id,
      credit_amount: creditsUsed,
    });
    if (refundError) console.error('Could not refund AI credits after a failed job.', refundError);
    const { error: updateError } = await admin.from('ai_jobs').update({
      status: 'failed',
      error: 'AI provider request failed',
      completed_at: new Date().toISOString(),
    }).eq('id', job.id);
    if (updateError) console.error('Could not mark AI job as failed.', updateError);
    console.error('AI provider request failed.', message);
    return new Response(JSON.stringify({
      jobId: job.id,
      error: 'AI generation failed. Please try again later.',
    }), {
      status: 502,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
