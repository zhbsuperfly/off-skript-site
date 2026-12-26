import { createSign } from "node:crypto";
import type { SheetTable } from "./types";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets.readonly";
const TABS = ["Leads", "Wins", "Weekly", "Channels"] as const;

export type SheetTab = (typeof TABS)[number];

interface ServiceAccount {
  email: string;
  privateKey: string;
  sheetId: string;
}

const readEnv = (name: string) => process.env[name]?.trim() ?? "";

export const readServiceAccount = (): ServiceAccount | null => {
  const email = readEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL");
  const privateKey = readEnv("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n");
  const sheetId = readEnv("PIPELINE_SHEET_ID");
  if (!email || !privateKey || !sheetId) {
    return null;
  }
  return { email, privateKey, sheetId };
};

export const fixtureModeEnabled = () => {
  const flag = readEnv("PIPELINE_USE_FIXTURE").toLowerCase();
  return flag === "1" || flag === "true" || flag === "yes";
};

const base64url = (input: Buffer | string) =>
  Buffer.from(input).toString("base64url");

const signJwt = (account: ServiceAccount) => {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64url(
    JSON.stringify({
      iss: account.email,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const signature = signer.sign(account.privateKey, "base64url");
  return `${header}.${claim}.${signature}`;
};

const getAccessToken = async (account: ServiceAccount) => {
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: signJwt(account),
  });
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!response.ok) {
    throw new Error(`Google token request failed (${response.status}).`);
  }
  const json = (await response.json()) as { access_token?: string };
  if (!json.access_token) {
    throw new Error("Google token response did not include an access token.");
  }
  return json.access_token;
};

const asTable = (values: unknown): SheetTable => {
  if (!Array.isArray(values)) {
    return [];
  }
  return values.map((row) =>
    Array.isArray(row) ? row.map((cell) => String(cell ?? "")) : [],
  );
};

export const fetchPipelineTables = async (account: ServiceAccount) => {
  const token = await getAccessToken(account);
  const params = new URLSearchParams();
  for (const tab of TABS) {
    params.append("ranges", tab);
  }
  params.set("majorDimension", "ROWS");
  params.set("valueRenderOption", "FORMATTED_VALUE");

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(account.sheetId)}/values:batchGet?${params}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    throw new Error(`Google Sheets read failed (${response.status}).`);
  }
  const json = (await response.json()) as {
    valueRanges?: Array<{ range?: string; values?: unknown }>;
  };

  const tables = {
    Leads: [] as SheetTable,
    Wins: [] as SheetTable,
    Weekly: [] as SheetTable,
    Channels: [] as SheetTable,
  };

  for (const [index, tab] of TABS.entries()) {
    tables[tab] = asTable(json.valueRanges?.[index]?.values);
  }

  return tables;
};
