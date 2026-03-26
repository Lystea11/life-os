import { createOAuth2Client } from "./auth";
import { createServiceClient } from "@/lib/supabase/service";
import { decryptToken, encryptToken } from "./encryption";

export interface GoogleCalendarAccount {
  id: string;
  user_id: string;
  google_email: string;
  encrypted_refresh_token: string;
  access_token: string | null;
  token_expiry: string | null;
}

/**
 * Get an authenticated OAuth2Client for a stored Google account.
 * Automatically refreshes the access token if expired.
 */
export async function getAuthenticatedClient(account: GoogleCalendarAccount) {
  const refreshToken = decryptToken(account.encrypted_refresh_token);
  const oauth2Client = createOAuth2Client(refreshToken);

  const now = Date.now();
  const expiry = account.token_expiry ? new Date(account.token_expiry).getTime() : 0;

  // If access token is still valid (with 5 min buffer), use it
  if (account.access_token && expiry > now + 5 * 60 * 1000) {
    oauth2Client.setCredentials({
      access_token: account.access_token,
      refresh_token: refreshToken,
      expiry_date: expiry,
    });
    return oauth2Client;
  }

  // Force a refresh
  const { credentials } = await oauth2Client.refreshAccessToken();

  // Update stored tokens
  const db = createServiceClient();
  await db
    .from("google_calendar_accounts")
    .update({
      access_token: credentials.access_token,
      token_expiry: credentials.expiry_date
        ? new Date(credentials.expiry_date).toISOString()
        : null,
      ...(credentials.refresh_token
        ? { encrypted_refresh_token: encryptToken(credentials.refresh_token) }
        : {}),
    })
    .eq("id", account.id);

  return oauth2Client;
}
