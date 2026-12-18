import type { HandlerResult, ServerEnv } from '../../api/_lib/bachsServer';

export interface CfEnv {
  BACHS_API_KEY?: string;
  BACHS_WEBHOOK_SECRET?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

export interface CfContext {
  request: Request;
  env: CfEnv;
}

export function toServerEnv(env: CfEnv): ServerEnv {
  return {
    BACHS_API_KEY: env.BACHS_API_KEY,
    BACHS_WEBHOOK_SECRET: env.BACHS_WEBHOOK_SECRET,
    SUPABASE_URL: env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: env.SUPABASE_SERVICE_ROLE_KEY
  };
}

export function jsonResponse(result: HandlerResult): Response {
  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export function methodNotAllowed(): Response {
  return new Response(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json' }
  });
}

export async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  const raw = await request.text();
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}
