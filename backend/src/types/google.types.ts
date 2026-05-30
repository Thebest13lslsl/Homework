export namespace GoogleTypes {
  export interface OAuthTokens {
    accessToken: string;
    refreshToken: string;
    expiryDate: number;
    scope: string;
  }

  export interface UserProfile {
    googleId: string;
    email: string;
    name: string;
    avatarUrl?: string;
  }

  export interface DriveFile {
    id: string;
    name: string;
    mimeType: string;
    webViewLink?: string;
    createdTime?: string;
    modifiedTime?: string;
    size?: string;
    parents?: string[];
  }

  export interface DriveUploadParams {
    name: string;
    content: string;
    mimeType: string;
    folderId?: string;
    description?: string;
  }

  export interface GmailMessage {
    id: string;
    threadId: string;
    subject: string;
    from: string;
    to: string;
    date: string;
    body: string;
    attachments: GmailAttachment[];
    labels: string[];
  }

  export interface GmailAttachment {
    filename: string;
    mimeType: string;
    size: number;
    attachmentId: string;
  }

  export interface ClassroomCourse {
    id: string;
    name: string;
    section?: string;
    room?: string;
    teacherName?: string;
    courseState: string;
    alternateLink: string;
  }

  export interface ClassroomAssignment {
    id: string;
    courseId: string;
    title: string;
    description?: string;
    dueDate?: {
      year: number;
      month: number;
      day: number;
    };
    dueTime?: {
      hours: number;
      minutes: number;
    };
    maxPoints?: number;
    state: string;
    alternateLink: string;
    materials?: ClassroomMaterial[];
  }

  export interface ClassroomMaterial {
    driveFile?: { id: string; title: string; alternateLink: string };
    youtubeVideo?: { id: string; title: string; alternateLink: string };
    link?: { url: string; title: string };
    form?: { formUrl: string; title: string };
  }

  export interface CalendarEvent {
    id?: string;
    summary: string;
    description?: string;
    start: { dateTime: string; timeZone: string };
    end: { dateTime: string; timeZone: string };
    reminders?: {
      useDefault: boolean;
      overrides?: { method: string; minutes: number }[];
    };
    colorId?: string;
  }

  export interface SyncResult {
    source: string;
    itemsSynced: number;
    newItems: number;
    updatedItems: number;
    errors: string[];
    syncedAt: Date;
  }
}
