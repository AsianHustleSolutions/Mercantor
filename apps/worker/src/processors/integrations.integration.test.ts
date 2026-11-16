import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import { clearMockDeliveries, mockDeliveries } from '@relay/integrations';
import { db } from '@relay/db';
import { processIntegration } from './integrations';

/**
 * D-039: an urgent notification also DMs the recipient in Slack, resolved
 * fresh by email at delivery time (`findUserByEmail`) rather than a stored
 * id - nothing about Slack identity is ever queued. The fixture project has
 * no configured `OrganizationIntegration` row, so this runs through the
 * mock adapter, the same way every other integration test exercises a
 * provider without live credentials; what it proves is real either way -
 * the outbox row reaches `DELIVERED`, and the lookup ran against the actual
 * email on the row, not a stub of the whole delivery path.
 */
describe('Slack DM delivery for urgent notifications', () => {
  afterEach(() => {
    clearMockDeliveries();
  });

  it('resolves the recipient by email and delivers the DM', async () => {
    const email = `dm-${randomUUID().slice(0, 8)}@relay.test`;
    const row = await db.outboxMessage.create({
      data: {
        provider: 'SLACK',
        kind: 'notification_dm',
        payload: {
          email,
          title: 'A launch blocker on Sunrise Coffee',
          body: 'Checkout is down.',
        },
      },
      select: { id: true },
    });

    try {
      await processIntegration({ outboxId: row.id });

      const after = await db.outboxMessage.findUniqueOrThrow({ where: { id: row.id } });
      expect(after.status).toBe('DELIVERED');
      expect(after.lastError).toBeNull();

      const deliveries = mockDeliveries();
      const lookup = deliveries.find((d) => d.kind === 'find_user_by_email');
      const post = deliveries.find((d) => d.kind === 'post_update');

      expect((lookup?.payload as { email: string } | undefined)?.email).toBe(email);
      expect(
        (post?.payload as { destination: { channelId: string } } | undefined)?.destination
          .channelId,
      ).toBe(`mock-U${email.replace(/[^a-z0-9]/gi, '')}`);
    } finally {
      await db.outboxMessage.delete({ where: { id: row.id } });
    }
  });
});

/**
 * Deleting a project skips its pending messages, but one can already be on
 * the queue (or come back through the retry sweep) at that moment. The
 * processor checks again before delivering, so nothing is ever sent about a
 * deleted project.
 */
describe('outbox messages for a deleted project', () => {
  afterEach(() => {
    clearMockDeliveries();
  });

  it('are skipped, not delivered', async () => {
    const suffix = randomUUID().slice(0, 8);
    const organization = await db.organization.create({
      data: { name: `Deleted org ${suffix}`, slug: `deleted-org-${suffix}` },
      select: { id: true },
    });
    const merchant = await db.merchant.create({
      data: { name: `Deleted merchant ${suffix}` },
      select: { id: true },
    });
    const project = await db.project.create({
      data: {
        code: `DEL-${suffix}`,
        organizationId: organization.id,
        merchantId: merchant.id,
        startDate: new Date('2026-01-01T00:00:00Z'),
        deletedAt: new Date('2026-02-01T00:00:00Z'),
      },
      select: { id: true },
    });
    const row = await db.outboxMessage.create({
      data: {
        projectId: project.id,
        provider: 'SLACK',
        kind: 'project_update',
        payload: { title: 'Should never be posted' },
      },
      select: { id: true },
    });

    try {
      await processIntegration({ outboxId: row.id });

      const after = await db.outboxMessage.findUniqueOrThrow({ where: { id: row.id } });
      expect(after.status).toBe('SKIPPED');
      expect(after.lastError).toBe('Project deleted.');
      expect(mockDeliveries()).toHaveLength(0);
    } finally {
      await db.project.delete({ where: { id: project.id } });
      await db.merchant.delete({ where: { id: merchant.id } });
      await db.organization.delete({ where: { id: organization.id } });
    }
  });
});
