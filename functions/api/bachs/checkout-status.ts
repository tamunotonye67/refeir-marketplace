import { handleGetCheckoutStatus } from '../../../api/_lib/bachsServer';
import { type CfContext, jsonResponse, methodNotAllowed, toServerEnv } from '../../_lib/cfAdapter';

export async function onRequest(context: CfContext): Promise<Response> {
  if (context.request.method !== 'GET') {
    return methodNotAllowed();
  }
  const url = new URL(context.request.url);
  const result = await handleGetCheckoutStatus(
    {
      checkout_id: url.searchParams.get('checkout_id') || undefined,
      project_id: url.searchParams.get('project_id') || undefined
    },
    toServerEnv(context.env)
  );
  return jsonResponse(result);
}
