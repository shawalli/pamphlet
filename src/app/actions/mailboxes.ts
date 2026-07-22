'use server';

import { revalidatePath } from 'next/cache';

import { deleteForwardingIdentity, deleteMailbox, deleteRoute, ensureForwardingIdentity, findMailbox, saveRoute } from '#/db/mailboxes';
import { getEmailApplication } from '#/lib/email-applications';
import { requireCurrentAccount } from '#/lib/authz';

function requiredValue(formData: FormData, field: string) {
  const value = formData.get(field);
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} is required.`);
  return value.trim();
}

export async function saveRouteAction(formData: FormData) {
  const account = await requireCurrentAccount();
  const mailboxId = requiredValue(formData, 'mailboxId');
  if (!(await findMailbox(mailboxId, account.id))) throw new Error('Mailbox not found.');
  const applicationId = requiredValue(formData, 'applicationId');
  if (!getEmailApplication(applicationId)) throw new Error('Unknown email application.');
  await saveRoute({
    id: typeof formData.get('routeId') === 'string' && formData.get('routeId') ? String(formData.get('routeId')) : undefined,
    mailboxConnectionId: mailboxId,
    tag: requiredValue(formData, 'tag'),
    applicationId,
    enabled: formData.get('enabled') === 'on',
  });
  revalidatePath('/');
}

export async function deleteRouteAction(formData: FormData) {
  const account = await requireCurrentAccount();
  const mailboxId = requiredValue(formData, 'mailboxId');
  if (!(await findMailbox(mailboxId, account.id))) throw new Error('Mailbox not found.');
  await deleteRoute(requiredValue(formData, 'routeId'), mailboxId);
  revalidatePath('/');
}

export async function disconnectMailboxAction(formData: FormData) {
  const account = await requireCurrentAccount();
  await deleteMailbox(requiredValue(formData, 'mailboxId'), account.id);
  revalidatePath('/');
}

export async function addForwardingIdentityAction(formData: FormData) {
  const account = await requireCurrentAccount();
  const email = requiredValue(formData, 'email').toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Enter a valid email address.');
  await ensureForwardingIdentity(account.id, email);
  revalidatePath('/');
}

export async function deleteForwardingIdentityAction(formData: FormData) {
  const account = await requireCurrentAccount();
  await deleteForwardingIdentity(requiredValue(formData, 'identityId'), account.id);
  revalidatePath('/');
}
