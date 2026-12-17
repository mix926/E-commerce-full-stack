// src/lib/telegram.ts
//
// Sends notifications to the shop owner's private Telegram chat.
// Credentials live in .env.local (TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID).
// Never log the token; never let Telegram failures break business flows.

const TELEGRAM_API = 'https://api.telegram.org';

interface SendOptions {
  text: string;
  /** Set when the message body is already HTML-safe markup. */
  parseMode?: 'HTML';
}

/**
 * Fire-and-forget-ish Telegram sendMessage. Returns true on success.
 * Errors are swallowed (but logged without secrets) so callers can treat
 * the notification as best-effort.
 */
export async function sendTelegramMessage({ text, parseMode }: SendOptions): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;

  try {
    const res = await fetch(`${TELEGRAM_API}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        ...(parseMode ? { parse_mode: parseMode } : {}),
      }),
    });

    if (!res.ok) {
      console.error('Telegram sendMessage failed:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (error) {
    console.error('Telegram sendMessage failed:', error);
    return false;
  }
}

/**
 * Notify the shop owner that an order was paid (or placed with payment on
 * delivery). Escapes user-supplied text so it renders safely under
 * parse_mode=HTML.
 */
export async function notifyPaidOrder(fields: {
  orderId: string;
  total: number;
  items: { name: string; quantity: number; price: number }[];
  buyerName: string | null;
  buyerEmail: string;
  method: string;
  cod?: boolean;
}): Promise<void> {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const lines = fields.items
    .slice(0, 15)
    .map(
      (i) =>
        `• ${esc(i.name)} × ${i.quantity} — $${i.price.toFixed(2)}`
    );

  const text =
    (fields.cod ? '📦 <b>New order (payment on delivery)</b>\n\n' : '💰 <b>Payment received — order paid</b>\n\n') +
    `<b>Order:</b> <code>${esc(fields.orderId)}</code>\n` +
    `<b>Total:</b> $${fields.total.toFixed(2)}\n` +
    `<b>Method:</b> ${esc(fields.method)}\n` +
    `<b>Buyer:</b> ${esc(fields.buyerName || fields.buyerEmail)}\n\n` +
    lines.join('\n');

  await sendTelegramMessage({ text, parseMode: 'HTML' });
}

/**
 * Notify the shop owner that a new contact-form message arrived.
 * Escapes user-supplied text so it renders safely under parse_mode=HTML.
 */
export async function notifyNewContactMessage(fields: {
  name: string;
  email: string;
  subject: string;
  message: string;
  signedIn: boolean;
}): Promise<void> {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const preview =
    fields.message.length > 500
      ? `${fields.message.slice(0, 500)}…`
      : fields.message;

  const text =
    `📩 <b>New contact message</b>\n\n` +
    `<b>Name:</b> ${esc(fields.name)}\n` +
    `<b>Email:</b> ${esc(fields.email)}\n` +
    `<b>Subject:</b> ${esc(fields.subject)}\n` +
    `<b>From:</b> ${fields.signedIn ? 'signed-in user' : 'guest'}\n\n` +
    `${esc(preview)}`;

  await sendTelegramMessage({ text, parseMode: 'HTML' });
}
