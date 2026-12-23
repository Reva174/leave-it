import { afterEach, describe, expect, it, vi } from 'vitest';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

describe('API protections', () => {
  afterEach(() => vi.restoreAllMocks());

  it('rejects invalid registration input before querying the database', async () => {
    const lookup = vi.spyOn(prisma.user, 'findUnique');
    const response = await request(createApp()).post('/api/auth/register').send({ name: 'A', email: 'nope', password: 'short' });
    expect(response.status).toBe(400);
    expect(lookup).not.toHaveBeenCalled();
  });

  it('requires authentication for leave generation', async () => {
    const response = await request(createApp()).post('/api/leave/generate').send({ originalReason: 'A real reason', leaveType: 'Personal leave' });
    expect(response.status).toBe(401);
  });

  it('scopes leave history queries to the authenticated user', async () => {
    process.env.JWT_SECRET = 'test-secret-with-enough-entropy-for-this-suite';
    vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 'user-a', email: 'a@example.test', name: 'A' } as never);
    const list = vi.spyOn(prisma.leaveRequest, 'findMany').mockResolvedValue([] as never);
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: 'user-a' });
    const response = await request(createApp()).get('/api/leave').set('Cookie', `leaveit_session=${token}`);
    expect(response.status).toBe(200);
    expect(response.body.leaveRequests).toEqual([]);
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: 'user-a' } }));
  });

  it('rejects invalid feedback values before querying request ownership', async () => {
    process.env.JWT_SECRET = 'test-secret-with-enough-entropy-for-this-suite';
    vi.spyOn(prisma.user, 'findUnique').mockResolvedValue({ id: 'user-a', email: 'a@example.test', name: 'A' } as never);
    const lookup = vi.spyOn(prisma.leaveRequest, 'findFirst');
    const token = jwt.sign({}, process.env.JWT_SECRET, { subject: 'user-a' });
    const response = await request(createApp()).post('/api/feedback').set('Cookie', `leaveit_session=${token}`).send({ leaveRequestId: 'req-a', outcome: 'Sounds promising', hrReaction: 'No questions asked', funRating: 5 });
    expect(response.status).toBe(400);
    expect(lookup).not.toHaveBeenCalled();
  });
});
