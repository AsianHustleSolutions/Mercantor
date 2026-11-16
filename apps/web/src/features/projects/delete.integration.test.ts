import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { db } from '@relay/db';
import { createIssueAction } from '@/features/issues/actions';
import { upsertInvoiceAction } from '@/features/invoices/actions';
import { listAuditLog, listInvoices, listIssues, listPeople } from '@/features/workspace/queries';
import { listProjects } from './queries';
import {
  cleanupFixtures,
  createTestProject,
  createTestUser,
  signInAs,
  type TestUser,
} from '../../../test/fixtures';
import { deleteProjectAction, setNextActionAction } from './actions';

/**
 * Soft delete through the real action: only `project:delete` may do it, only
 * with the project code typed, and afterwards the project is gone from every
 * scoped read - lists, invoices, issues, the merchant's portal, people's
 * workload counts - while the audit log still records the deletion.
 */
describe('deleteProjectAction', () => {
  let admin: TestUser;
  let pm: TestUser;
  let merchant: TestUser;
  let projectCode: string;
  let projectId: string;

  beforeAll(async () => {
    admin = await createTestUser('AHN_ADMIN');
    pm = await createTestUser('AHN_PROJECT_MANAGER');
    merchant = await createTestUser('MERCHANT');
    const project = await createTestProject({ as: admin, ahnProjectManagerId: pm.id });
    projectCode = project.code;
    projectId = project.id;
    await db.projectMember.create({ data: { projectId, userId: merchant.id } });

    await signInAs(admin);
    expect(
      (await upsertInvoiceAction({ code: projectCode, milestone: 'Deposit', amount: 500 })).ok,
    ).toBe(true);
    expect(
      (
        await createIssueAction({
          code: projectCode,
          title: 'Checkout button missing',
          description: 'The checkout button does not render on mobile.',
        })
      ).ok,
    ).toBe(true);
    await db.outboxMessage.create({
      data: { projectId, provider: 'SLACK', kind: 'project_update', payload: {} },
    });
    await db.integrationLink.create({
      data: { projectId, provider: 'CLICKUP', externalId: `task-${projectId}` },
    });
  });

  afterAll(async () => {
    await cleanupFixtures();
  });

  it('is refused for a role without project:delete', async () => {
    await signInAs(pm);
    const result = await deleteProjectAction({ code: projectCode, confirmation: projectCode });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe('FORBIDDEN');
  });

  it('is refused unless the project code is typed', async () => {
    await signInAs(admin);
    const result = await deleteProjectAction({ code: projectCode, confirmation: 'delete' });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.code).toBe('VALIDATION_FAILED');
      expect(result.fieldErrors?.confirmation?.length).toBeGreaterThan(0);
    }
    const row = await db.project.findUniqueOrThrow({ where: { id: projectId } });
    expect(row.deletedAt).toBeNull();
  });

  it('deletes, forgiving case and spaces in the typed code', async () => {
    await signInAs(admin);
    const result = await deleteProjectAction({
      code: projectCode,
      confirmation: `  ${projectCode.toLowerCase()} `,
      reason: 'Created by mistake.',
    });
    expect(result.ok).toBe(true);

    const row = await db.project.findUniqueOrThrow({ where: { id: projectId } });
    expect(row.deletedAt).not.toBeNull();
  });

  it('takes the project out of every list and count', async () => {
    const projects = await listProjects(admin, { includeCompleted: true });
    expect(projects.some((project) => project.code === projectCode)).toBe(false);

    const invoices = await listInvoices(admin);
    expect(invoices.some((invoice) => invoice.project.code === projectCode)).toBe(false);

    const issues = await listIssues(admin);
    expect(issues.some((issue) => issue.project.code === projectCode)).toBe(false);

    // The merchant no longer has this project in the portal.
    expect(await listProjects(merchant, { includeCompleted: true })).toHaveLength(0);

    // Nor is it anyone's workload any more.
    const people = await listPeople(admin);
    const pmRow = people.find((person) => person.id === pm.id);
    expect(pmRow?._count.managedProjects).toBe(0);
  });

  it('cannot be opened or changed any more', async () => {
    await signInAs(admin);
    const result = await setNextActionAction({
      code: projectCode,
      nextAction: 'Anything',
      ownerTeam: ['AHN'],
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe('NOT_FOUND');

    const again = await deleteProjectAction({ code: projectCode, confirmation: projectCode });
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.code).toBe('NOT_FOUND');
  });

  it('stops everything that would keep talking about it', async () => {
    const outbox = await db.outboxMessage.findMany({ where: { projectId } });
    expect(outbox.some((message) => message.status === 'PENDING')).toBe(false);
    expect(outbox.some((message) => message.status === 'SKIPPED')).toBe(true);

    const links = await db.integrationLink.findMany({ where: { projectId } });
    expect(links.length).toBeGreaterThan(0);
    expect(links.every((link) => !link.isActive)).toBe(true);
  });

  it('keeps the deletion, with its reason, in the audit log', async () => {
    const entries = await listAuditLog(admin);
    const deletion = entries.find(
      (entry) => entry.action === 'project.delete' && entry.project?.code === projectCode,
    );
    expect(deletion).toBeDefined();
    expect(deletion?.reason).toBe('Created by mistake.');
    expect(deletion?.project?.deletedAt).not.toBeNull();
  });

  it('never hands its code to the next project', async () => {
    const next = await createTestProject({ as: admin });
    expect(next.code).not.toBe(projectCode);
  });
});
