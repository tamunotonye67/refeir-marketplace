import { type CfContext, type CfEnv } from './_lib/cfAdapter';
import { onRequest as onCheckoutSessions } from './api/bachs/checkout-sessions';
import { onRequest as onCheckoutStatus } from './api/bachs/checkout-status';
import { onRequest as onWebhook } from './api/bachs/webhook';
import { onRequest as onConnectAccounts } from './api/bachs/connect/accounts';
import { onRequest as onConnectAccountLinks } from './api/bachs/connect/account-links';
import { onRequest as onConnectBalances } from './api/bachs/connect/balances';
import { onRequest as onConnectDestinations } from './api/bachs/connect/destinations';
import { onRequest as onConnectPayouts } from './api/bachs/connect/payouts';

interface WorkerEnv extends CfEnv {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const ctx: CfContext = { request, env };

    switch (url.pathname) {
      case '/api/bachs/checkout-sessions':
        return onCheckoutSessions(ctx);
      case '/api/bachs/checkout-status':
        return onCheckoutStatus(ctx);
      case '/api/bachs/webhook':
        return onWebhook(ctx);
      case '/api/bachs/connect/accounts':
        return onConnectAccounts(ctx);
      case '/api/bachs/connect/account-links':
        return onConnectAccountLinks(ctx);
      case '/api/bachs/connect/balances':
        return onConnectBalances(ctx);
      case '/api/bachs/connect/destinations':
        return onConnectDestinations(ctx);
      case '/api/bachs/connect/payouts':
        return onConnectPayouts(ctx);
      default:
        return env.ASSETS.fetch(request);
    }
  }
};
