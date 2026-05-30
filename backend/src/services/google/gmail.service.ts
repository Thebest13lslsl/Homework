import { google, gmail_v1 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { GoogleTypes } from '../../types/google.types';
import { googleAuthService } from './auth.service';
import { logger } from '../../utils/logger';

export class GmailService {
  private getGmail(auth: OAuth2Client): gmail_v1.Gmail {
    return google.gmail({ version: 'v1', auth });
  }

  async searchMessages(
    userId: string,
    query: string,
    maxResults: number = 20
  ): Promise<GoogleTypes.GmailMessage[]> {
    const auth = await googleAuthService.getClientForUser(userId);
    const gmail = this.getGmail(auth);

    const response = await gmail.users.messages.list({
      userId: 'me',
      q: query,
      maxResults,
    });

    const messageIds = response.data.messages || [];
    const messages: GoogleTypes.GmailMessage[] = [];

    for (const msg of messageIds) {
      try {
        const detail = await gmail.users.messages.get({
          userId: 'me',
          id: msg.id!,
          format: 'full',
        });
        messages.push(this.parseMessage(detail.data));
      } catch (error) {
        logger.warn(`Failed to fetch message ${msg.id}:`, error);
      }
    }

    return messages;
  }

  async searchAssignmentEmails(userId: string): Promise<GoogleTypes.GmailMessage[]> {
    const queries = [
      'subject:(assignment OR homework OR due OR submission)',
      'from:(teacher OR professor OR instructor)',
      'subject:(project OR paper OR essay OR lab)',
    ];
    const combinedQuery = queries.join(' OR ');
    return this.searchMessages(userId, `newer_than:30d (${combinedQuery})`);
  }

  async getMessage(userId: string, messageId: string): Promise<GoogleTypes.GmailMessage> {
    const auth = await googleAuthService.getClientForUser(userId);
    const gmail = this.getGmail(auth);

    const response = await gmail.users.messages.get({
      userId: 'me',
      id: messageId,
      format: 'full',
    });

    return this.parseMessage(response.data);
  }

  async sendEmail(
    userId: string,
    to: string,
    subject: string,
    body: string,
    attachmentContent?: string,
    attachmentName?: string
  ): Promise<string> {
    const auth = await googleAuthService.getClientForUser(userId);
    const gmail = this.getGmail(auth);

    let emailContent: string;

    if (attachmentContent && attachmentName) {
      const boundary = 'boundary_' + Date.now();
      emailContent = [
        `To: ${to}`,
        `Subject: ${subject}`,
        `MIME-Version: 1.0`,
        `Content-Type: multipart/mixed; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/html; charset=UTF-8',
        '',
        body,
        '',
        `--${boundary}`,
        `Content-Type: application/octet-stream; name="${attachmentName}"`,
        `Content-Disposition: attachment; filename="${attachmentName}"`,
        'Content-Transfer-Encoding: base64',
        '',
        Buffer.from(attachmentContent).toString('base64'),
        `--${boundary}--`,
      ].join('\r\n');
    } else {
      emailContent = [
        `To: ${to}`,
        `Subject: ${subject}`,
        'Content-Type: text/html; charset=UTF-8',
        '',
        body,
      ].join('\r\n');
    }

    const encodedMessage = Buffer.from(emailContent)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const response = await gmail.users.messages.send({
      userId: 'me',
      requestBody: { raw: encodedMessage },
    });

    logger.info(`Email sent to ${to} for user ${userId}, messageId: ${response.data.id}`);
    return response.data.id!;
  }

  async getAttachment(
    userId: string,
    messageId: string,
    attachmentId: string
  ): Promise<Buffer> {
    const auth = await googleAuthService.getClientForUser(userId);
    const gmail = this.getGmail(auth);

    const response = await gmail.users.messages.attachments.get({
      userId: 'me',
      messageId,
      id: attachmentId,
    });

    const data = response.data.data || '';
    return Buffer.from(data, 'base64');
  }

  parseAssignmentDetails(message: GoogleTypes.GmailMessage): {
    title: string;
    description: string;
    dueDate: Date | null;
    courseName: string | null;
  } {
    const subject = message.subject;
    const body = message.body;

    // Extract due date patterns
    const dueDatePatterns = [
      /due\s*(?:date|by|on)?\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /due\s*(?:date|by|on)?\s*:?\s*((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{1,2},?\s*\d{2,4})/i,
      /deadline\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /submit\s*(?:by|before)\s*:?\s*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
    ];

    let dueDate: Date | null = null;
    for (const pattern of dueDatePatterns) {
      const match = body.match(pattern) || subject.match(pattern);
      if (match) {
        const parsed = new Date(match[1]);
        if (!isNaN(parsed.getTime())) {
          dueDate = parsed;
          break;
        }
      }
    }

    // Extract course name from sender or subject
    const coursePatterns = [
      /\b(?:class|course|subject)\s*:?\s*([A-Za-z\s]+\d*)/i,
      /\[([^\]]+)\]/,
    ];
    let courseName: string | null = null;
    for (const pattern of coursePatterns) {
      const match = subject.match(pattern);
      if (match) {
        courseName = match[1].trim();
        break;
      }
    }

    return {
      title: subject,
      description: body.substring(0, 2000),
      dueDate,
      courseName,
    };
  }

  private parseMessage(data: gmail_v1.Schema$Message): GoogleTypes.GmailMessage {
    const headers = data.payload?.headers || [];
    const getHeader = (name: string): string => {
      const header = headers.find((h) => h.name?.toLowerCase() === name.toLowerCase());
      return header?.value || '';
    };

    const body = this.extractBody(data.payload);
    const attachments = this.extractAttachments(data.payload);

    return {
      id: data.id!,
      threadId: data.threadId!,
      subject: getHeader('Subject'),
      from: getHeader('From'),
      to: getHeader('To'),
      date: getHeader('Date'),
      body,
      attachments,
      labels: data.labelIds || [],
    };
  }

  private extractBody(payload?: gmail_v1.Schema$MessagePart): string {
    if (!payload) return '';

    if (payload.body?.data) {
      return Buffer.from(payload.body.data, 'base64').toString('utf-8');
    }

    if (payload.parts) {
      // Prefer text/plain, fall back to text/html
      const textPart = payload.parts.find((p) => p.mimeType === 'text/plain');
      if (textPart?.body?.data) {
        return Buffer.from(textPart.body.data, 'base64').toString('utf-8');
      }

      const htmlPart = payload.parts.find((p) => p.mimeType === 'text/html');
      if (htmlPart?.body?.data) {
        const html = Buffer.from(htmlPart.body.data, 'base64').toString('utf-8');
        return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      }

      // Recurse into multipart
      for (const part of payload.parts) {
        const body = this.extractBody(part);
        if (body) return body;
      }
    }

    return '';
  }

  private extractAttachments(payload?: gmail_v1.Schema$MessagePart): GoogleTypes.GmailAttachment[] {
    const attachments: GoogleTypes.GmailAttachment[] = [];

    if (!payload?.parts) return attachments;

    for (const part of payload.parts) {
      if (part.filename && part.filename.length > 0 && part.body?.attachmentId) {
        attachments.push({
          filename: part.filename,
          mimeType: part.mimeType || 'application/octet-stream',
          size: part.body.size || 0,
          attachmentId: part.body.attachmentId,
        });
      }

      if (part.parts) {
        const nested = this.extractAttachments(part);
        attachments.push(...nested);
      }
    }

    return attachments;
  }
}

export const gmailService = new GmailService();
