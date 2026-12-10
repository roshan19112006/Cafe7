import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { put, list } from "@vercel/blob";
import { DEFAULT_STORE_HOURS, StoreHoursSettings } from "@/data/settings";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const BLOB_NAME = "cafe7-settings.json";
const DATA_FILE = path.join(process.cwd(), "src", "data", "settings.json");

async function readFromBlob(): Promise<StoreHoursSettings | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: BLOB_NAME });
    const target = blobs.find((b) => b.pathname === BLOB_NAME) || blobs[0];
    if (!target) return null;
    const res = await fetch(`${target.url}?t=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });
    if (res.ok) {
      const json = await res.json();
      return { ...DEFAULT_STORE_HOURS, ...json };
    }
  } catch (err) {
    console.warn("Blob read settings error:", err);
  }
  return null;
}

async function writeToBlob(settings: StoreHoursSettings): Promise<boolean> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return false;
  try {
    await put(BLOB_NAME, JSON.stringify(settings), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    });
    return true;
  } catch (err) {
    console.error("Blob write settings error:", err);
    return false;
  }
}

function readLocalSettings(): StoreHoursSettings {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      return { ...DEFAULT_STORE_HOURS, ...JSON.parse(raw || "{}") };
    }
  } catch {
    // ignore
  }
  return DEFAULT_STORE_HOURS;
}

export async function GET() {
  const fromBlob = await readFromBlob();
  if (fromBlob) return NextResponse.json(fromBlob);
  return NextResponse.json(readLocalSettings());
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const updated: StoreHoursSettings = {
      daysLabel: String(body.daysLabel || DEFAULT_STORE_HOURS.daysLabel).trim(),
      regularHours: String(body.regularHours || DEFAULT_STORE_HOURS.regularHours).trim(),
      weekendDaysLabel: String(
        body.weekendDaysLabel ?? DEFAULT_STORE_HOURS.weekendDaysLabel
      ).trim(),
      weekendHours: String(body.weekendHours ?? DEFAULT_STORE_HOURS.weekendHours).trim(),
      statusMode: ["regular", "extended", "early-close", "closed"].includes(body.statusMode)
        ? body.statusMode
        : "regular",
      specialNotice: String(body.specialNotice || "").trim(),
      updatedAt: new Date().toISOString(),
    };

    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(updated, null, 2), "utf-8");
    } catch {
      // read-only fs on Vercel serverless
    }

    await writeToBlob(updated);

    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    console.error("PUT /api/settings failed:", err);
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }
}
