import { IncomingWebhook } from '@slack/webhook';
import type { IExternalIntegration, NotificationPayload } from './integration.interface.js';
import { logger } from '../utils/logger.js';

/**
 * Slack integration using Incoming Webhooks.
 * Implements IExternalIntegration.
 */
export class SlackIntegration implements IExternalIntegration {
  private webhook: IncomingWebhook | null = null;

  constructor() {
    const url = process.env['SLACK_WEBHOOK_URL'];
    if (url) {
      this.webhook = new IncomingWebhook(url);
      logger.info('Slack integration initialized');
    } else {
      logger.warn('SLACK_WEBHOOK_URL not set — Slack notifications will be logged only');
    }
  }

  async send(payload: NotificationPayload): Promise<{ success: boolean; error?: string }> {
    const message = {
      text: `⏰ *Overdue Action Item Reminder*`,
      blocks: [
        {
          type: 'header' as const,
          text: {
            type: 'plain_text' as const,
            text: '⏰ Overdue Action Item Reminder',
          },
        },
        {
          type: 'section' as const,
          fields: [
            { type: 'mrkdwn' as const, text: `*Task:*\n${payload.task}` },
            { type: 'mrkdwn' as const, text: `*Assigned To:*\n${payload.assignee}` },
            { type: 'mrkdwn' as const, text: `*Due Date:*\n${payload.dueDate}` },
            { type: 'mrkdwn' as const, text: `*Meeting:*\n${payload.meetingTitle}` },
          ],
        },
      ],
    };

    if (!this.webhook) {
      // Fallback: log the notification
      logger.info('Slack notification (webhook not configured)', { payload });
      return { success: true };
    }

    try {
      await this.webhook.send(message);
      logger.info('Slack notification sent', { actionItemId: payload.actionItemId });
      return { success: true };
    } catch (err: any) {
      logger.error('Slack notification failed', { error: err.message });
      return { success: false, error: err.message };
    }
  }
}

export const slackIntegration = new SlackIntegration();
