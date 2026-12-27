import { createHash, timingSafeEqual } from 'node:crypto';

const digest = (value) => createHash('sha256').update(value).digest();
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default async (req) => {
  const expected = (Netlify.env.get('STAFF_SIGNIN_CODE') || '').trim();
  if (!expected) {
    console.error('STAFF_SIGNIN_CODE is not configured.');
    return reply({ ok: false }, 503);
  }

  let code;
  try {
    ({ code } = await req.json());
  } catch {
    return reply({ ok: false }, 400);
  }
  if (typeof code !== 'string' || !code.trim() || code.length > 200) return reply({ ok: false }, 400);

  // Hashing both sides gives timingSafeEqual inputs of equal length.
  const matches = timingSafeEqual(digest(code.trim()), digest(expected));
  return matches ? reply({ ok: true }) : reply({ ok: false }, 401);
};

export const config = {
  path: '/api/staff-sign-in',
  method: 'POST',
  rateLimit: {
    windowLimit: 10,
    windowSize: 60,
    aggregateBy: ['ip', 'domain']
  }
};
