import { describe, expect, it } from 'vitest';
import { withSecurityHeaders } from '@/lib/security-headers';

describe('withSecurityHeaders', () => {
  it('ajoute les protections en gardant le statut et les en-têtes existants', async () => {
    const out = withSecurityHeaders(new Response('ok', { status: 404, headers: { 'content-type': 'text/html' } }), true);
    expect(out.status).toBe(404);
    expect(out.headers.get('content-type')).toBe('text/html');
    expect(out.headers.get('x-frame-options')).toBe('DENY');
    expect(out.headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
    expect(await out.text()).toBe('ok');
  });
});
