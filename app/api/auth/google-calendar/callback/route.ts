import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { createOAuth2Client } from "@/lib/google/auth";
import { encryptToken } from "@/lib/google/encryption";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error) {
    return NextResponse.redirect(new URL("/dashboard/schedule?error=access_denied", request.url));
  }

  if (!code || !state) {
    return NextResponse.redirect(new URL("/dashboard/schedule?error=missing_params", request.url));
  }

  // Verify CSRF state
  const storedState = request.cookies.get("google_oauth_state")?.value;
  if (state !== storedState) {
    return NextResponse.redirect(new URL("/dashboard/schedule?error=invalid_state", request.url));
  }

  // Verify user
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const oauth2Client = createOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);

    if (!tokens.refresh_token) {
      return NextResponse.redirect(new URL("/dashboard/schedule?error=no_refresh_token", request.url));
    }

    // Get the Google email for this account
    oauth2Client.setCredentials(tokens);
    const tokenInfo = await oauth2Client.getTokenInfo(tokens.access_token!);
    const googleEmail = tokenInfo.email ?? "unknown";

    const encryptedRefreshToken = encryptToken(tokens.refresh_token);

    // Store in Supabase
    const db = createServiceClient();
    await db.from("google_calendar_accounts").upsert(
      {
        user_id: user.id,
        google_email: googleEmail,
        encrypted_refresh_token: encryptedRefreshToken,
        access_token: tokens.access_token,
        token_expiry: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
        connected_at: new Date().toISOString(),
      },
      { onConflict: "user_id,google_email" },
    );

    const response = NextResponse.redirect(new URL("/dashboard/schedule?connected=true", request.url));
    response.cookies.delete("google_oauth_state");
    return response;
  } catch (err) {
    console.error("Google OAuth failed:", err);
    return NextResponse.redirect(new URL("/dashboard/schedule?error=token_exchange_failed", request.url));
  }
}
