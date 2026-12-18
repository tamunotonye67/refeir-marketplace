import { handleBachsWebhook } from '../../../api/_lib/bachsServer';
import { type CfContext, jsonResponse, methodNotAllowed, toServerEnv } from '../../_lib/cfAdapter';

export async function onRequest(context: CfContext): Promise<Response> {
  if (context.request.method !== 'POST') {
    return methodNotAllowed();
  }
  const rawBody = await context.request.text();
  const headers: Record<string, string> = {};
  context.request.headers.forEach((value, key) => {
    headers[key] = value;
  });
  const result = await handleBachsWebhook(rawBody, headers, toServerEnv(context.env));
  return jsonResponse(result);
}
