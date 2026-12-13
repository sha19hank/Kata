import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { env } from '../../src/config/env';
import { authenticate, requireRole } from '../../src/middleware/auth';
import { errorHandler } from '../../src/middleware/errorHandler';

function buildTestRouter() {
  const app = express();
  app.get('/protected', authenticate, (req, res) => {
    res.json({ success: true, data: { user: req.user } });
  });
  app.get('/admin-only', authenticate, requireRole('ADMIN'), (_req, res) => {
    res.json({ success: true, data: { ok: true } });
  });
  app.use(errorHandler);
  return app;
}

describe('Auth & Role Middleware', () => {
  const app = buildTestRouter();

  it('rejects requests without Authorization header with 401', async () => {
    const res = await request(app).get('/protected');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects requests with invalid JWT with 401', async () => {
    const res = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects USER role on ADMIN-only route with 403', async () => {
    const token = jwt.sign(
      { id: 'u1', email: 'user@example.com', name: 'User', role: 'USER' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );

    const res = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('allows ADMIN role on ADMIN-only route', async () => {
    const token = jwt.sign(
      { id: 'a1', email: 'admin@example.com', name: 'Admin', role: 'ADMIN' },
      env.jwtSecret,
      { expiresIn: '1h' },
    );

    const res = await request(app)
      .get('/admin-only')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.ok).toBe(true);
  });
});
