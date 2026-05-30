import { OAuth2Client } from 'google-auth-library';
import { google } from 'googleapis';
import { googleOAuth2Client, getAuthUrl, createClientForUser } from '../../config/google';
import { prisma } from '../../config/database';
import { encrypt, decrypt } from '../../utils/crypto';
import { GoogleTypes } from '../../types/google.types';
import { logger } from '../../utils/logger';

export class GoogleAuthService {
  getAuthorizationUrl(): string {
    return getAuthUrl();
  }

  async handleCallback(code: string): Promise<{
    tokens: GoogleTypes.OAuthTokens;
    profile: GoogleTypes.UserProfile;
  }> {
    const { tokens } = await googleOAuth2Client.getToken(code);
    googleOAuth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: 'v2', auth: googleOAuth2Client });
    const { data } = await oauth2.userinfo.get();

    const profile: GoogleTypes.UserProfile = {
      googleId: data.id!,
      email: data.email!,
      name: data.name || data.email!,
      avatarUrl: data.picture || undefined,
    };

    const oauthTokens: GoogleTypes.OAuthTokens = {
      accessToken: tokens.access_token!,
      refreshToken: tokens.refresh_token!,
      expiryDate: tokens.expiry_date || Date.now() + 3600000,
      scope: tokens.scope || '',
    };

    return { tokens: oauthTokens, profile };
  }

  async saveUserTokens(userId: string, tokens: GoogleTypes.OAuthTokens): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: {
        googleAccessToken: encrypt(tokens.accessToken),
        googleRefreshToken: encrypt(tokens.refreshToken),
        googleTokenExpiry: new Date(tokens.expiryDate),
      },
    });
  }

  async getClientForUser(userId: string): Promise<OAuth2Client> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        googleAccessToken: true,
        googleRefreshToken: true,
        googleTokenExpiry: true,
      },
    });

    if (!user?.googleAccessToken || !user?.googleRefreshToken) {
      throw new Error('User has not connected Google account');
    }

    const accessToken = decrypt(user.googleAccessToken);
    const refreshToken = decrypt(user.googleRefreshToken);
    const client = createClientForUser(accessToken, refreshToken);

    // Check if token needs refresh
    if (user.googleTokenExpiry && user.googleTokenExpiry < new Date()) {
      logger.info(`Refreshing Google token for user ${userId}`);
      const { credentials } = await client.refreshAccessToken();
      client.setCredentials(credentials);

      await prisma.user.update({
        where: { id: userId },
        data: {
          googleAccessToken: encrypt(credentials.access_token!),
          googleTokenExpiry: new Date(credentials.expiry_date || Date.now() + 3600000),
        },
      });
    }

    return client;
  }

  async revokeAccess(userId: string): Promise<void> {
    try {
      const client = await this.getClientForUser(userId);
      const credentials = client.credentials;
      if (credentials.access_token) {
        await client.revokeToken(credentials.access_token);
      }
    } catch (error) {
      logger.warn(`Failed to revoke Google token for user ${userId}:`, error);
    }

    await prisma.user.update({
      where: { id: userId },
      data: {
        googleAccessToken: null,
        googleRefreshToken: null,
        googleTokenExpiry: null,
      },
    });
  }
}

export const googleAuthService = new GoogleAuthService();
