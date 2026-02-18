import { z } from 'zod';
import { NextResponse } from 'next/server';

const BASE_API_URL = process.env.NEXT_PUBLIC_HEYGEN_BASE_API_URL;
const CREDIT_LB = 250;

// Primary config
const PRIMARY_CONFIG = {
  apiKey: process.env.HEYGEN_API_KEY,
  avatarId: process.env.NEXT_PUBLIC_CUSTOM_AVATAR_ID,
  knowledgeBaseId: process.env.NEXT_PUBLIC_KNOWLEDGE_BASE_ID,
};

// Fallback config
const FALLBACK_CONFIG = {
  apiKey: process.env.HEYGEN_FALLBACK_API_KEY,
  avatarId: process.env.NEXT_PUBLIC_FALLBACK_CUSTOM_AVATAR_ID,
  knowledgeBaseId: process.env.NEXT_PUBLIC_FALLBACK_KNOWLEDGE_BASE_ID,
};

// Zod schema for token response
const TokenSchema = z.object({
  data: z.object({
    token: z.string(),
  }),
});

// Zod schema for quota response
const QuotaSchema = z.object({
  error: z.any().nullable(),
  data: z.object({
    remaining_quota: z.number(),
    details: z.record(z.any()),
  }),
});

async function getToken(
  apiKey: string,
): Promise<{ success: boolean; token?: string; error?: string }> {
  try {
    const res = await fetch(`${BASE_API_URL}/v1/streaming.create_token`, {
      method: 'POST',
      headers: { 'x-api-key': apiKey },
      body: JSON.stringify({}),
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        success: false,
        error: `Token request failed with status ${res.status}: ${text}`,
      };
    }

    const json = await res.json();
    const parsed = TokenSchema.parse(json);

    return { success: true, token: parsed.data.token };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      error: `Error getting HEYGEN token from create_token: ${errorMessage}`,
    };
  }
}

async function getRemainingQuota(
  apiKey: string,
): Promise<{ success: boolean; remaining?: number; error?: string }> {
  try {
    const res = await fetch(`${BASE_API_URL}/v2/user/remaining_quota`, {
      method: 'GET',
      headers: { 'x-api-key': apiKey },
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        success: false,
        error: `Quota request failed with status ${res.status}: ${text}`,
      };
    }

    const json = await res.json();
    const parsed = QuotaSchema.parse(json);

    return { success: true, remaining: parsed.data.remaining_quota };
  } catch (err: unknown) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      error: `Error getting HEYGEN remaining quota from API key: ${errorMessage}`,
    };
  }
}

interface ApiKeySuccessData {
  token: string;
  avatarId: string | undefined;
  knowledgeBaseId: string | undefined;
}

interface ApiKeyResult {
  success: boolean;
  data?: ApiKeySuccessData;
  error?: string;
}

async function tryApiKey(config: typeof PRIMARY_CONFIG): Promise<ApiKeyResult> {
  if (!config.apiKey) return { success: false, error: 'API key missing' };

  const quotaResult = await getRemainingQuota(config.apiKey);
  if (!quotaResult.success) return { success: false, error: quotaResult.error };
  if ((quotaResult.remaining ?? 0) < CREDIT_LB)
    return {
      success: false,
      error: `Insufficient HeyGen credits`,
    };

  const tokenResult = await getToken(config.apiKey);
  if (!tokenResult.success || !tokenResult.token) {
    return { success: false, error: tokenResult.error || 'No token returned' };
  }

  return {
    success: true,
    data: {
      token: tokenResult.token,
      avatarId: config.avatarId,
      knowledgeBaseId: config.knowledgeBaseId,
    },
  };
}

export async function POST() {
  // Try primary key
  const primary = await tryApiKey(PRIMARY_CONFIG);
  if (primary.success)
    return NextResponse.json({ ...primary.data, source: 'primary' });

  console.warn('Primary key failed:', primary.error);

  // Try fallback key
  const fallback = await tryApiKey(FALLBACK_CONFIG);
  if (fallback.success)
    return NextResponse.json({ ...fallback.data, source: 'fallback' });

  console.error('Fallback key failed:', fallback.error);

  // Both failed
  return NextResponse.json(
    {
      error: 'Both primary and fallback keys failed',
      details: {
        primary: primary.error,
        fallback: fallback.error,
      },
      data: null,
    },
    { status: 400 },
  );
}
