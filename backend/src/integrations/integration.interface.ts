/**
 * Interface for external integrations (Slack, Email, etc.)
 * Matches the UML class diagram.
 */
export interface IExternalIntegration {
  /**
   * Send a notification payload to the external service.
   */
  send(payload: NotificationPayload): Promise<{ success: boolean; error?: string }>;
}

export interface NotificationPayload {
  task: string;
  assignee: string;
  dueDate: string;
  meetingTitle: string;
  meetingId: string;
  actionItemId: string;
}
