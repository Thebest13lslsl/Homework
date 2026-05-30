import { OAuth2Client } from 'google-auth-library';
import { APP_CONSTANTS } from './constants';

const googleOAuth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

const getAuthUrl = (): string => {
  return googleOAuth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: APP_CONSTANTS.GOOGLE_SCOPES,
  });
};

const createClientForUser = (accessToken: string, refreshToken: string): OAuth2Client => {
  const client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
  });
  return client;
};

export { googleOAuth2Client, getAuthUrl, createClientForUser };
