// Mock Email Service
// In a production environment, this would connect to a real email service like SendGrid, AWS SES, or Supabase Edge Functions

export interface EmailNotification {
  to: string;
  subject: string;
  body: string;
  type: 'login' | 'issue-resolved' | 'issue-update' | 'citizen-verification' | 'pending-verification';
}

class EmailService {
  // Simulate sending an email
  async sendEmail(notification: EmailNotification): Promise<boolean> {
    console.log('📧 Email Notification Sent:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`To: ${notification.to}`);
    console.log(`Subject: ${notification.subject}`);
    console.log(`Type: ${notification.type}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(notification.body);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Store in localStorage to show in UI
    const existingEmails = JSON.parse(localStorage.getItem('email_notifications') || '[]');
    existingEmails.push({
      ...notification,
      sentAt: new Date().toISOString(),
    });
    localStorage.setItem('email_notifications', JSON.stringify(existingEmails));

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return true;
  }

  // Send login notification
  async sendLoginNotification(userEmail: string, userName: string): Promise<void> {
    const notification: EmailNotification = {
      to: userEmail,
      subject: 'CivicReport - Login Notification',
      type: 'login',
      body: `
Hello ${userName},

You have successfully logged into your CivicReport account.

Login Details:
• Time: ${new Date().toLocaleString()}
• Device: Web Browser
• IP Address: [Browser Location]

If this wasn't you, please contact support immediately.

Best regards,
CivicReport Team
      `.trim(),
    };

    await this.sendEmail(notification);
  }

  // Send issue resolved notification
  async sendIssueResolvedNotification(
    userEmail: string,
    userName: string,
    issueTitle: string,
    issueId: string,
    resolvedDate: Date
  ): Promise<void> {
    const notification: EmailNotification = {
      to: userEmail,
      subject: `CivicReport - Issue Resolved: ${issueTitle}`,
      type: 'issue-resolved',
      body: `
Hello ${userName},

Great news! Your reported issue has been resolved.

Issue Details:
• Title: ${issueTitle}
• Issue ID: ${issueId}
• Resolved Date: ${resolvedDate.toLocaleString()}

Thank you for being an active citizen and helping improve our community!

You can view the full details at: /issue/${issueId}

Best regards,
CivicReport Team
      `.trim(),
    };

    await this.sendEmail(notification);
  }

  // Send issue status update notification
  async sendIssueUpdateNotification(
    userEmail: string,
    userName: string,
    issueTitle: string,
    issueId: string,
    newStatus: string,
    adminNote?: string
  ): Promise<void> {
    const statusLabels: Record<string, string> = {
      'pending': 'Pending Review',
      'acknowledged': 'Acknowledged',
      'in-progress': 'In Progress',
      'pending-verification': 'Pending Your Verification',
      'resolved': 'Resolved',
      'rejected': 'Rejected',
    };

    const notification: EmailNotification = {
      to: userEmail,
      subject: `CivicReport - Issue Update: ${issueTitle}`,
      type: 'issue-update',
      body: `
Hello ${userName},

There's an update on your reported issue.

Issue Details:
• Title: ${issueTitle}
• Issue ID: ${issueId}
• New Status: ${statusLabels[newStatus] || newStatus}
• Updated: ${new Date().toLocaleString()}

${adminNote ? `Admin Note: ${adminNote}\n` : ''}
You can track the progress of your issue at: /issue/${issueId}

Best regards,
CivicReport Team
      `.trim(),
    };

    await this.sendEmail(notification);
  }

  // Send pending verification notification
  async sendPendingVerificationNotification(
    userEmail: string,
    userName: string,
    issueTitle: string,
    issueId: string
  ): Promise<void> {
    const notification: EmailNotification = {
      to: userEmail,
      subject: `CivicReport - Action Required: Verify Issue Resolution`,
      type: 'pending-verification',
      body: `
Hello ${userName},

The department has marked your issue as resolved and needs your confirmation.

Issue Details:
• Title: ${issueTitle}
• Issue ID: ${issueId}
• Status: Pending Your Verification

⚠️ ACTION REQUIRED:
Please visit the issue page and verify whether the issue has been resolved to your satisfaction.
Your confirmation is important for us to officially mark this issue as resolved.

Visit: /issue/${issueId}

Best regards,
CivicReport Team
      `.trim(),
    };

    await this.sendEmail(notification);
  }

  // Send citizen verification notification
  async sendCitizenVerificationNotification(
    userEmail: string,
    userName: string,
    issueTitle: string,
    issueId: string,
    verified: boolean,
    notes?: string
  ): Promise<void> {
    const notification: EmailNotification = {
      to: userEmail,
      subject: verified 
        ? `CivicReport - Thank You for Verifying Resolution` 
        : `CivicReport - Issue Reopened: ${issueTitle}`,
      type: 'citizen-verification',
      body: verified
        ? `
Hello ${userName},

Thank you for verifying the resolution of your reported issue.

Issue Details:
• Title: ${issueTitle}
• Issue ID: ${issueId}
• Status: Officially Resolved ✓
• Verified: ${new Date().toLocaleString()}

${notes ? `Your Feedback: ${notes}\n` : ''}
Your active participation helps us serve the community better!

Best regards,
CivicReport Team
      `.trim()
        : `
Hello ${userName},

You have indicated that your issue has not been resolved satisfactorily.

Issue Details:
• Title: ${issueTitle}
• Issue ID: ${issueId}
• Status: Reopened for Further Action

${notes ? `Your Feedback: ${notes}\n` : ''}
The department will review your feedback and take appropriate action.

Best regards,
CivicReport Team
      `.trim(),
    };

    await this.sendEmail(notification);
  }
}

export const emailService = new EmailService();