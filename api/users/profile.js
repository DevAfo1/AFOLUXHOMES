import { neon } from "@neondatabase/serverless";

const json = (response, status, body) => {
  response.status(status).setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(body));
};

export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return json(response, 405, { error: "Method not allowed." });
  }

  const DATABASE_URL = process.env.DATABASE_URL;
  const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!DATABASE_URL || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return json(response, 503, { error: "Profile storage is not configured on the server." });
  }

  const accessToken = request.body?.accessToken;
  if (typeof accessToken !== "string" || accessToken.length < 20 || accessToken.length > 8192) {
    return json(response, 400, { error: "A valid Supabase access token is required." });
  }

  try {
    const authResponse = await fetch(`${SUPABASE_URL.replace(/\/+$/, "")}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!authResponse.ok) {
      return json(response, 401, { error: "Your sign-in session could not be verified." });
    }

    const user = await authResponse.json();
    if (!user.id || (!user.email_confirmed_at && !user.phone_confirmed_at && !user.confirmed_at)) {
      return json(response, 403, { error: "Verify your email address or phone number before continuing." });
    }

    const email = typeof user.email === "string" ? user.email.toLowerCase() : null;
    const phone = typeof user.phone === "string" ? user.phone : null;
    const fullName = user.user_metadata?.full_name;
    const safeName =
      typeof fullName === "string" && fullName.trim()
        ? fullName.trim().slice(0, 100)
        : null;
    const sql = neon(DATABASE_URL);
    await sql`
      INSERT INTO user_profiles (user_id, email, phone, full_name)
      VALUES (${user.id}, ${email}, ${phone}, ${safeName})
      ON CONFLICT (user_id) DO UPDATE SET
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        full_name = COALESCE(EXCLUDED.full_name, user_profiles.full_name),
        updated_at = NOW()
    `;

    return json(response, 200, { saved: true });
  } catch {
    return json(response, 500, { error: "Your account was verified, but its profile could not be saved." });
  }
}
