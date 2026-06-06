import cron from 'node-cron';
import { actionItemService } from '../modules/action-items/action-item.service.js';
import { NotificationService } from './notification.service.js';
import { slackIntegration } from '../integrations/slack.integration.js';
import { logger } from '../utils/logger.js';
import type { NotificationPayload } from '../integrations/integration.interface.js';

/**
 * SchedulerService — runs periodic jobs via node-cron.
 * Currently runs the overdue reminder job.
 */
export class SchedulerService {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService(slackIntegration);
  }

  /**
   * Start all scheduled jobs.
   */
  startJobs(): void {
    const cronExpression = process.env['SCHEDULER_CRON'] || '*/15 * * * *';

    cron.schedule(cronExpression, async () => {
      await this.reminderJob();
    });

    logger.info(`Scheduler started — reminder job running on: ${cronExpression}`);
  }

  /**
   * Reminder job: finds overdue action items and sends notifications.
   */
  private async reminderJob(): Promise<void> {
    try {
      logger.info('Running overdue reminder job...');

      // Find all overdue items (across all users)
      const overdueItems = await actionItemService.findOverdue();

      if (overdueItems.length === 0) {
        logger.info('No overdue items found');
        return;
      }

      logger.info(`Found ${overdueItems.length} overdue items`);

      for (const item of overdueItems) {
        const payload: NotificationPayload = {
          task: item.task,
          assignee: item.assignee,
          dueDate: item.dueDate?.toISOString() ?? 'N/A',
          meetingTitle: item.meeting.title,
          meetingId: item.meetingId,
          actionItemId: item.id,
        };

        await this.notificationService.send(payload);
      }

      logger.info(`Sent ${overdueItems.length} overdue reminders`);
    } catch (err: any) {
      logger.error('Reminder job failed', { error: err.message });
    }
  }
}

export const schedulerService = new SchedulerService();
