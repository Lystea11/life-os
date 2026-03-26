import { OAuth2Client } from "google-auth-library";

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET!;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI!;

/**
 * Create an OAuth2Client. If a refresh token is provided,
 * the client can automatically refresh access tokens.
 */
export function createOAuth2Client(refreshToken?: string): OAuth2Client {
  const client = new OAuth2Client(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI);
  if (refreshToken) {
    client.setCredentials({ refresh_token: refreshToken });
  }
  return client;
}

/** Read-only scope — minimum access so school/work accounts can still integrate. */
export const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar.readonly";
