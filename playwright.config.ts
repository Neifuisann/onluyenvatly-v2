import { defineConfig, devices } from "@playwright/test";
import {
  FAKE_GEMINI_KEY,
  FAKE_GEMINI_MODEL,
  FAKE_GEMINI_PORT,
  FAKE_GEMINI_URL,
  FAKE_SOLVER_KEY,
  FAKE_SOLVER_MODEL,
} from "./tests/e2e/fake-gemini";
import {
  FAKE_STORAGE_KEY,
  FAKE_STORAGE_PORT,
  FAKE_STORAGE_URL,
} from "./tests/e2e/fake-storage";

const PORT = Number(process.env.PORT ?? 3000);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // 360 px Android is the primary target (07).
    {
      name: "mobile",
      use: { ...devices["Galaxy S9+"], viewport: { width: 360, height: 740 } },
    },
    // By hand, before a release (11 §4): `E2E_ALL_BROWSERS=1 pnpm e2e --project firefox`.
    ...(process.env.E2E_ALL_BROWSERS
      ? [
          { name: "firefox", use: { ...devices["Desktop Firefox"] } },
          { name: "webkit", use: { ...devices["iPhone 13"] } },
        ]
      : []),
  ],
  ...(!process.env.E2E_BASE_URL && {
    webServer: [
      // Supabase Storage stand-in for image uploads (S5-05).
      {
        command: "node tests/e2e/fake-storage.ts",
        url: `${FAKE_STORAGE_URL}/health`,
        reuseExistingServer: !process.env.CI,
        env: { FAKE_STORAGE_PORT: String(FAKE_STORAGE_PORT) },
      },
      // Gemini stand-in for AI explanations (S7-02).
      {
        command: "node tests/e2e/fake-gemini.ts",
        url: `${FAKE_GEMINI_URL}/health`,
        reuseExistingServer: !process.env.CI,
        env: { FAKE_GEMINI_PORT: String(FAKE_GEMINI_PORT) },
      },
      {
        command: `pnpm start --port ${PORT}`,
        url: `${baseURL}/api/health`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        // Signed uploads go to the stand-in; the build inlines the matching
        // NEXT_PUBLIC_MEDIA_BASE_URL (ci.yml, .env.example). Gemini calls go
        // to its stand-in (these override .env.local).
        env: {
          SUPABASE_URL: FAKE_STORAGE_URL,
          SUPABASE_SERVICE_ROLE_KEY: FAKE_STORAGE_KEY,
          GEMINI_API_KEY: FAKE_GEMINI_KEY,
          GEMINI_MODEL_TEXT: FAKE_GEMINI_MODEL,
          GEMINI_MODEL_IMPORT: FAKE_GEMINI_MODEL,
          GEMINI_BASE_URL: FAKE_GEMINI_URL,
          SOLVER_API_URL: `${FAKE_GEMINI_URL}/v1`,
          SOLVER_API_KEY: FAKE_SOLVER_KEY,
          SOLVER_MODEL: FAKE_SOLVER_MODEL,
          AI_DAILY_BUDGET: "0",
        },
      },
    ],
  }),
});
