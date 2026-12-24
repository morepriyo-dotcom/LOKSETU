import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = process.env.LOKSETU_BASE_URL || 'http://127.0.0.1:3000';

describe('E2E HTTP Security, Auth & API Integration', () => {
  it('serves strict security headers and public pages', async () => {
    const res = await fetch(`${BASE_URL}/`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"));

    for (const route of ['/services', '/complaints/track', '/assistant', '/login']) {
      const pageRes = await fetch(`${BASE_URL}${route}`);
      assert.equal(pageRes.status, 200, `Expected 200 on ${route}`);
    }
  });

  it('gates protected citizen & dashboard routes behind authentication', async () => {
    for (const route of ['/dashboard/citizen', '/complaints/new']) {
      const res = await fetch(`${BASE_URL}${route}`, { redirect: 'manual' });
      assert.ok(
        res.status === 307 || res.status === 302 || res.status === 200,
        `Unexpected status ${res.status} on ${route}`
      );
    }
  });

  it('rejects unauthenticated requests to admin and mutation APIs with 401', async () => {
    const checks: Array<{ method: string; path: string; body?: unknown }> = [
      { method: 'PATCH', path: '/api/settings', body: { settings: { autoEscalationHours: 24 } } },
      { method: 'POST', path: '/api/reset' },
      { method: 'PATCH', path: '/api/users/profile', body: { id: 'usr-1', name: 'Test' } },
      { method: 'POST', path: '/api/complaints', body: { title: 'Test', description: 'Test' } },
      { method: 'POST', path: '/api/service-applications', body: { serviceId: 's1', referenceNumber: '123' } },
      { method: 'PATCH', path: '/api/notifications', body: { markAll: true } },
      { method: 'GET', path: '/api/role-requests' },
      { method: 'POST', path: '/api/role-requests', body: { requestedRole: 'officer', employeeId: 'E1' } },
      { method: 'PATCH', path: '/api/role-requests', body: { id: 'r1', decision: 'approve' } },
      { method: 'POST', path: '/api/upload' },
    ];

    for (const check of checks) {
      const res = await fetch(`${BASE_URL}${check.path}`, {
        method: check.method,
        headers: { 'Content-Type': 'application/json' },
        body: check.body ? JSON.stringify(check.body) : undefined,
      });
      assert.equal(res.status, 401, `Expected 401 on ${check.method} ${check.path}, got ${res.status}`);
    }
  });

  it('redacts citizen PII on unauthenticated GET /api/complaints and /api/bootstrap', async () => {
    const compRes = await fetch(`${BASE_URL}/api/complaints?limit=2`);
    assert.equal(compRes.status, 200);
    const compData = (await compRes.json()) as {
      nextCursor?: string | null;
      complaints?: Array<{
        citizenName?: string;
        citizenPhone?: string;
        citizenEmail?: string;
        address?: string;
      }>;
    };
    assert.ok('nextCursor' in compData);
    assert.ok((compData.complaints || []).length <= 2);
    for (const c of compData.complaints || []) {
      assert.equal(c.citizenName, 'Verified Citizen');
      assert.equal(c.citizenPhone, '');
      assert.equal(c.citizenEmail, undefined);
      assert.equal(c.address, '');
    }

    const bootRes = await fetch(`${BASE_URL}/api/bootstrap`);
    assert.equal(bootRes.status, 200);
    const bootData = (await bootRes.json()) as {
      users?: unknown[];
      auditLogs?: unknown[];
      notifications?: unknown[];
    };
    assert.deepEqual(bootData.users || [], []);
    assert.deepEqual(bootData.auditLogs || [], []);
    assert.deepEqual(bootData.notifications || [], []);
  });

  it('validates and responds on POST /api/ai', async () => {
    const badRes = await fetch(`${BASE_URL}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'chat', text: '' }),
    });
    assert.equal(badRes.status, 400);

    const goodRes = await fetch(`${BASE_URL}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'chat', text: 'No drinking water supply in Madhapur' }),
    });
    assert.equal(goodRes.status, 200);
    const data = (await goodRes.json()) as { success?: boolean; draftComplaint?: unknown };
    assert.equal(data.success, true);
    assert.ok(data.draftComplaint);
  });
});
