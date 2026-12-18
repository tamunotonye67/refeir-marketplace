import { handleCreatePayoutDestination, handleListPayoutDestinations } from '../../../../api/_lib/bachsServer';
import { type CfContext, jsonResponse, methodNotAllowed, readJsonBody, toServerEnv } from '../../../_lib/cfAdapter';

export async function onRequest(context: CfContext): Promise<Response> {
  const env = toServerEnv(context.env);
  if (context.request.method === 'GET') {
    const url = new URL(context.request.url);
    const result = await handleListPayoutDestinations(
      { account_id: url.searchParams.get('account_id') || undefined },
      env
    );
    return jsonResponse(result);
  }
  if (context.request.method === 'POST') {
    try {
      const body = await readJsonBody(context.request);
      const result = await handleCreatePayoutDestination(body, env);
      return jsonResponse(result);
    } catch (err) {
      return jsonResponse({
        status: 400,
        body: { error: 'BAD_REQUEST', message: err instanceof Error ? err.message : 'Invalid JSON' }
      });
    }
  }
  return methodNotAllowed();
}
