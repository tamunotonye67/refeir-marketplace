/**
 * Role-scoped URL layer.
 *
 * The app's internal router (App.tsx) keeps using its original route keys so
 * nothing that depends on them (nav highlighting, guards, deep links) breaks.
 * This module translates between those internal keys and the clean, role-scoped
 * URLs shown in the browser:
 *
 *   /client/*   client workspace   (e.g. /client/dashboard, /client/post-job)
 *   /talent/*   talent workspace   (e.g. /talent/dashboard, /talent/jobs)
 *   /scout/*    scout workspace    (e.g. /scout/dashboard, /scout/links)
 *   /account/*  shared account     (e.g. /account/settings, /account/health)
 *
 * Public talent profiles stay at /talent/:id. The role pages above are matched
 * before the profile rule, so ids never collide with them.
 *
 * Legacy URLs (/dashboards, /post-job, /settings ...) keep working: they are
 * resolved to the same page and the address bar is rewritten to the new path.
 */

export type RoleKey = 'client' | 'talent' | 'scout' | 'agency';

const roleKey = (role?: string | null): RoleKey | null => {
  switch ((role || '').toUpperCase()) {
    case 'CLIENT':
      return 'client';
    case 'TALENT':
      return 'talent';
    case 'SCOUT':
      return 'scout';
    case 'AGENCY':
      return 'agency';
    default:
      return null;
  }
};

/** internal route -> pretty route (role independent) */
const STATIC_PRETTY: Record<string, string> = {
  // client workspace
  '/post-job': '/client/post-job',
  '/hiring': '/client/hiring',
  '/timesheets': '/client/timesheets',
  '/work-diaries': '/client/work-diaries',
  '/talents': '/client/talents',
  '/client-referrals': '/client/partners',
  // talent workspace
  '/connect': '/talent/connect',
  '/proposals': '/talent/proposals',
  '/my-services': '/talent/services',
  '/feed-analytics': '/talent/analytics',
  '/stats': '/talent/stats',
  // scout workspace
  '/scout-links': '/scout/links',
  '/qr': '/scout/links',
  '/telemetry': '/scout/telemetry',
  '/conversions': '/scout/conversions',
  '/conversion-rates': '/scout/conversions',
  '/introductions': '/scout/introductions',
  // shared account area
  '/settings': '/account/settings',
  '/account-settings': '/account/settings',
  '/account-health': '/account/health',
  '/verification': '/account/verification',
  '/wallet': '/account/wallet',
  '/profile': '/account/profile',
  '/register': '/signup',
};

/** pretty route -> internal route (everything above, plus role specific pages) */
const PRETTY_TO_INTERNAL: Record<string, string> = {
  '/client/post-job': '/post-job',
  '/client/hiring': '/hiring',
  '/client/timesheets': '/timesheets',
  '/client/work-diaries': '/work-diaries',
  '/client/talents': '/talents',
  '/client/partners': '/client-referrals',
  '/client/dashboard': '/dashboards',
  '/client/orders': '/orders',

  '/talent/connect': '/connect',
  '/talent/dashboard': '/dashboard',
  '/talent/job-feeds': '/jobs',
  '/talent/jobs': '/jobs',
  '/talent/proposals': '/proposals',
  '/talent/services': '/my-services',
  '/talent/analytics': '/feed-analytics',
  '/talent/stats': '/stats',
  '/talent/orders': '/orders',
  '/talent/refrica': '/refrica',
  '/talent/top-100': '/top-100',

  '/agency/dashboard': '/dashboard',
  '/agency/jobs': '/jobs',
  '/agency/refrica': '/refrica',
  '/agency/top-100': '/top-100',

  '/scout/dashboard': '/dashboard',
  '/scout/jobs': '/jobs',
  '/scout/links': '/scout-links',
  '/scout/telemetry': '/telemetry',
  '/scout/conversions': '/conversions',
  '/scout/introductions': '/introductions',
  '/scout/refrica': '/refrica',
  '/scout/top-100': '/top-100',

  '/client/refrica': '/refrica',

  '/account/settings': '/settings',
  '/account/health': '/account-health',
  '/account/verification': '/verification',
  '/account/wallet': '/wallet',
};

const splitPath = (path: string): [string, string] => {
  const i = path.search(/[?#]/);
  return i === -1 ? [path, ''] : [path.slice(0, i), path.slice(i)];
};

const trimSlash = (p: string) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);

/** Resolve any URL (pretty or legacy) to the internal route key. */
export const toInternalPath = (path: string): string => {
  const [raw, rest] = splitPath(path || '/');
  const base = trimSlash(raw);
  const mapped = PRETTY_TO_INTERNAL[base];
  return `${mapped || base}${rest}`;
};

/** Build the clean, role-scoped URL for an internal route. */
export const toPrettyPath = (internalPath: string, activeRole?: string | null): string => {
  const [raw, rest] = splitPath(internalPath || '/');
  const base = trimSlash(raw);
  const rk = roleKey(activeRole);

  let pretty: string | undefined;

  if (rk) {
    switch (base) {
      case '/':
        pretty =
          rk === 'client'
            ? '/client/dashboard'
            : rk === 'talent'
              ? '/talent/connect'
              : `/${rk}/jobs`;
        break;
      case '/dashboards':
      case '/jobs':
      case '/job-board':
        pretty =
          rk === 'client'
            ? '/client/dashboard'
            : rk === 'talent'
              ? '/talent/job-feeds'
              : `/${rk}/jobs`;
        break;
      case '/dashboard':
      case '/dashboard/client':
      case '/dashboard/talent':
      case '/dashboard/scout':
        pretty = rk === 'client' ? '/client/dashboard' : `/${rk}/dashboard`;
        break;
      case '/orders':
        pretty = rk === 'client' || rk === 'talent' ? `/${rk}/orders` : undefined;
        break;
      case '/refrica':
        pretty = `/${rk}/refrica`;
        break;
      case '/top-100':
        pretty =
          rk === 'talent' || rk === 'agency' || rk === 'scout'
            ? `/${rk}/top-100`
            : undefined;
        break;
      default:
        break;
    }
  }

  if (!pretty) pretty = STATIC_PRETTY[base];
  return `${pretty || base}${rest}`;
};
