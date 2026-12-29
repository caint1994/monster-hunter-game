import { createHandler } from "./service.mjs";

// Stripe authenticates with its signature. Browser requests are separately
// verified by Supabase Auth and the tester allowlist in the handler.
const env = (name: string) => Deno.env.get(name) ?? "";
const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY") ||
  JSON.parse(env("SUPABASE_SECRET_KEYS") || "{}").default;
Deno.serve(createHandler({
  supabase: env("SUPABASE_URL"),
  serviceKey,
  key: env("SCANBORN_STRIPE_TEST_KEY"),
  secret: env("SCANBORN_STRIPE_TEST_WEBHOOK_SECRET"),
  testers: env("SCANBORN_STRIPE_TESTERS").split(",").map(id => id.trim().toLowerCase()),
  fetch: globalThis.fetch,
}));
