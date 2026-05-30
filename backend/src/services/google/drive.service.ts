import { google, drive_v3 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { GoogleTypes } from '../../types/google.types';
import { googleAuthService } from './auth.service';
import { logger } from '../../utils/logger';
import { Readable } from 'stream';

export class DriveService {
  private getDrive(auth: OAuth2Client): drive_v3.Drive {
    return google.drive({ version: 'v3', auth });
  }

  async listFiles(
    userId: string,
    options?: {
      query?: string;
      pageSize?: number;
      pageToken?: string;
      folderId?: string;
      mimeType?: string;
    }
  ): Promise<{ files: GoogleTypes.DriveFile[]; nextPageToken?: string }> {
    const auth = await googleAuthService.getClientForUser(userId);
    const drive = this.getDrive(auth);

    const queryParts: string[] = ['trashed = false'];
    if (options?.folderId) {
      queryParts.push(`'${options.folderId}' in parents`);
    }
    if (options?.mimeType) {
      queryParts.push(`mimeType = '${options.mimeType}'`);
    }
    if (options?.query) {
      queryParts.push(`fullText contains '${options.query.replace(/'/g, "\\'")}'`);
    }

    const response = await drive.files.list({
      q: queryParts.join(' and '),
      pageSize: options?.pageSize || 20,
      pageToken: options?.pageToken,
      fields: 'nextPageToken, files(id, name, mimeType, webViewLink, createdTime, modifiedTime, size, parents)',
      orderBy: 'modifiedTime desc',
    });

    const files: GoogleTypes.DriveFile[] = (response.data.files || []).map((f) => ({
      id: f.id!,
      name: f.name!,
      mimeType: f.mimeType!,
      webViewLink: f.webViewLink || undefined,
      createdTime: f.createdTime || undefined,
      modifiedTime: f.modifiedTime || undefined,
      size: f.size || undefined,
      parents: f.parents || undefined,
    }));

    return {
      files,
      nextPageToken: response.data.nextPageToken || undefined,
    };
  }

  async readDocument(userId: string, fileId: string): Promise<string> {
    const auth = await googleAuthService.getClientForUser(userId);
    const drive = this.getDrive(auth);

    // Get file metadata to determine type
    const meta = await drive.files.get({ fileId, fields: 'mimeType, name' });
    const mimeType = meta.data.mimeType;

    if (mimeType === 'application/vnd.google-apps.document') {
      // Export Google Doc as plain text
      const response = await drive.files.export({
        fileId,
        mimeType: 'text/plain',
      }, { responseType: 'text' });
      return response.data as string;
    }

    if (mimeType === 'application/vnd.google-apps.spreadsheet') {
      const response = await drive.files.export({
        fileId,
        mimeType: 'text/csv',
      }, { responseType: 'text' });
      return response.data as string;
    }

    if (mimeType === 'application/vnd.google-apps.presentation') {
      const response = await drive.files.export({
        fileId,
        mimeType: 'text/plain',
      }, { responseType: 'text' });
      return response.data as string;
    }

    // For regular files, download content
    const response = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'text' }
    );
    return response.data as string;
  }

  async uploadFile(
    userId: string,
    params: GoogleTypes.DriveUploadParams
  ): Promise<GoogleTypes.DriveFile> {
    const auth = await googleAuthService.getClientForUser(userId);
    const drive = this.getDrive(auth);

    const fileMetadata: drive_v3.Schema$File = {
      name: params.name,
      description: params.description,
    };
    if (params.folderId) {
      fileMetadata.parents = [params.folderId];
    }

    const stream = new Readable();
    stream.push(params.content);
    stream.push(null);

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: {
        mimeType: params.mimeType,
        body: stream,
      },
      fields: 'id, name, mimeType, webViewLink, createdTime, size',
    });

    logger.info(`File uploaded to Drive: ${response.data.id} for user ${userId}`);

    return {
      id: response.data.id!,
      name: response.data.name!,
      mimeType: response.data.mimeType!,
      webViewLink: response.data.webViewLink || undefined,
      createdTime: response.data.createdTime || undefined,
      size: response.data.size || undefined,
    };
  }

  async updateFile(
    userId: string,
    fileId: string,
    content: string,
    mimeType: string
  ): Promise<GoogleTypes.DriveFile> {
    const auth = await googleAuthService.getClientForUser(userId);
    const drive = this.getDrive(auth);

    const stream = new Readable();
    stream.push(content);
    stream.push(null);

    const response = await drive.files.update({
      fileId,
      media: {
        mimeType,
        body: stream,
      },
      fields: 'id, name, mimeType, webViewLink, modifiedTime, size',
    });

    return {
      id: response.data.id!,
      name: response.data.name!,
      mimeType: response.data.mimeType!,
      webViewLink: response.data.webViewLink || undefined,
      modifiedTime: response.data.modifiedTime || undefined,
      size: response.data.size || undefined,
    };
  }

  async deleteFile(userId: string, fileId: string): Promise<void> {
    const auth = await googleAuthService.getClientForUser(userId);
    const drive = this.getDrive(auth);
    await drive.files.delete({ fileId });
    logger.info(`File deleted from Drive: ${fileId} for user ${userId}`);
  }

  async createFolder(userId: string, name: string, parentId?: string): Promise<GoogleTypes.DriveFile> {
    const auth = await googleAuthService.getClientForUser(userId);
    const drive = this.getDrive(auth);

    const fileMetadata: drive_v3.Schema$File = {
      name,
      mimeType: 'application/vnd.google-apps.folder',
    };
    if (parentId) {
      fileMetadata.parents = [parentId];
    }

    const response = await drive.files.create({
      requestBody: fileMetadata,
      fields: 'id, name, mimeType, webViewLink',
    });

    return {
      id: response.data.id!,
      name: response.data.name!,
      mimeType: response.data.mimeType!,
      webViewLink: response.data.webViewLink || undefined,
    };
  }
}

export const driveService = new DriveService();
