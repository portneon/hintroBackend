import type { IExternalIntegration, NotificationPayload } from '../integrations/integration.interface.js';
import prisma from '../config/database.js';
import { logger } from '../utils/logger.js';

/**
 * NotificationService — sends reminders via external integrations
 * and records history.
 */
export class NotificationService {
  private integration: IExternalIntegration;

  constructor(integration: IExternalIntegration) {
    this.integration = integration;
  }

  /**
   * Send a notification for an overdue action item.
   */
  async send(payload: NotificationPayload): Promise<void> {
    const result = await this.integration.send(payload);

    const messageText = `Reminder: Action item "${payload.task}" for @${payload.assignee} from meeting "${payload.meetingTitle}" is overdue.`;

    // Record in reminder_history
    await this.recordHistory(
      payload.actionItemId,
      result.success ? 'sent' : 'failed',
      messageText
    );

    if (!result.success) {
      logger.error('Notification failed', {
        actionItemId: payload.actionItemId,
        error: result.error,
      });
    }
  }

  /**
   * Write a ReminderHistory record.
   */
  async recordHistory(actionItemId: string, status: string, message: string): Promise<void> {
    await prisma.reminderHistory.create({
      data: {
        actionItemId,
        channel: 'slack',
        status,
        message,
      },
    });
  }
}
