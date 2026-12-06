// Sites allowed to call these functions from a browser.
// SITE_URL is a comma-separated list, e.g. "https://redesignlca.com,https://www.redesignlca.com".
const configured = (Deno.env.get("SITE_URL") ?? "")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

export const siteUrl = configured[0] ?? "http://localhost:8080";

export const allowedOrigins = [...configured];

// For local development, also allow localhost
if (Deno.env.get("ENVIRONMENT") === "development" || configured.length === 0) {
  allowedOrigins.push("http://localhost:8080", "http://localhost:5173", "http://localhost:3000");
}
