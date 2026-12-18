import { handleCreateSellerPayout } from '../../../../api/_lib/bachsServer';
import { type CfContext, jsonResponse, methodNotAllowed, readJsonBody, toServerEnv } from '../../../_lib/cfAdapter';

export async function onRequest(context: CfContext): Promise<Response> {
  if (context.request.method !== 'POST') {
    return methodNotAllowed();
  }
  try {
    const body = await readJsonBody(context.request);
    const result = await handleCreateSellerPayout(body, toServerEnv(context.env));
    return jsonResponse(result);
  } catch (err) {
    return jsonResponse({
      status: 400,
      body: { error: 'BAD_REQUEST', message: err instanceof Error ? err.message : 'Invalid JSON' }
    });
  }
}
