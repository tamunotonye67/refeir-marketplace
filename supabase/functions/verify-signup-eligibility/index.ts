// Supabase Edge Function Template: Server-Side Africa-Only Eligibility Check
// Deploy with: supabase functions deploy verify-signup-eligibility

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const AFRICAN_ISO_CODES = new Set([
  'DZ', 'AO', 'BJ', 'BW', 'BF', 'BI', 'CV', 'CM', 'CF', 'TD', 'KM', 'CG', 'CD',
  'CI', 'DJ', 'EG', 'GQ', 'ER', 'SZ', 'ET', 'GA', 'GM', 'GH', 'GN', 'GW', 'KE',
  'LS', 'LR', 'LY', 'MG', 'MW', 'ML', 'MR', 'MU', 'MA', 'MZ', 'NA', 'NE', 'NG',
  'RW', 'ST', 'SN', 'SC', 'SL', 'SO', 'ZA', 'SS', 'SD', 'TZ', 'TG', 'TN', 'UG',
  'ZM', 'ZW',
]);

const RESTRICTED_ROLES = new Set(['TALENT', 'SCOUT', 'AGENCY']);

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { role } = await req.json();
    const requestedRole = String(role || 'CLIENT').toUpperCase();

    // Clients can register from any part of the world
    if (!RESTRICTED_ROLES.has(requestedRole)) {
      return new Response(
        JSON.stringify({ allowed: true, role: requestedRole }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Prefer trusted edge country headers (Cloudflare / Vercel / Deno)
    let countryCode =
      req.headers.get('cf-ipcountry') ||
      req.headers.get('x-vercel-ip-country') ||
      '';

    if (!countryCode) {
      const clientIp =
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
        req.headers.get('x-real-ip') ||
        '';
      if (clientIp) {
        const geoRes = await fetch(`https://ipapi.co/${encodeURIComponent(clientIp)}/json/`);
        if (geoRes.ok) {
          const geo = await geoRes.json();
          countryCode = String(geo.country_code || '').toUpperCase();
        }
      }
    }

    countryCode = countryCode.toUpperCase();
    const isAfrica = AFRICAN_ISO_CODES.has(countryCode);

    if (!isAfrica) {
      return new Response(
        JSON.stringify({
          allowed: false,
          countryCode: countryCode || 'UNKNOWN',
          error:
            'Registration as a Talent, Scout, or Agency is currently restricted to Africa. Clients can register from anywhere in the world.',
        }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ allowed: true, countryCode, role: requestedRole }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ allowed: false, error: 'Unable to verify signup eligibility.' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
