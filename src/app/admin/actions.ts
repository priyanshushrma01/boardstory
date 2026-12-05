'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import * as conversions from '@/server/conversions';
import { adminRepo, parseRef } from '@/server/admin';
import { requireStaff, signIn, signOut } from '@/server/admin/session';
import { moveStatus, reviewDesign, saveNote, setServiceability, type ActionResult } from '@/server/admin/service';
import { SERVICEABILITIES, STATUSES } from '@/server/admin/workflow';
import type { FulfillmentStatus, Serviceability } from '@/server/orders/types';

const str = (v: FormDataEntryValue | null) => (typeof v === 'string' ? v : '');
const INVALID: ActionResult = { ok: false, error: 'Invalid request.' };
const NO_DB: ActionResult = { ok: false, error: 'No order database is configured (DATABASE_URL).' };

export type FormState = ActionResult | null;

export async function signInAction(_: FormState, fd: FormData): Promise<FormState> {
  const res = await signIn(str(fd.get('username')), str(fd.get('password')));
  if (!res.ok) return res;
  redirect('/admin');
}

export async function signOutAction(): Promise<void> {
  await signOut();
  redirect('/admin/login');
}

export async function moveStatusAction(_: FormState, fd: FormData): Promise<FormState> {
  const actor = await requireStaff();
  const ref = parseRef(fd.get('ref'));
  const to = str(fd.get('to')) as FulfillmentStatus;
  if (!ref || !STATUSES.includes(to)) return INVALID;
  const repo = await adminRepo();
  if (!repo) return NO_DB;
  const res = await moveStatus(repo, conversions, { ref, to, actor });
  if (res.ok) refresh();
  return res;
}

export async function reviewDesignAction(_: FormState, fd: FormData): Promise<FormState> {
  const actor = await requireStaff();
  const ref = parseRef(fd.get('ref'));
  const decision = str(fd.get('decision'));
  if (!ref || (decision !== 'approved' && decision !== 'changes_requested')) return INVALID;
  const repo = await adminRepo();
  if (!repo) return NO_DB;
  const res = await reviewDesign(repo, { ref, decision, actor });
  if (res.ok) refresh();
  return res;
}

export async function setServiceabilityAction(_: FormState, fd: FormData): Promise<FormState> {
  const actor = await requireStaff();
  const ref = parseRef(fd.get('ref'));
  const value = str(fd.get('value')) as Serviceability;
  if (!ref || !SERVICEABILITIES.includes(value)) return INVALID;
  const repo = await adminRepo();
  if (!repo) return NO_DB;
  const res = await setServiceability(repo, { ref, value, actor });
  if (res.ok) refresh();
  return res;
}

export async function saveNoteAction(_: FormState, fd: FormData): Promise<FormState> {
  const actor = await requireStaff();
  const ref = parseRef(fd.get('ref'));
  if (!ref) return INVALID;
  const repo = await adminRepo();
  if (!repo) return NO_DB;
  const res = await saveNote(repo, { ref, note: str(fd.get('note')), actor });
  if (res.ok) refresh();
  return res;
}
