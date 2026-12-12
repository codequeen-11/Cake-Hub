import { Injectable, Logger } from '@nestjs/common';
import { formatETB } from '@cakehub/shared';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  async sendMessage(
    chatId: string | null | undefined,
    text: string,
  ): Promise<{ sent: boolean; reason?: string }> {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      this.logger.debug(
        'TELEGRAM_BOT_TOKEN not configured; skipping Telegram alert.',
      );
      return { sent: false, reason: 'TELEGRAM_BOT_TOKEN not configured' };
    }
    if (!chatId) {
      return { sent: false, reason: 'No Telegram Chat ID configured' };
    }

    try {
      const res = await fetch(
        `https://api.telegram.org/bot${token}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text,
            parse_mode: 'HTML',
          }),
        },
      );

      if (!res.ok) {
        const body = await res.text();
        this.logger.warn(`Telegram API error (${res.status}): ${body}`);
        return { sent: false, reason: `Telegram API error (${res.status})` };
      }

      return { sent: true };
    } catch (err) {
      this.logger.warn(
        `Failed to send Telegram alert: ${err instanceof Error ? err.message : String(err)}`,
      );
      return { sent: false, reason: 'Network error reaching Telegram API' };
    }
  }

  async notifyNewOrder(
    bakery: { name: string; telegramChatId: string | null },
    order: {
      orderNumber: string;
      customerName: string;
      customerPhone: string;
      fulfillmentType: string;
      eventDate: Date;
      totalAmount: unknown;
      depositRequired: unknown;
      items: Array<{ quantity: number; cake: { name: string } }>;
    },
  ) {
    if (!bakery.telegramChatId) return;

    const itemLines = order.items
      .map((i) => `• ${i.quantity}x ${i.cake.name}`)
      .join('\n');

    const text = [
      `🎂 <b>New Order — ${bakery.name}</b>`,
      `Order: <b>${order.orderNumber}</b>`,
      `Customer: ${order.customerName} (${order.customerPhone})`,
      `Date: ${order.eventDate.toISOString().slice(0, 10)} (${order.fulfillmentType})`,
      ``,
      itemLines,
      ``,
      `Total: <b>${formatETB(String(order.totalAmount))}</b>`,
      `Deposit Required: <b>${formatETB(String(order.depositRequired))}</b>`,
    ].join('\n');

    await this.sendMessage(bakery.telegramChatId, text);
  }

  async notifyDepositSubmitted(
    bakery: { name: string; telegramChatId: string | null },
    order: { orderNumber: string; customerName: string },
    deposit: { amount: unknown; method: string; referenceCode: string | null },
  ) {
    if (!bakery.telegramChatId) return;

    const text = [
      `💳 <b>Deposit Proof Submitted — ${bakery.name}</b>`,
      `Order: <b>${order.orderNumber}</b> (${order.customerName})`,
      `Method: ${deposit.method}`,
      `Amount: <b>${formatETB(String(deposit.amount))}</b>`,
      deposit.referenceCode ? `Ref: <code>${deposit.referenceCode}</code>` : '',
    ]
      .filter(Boolean)
      .join('\n');

    await this.sendMessage(bakery.telegramChatId, text);
  }
}
