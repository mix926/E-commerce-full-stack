'use server';

import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

export interface ContactSubmitResult {
  success: boolean;
  error?: 'invalid' | 'server';
}

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Persist a contact-form submission in the `ContactMessage` table.
 * Works for signed-in users (row is linked to their account) and for
 * anonymous visitors (userId stays null) — anyone can reach out.
 */
export async function submitContactMessage(formData: FormData): Promise<ContactSubmitResult> {
  const name = field(formData, 'name');
  const email = field(formData, 'email');
  const subject = field(formData, 'subject');
  const message = field(formData, 'message');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (
    !name || name.length > 120 ||
    !emailValid || email.length > 254 ||
    !subject || subject.length > 200 ||
    !message || message.length > 4000
  ) {
    return { success: false, error: 'invalid' };
  }

  try {
    const session = await getSession();

    await prisma.contactMessage.create({
      data: {
        userId: session?.userId ?? null,
        name,
        email,
        subject,
        message,
      },
    });

    return { success: true };
  } catch (error) {
    // Never leak internals to the client; log server-side only.
    console.error('submitContactMessage failed:', error);
    return { success: false, error: 'server' };
  }
}
