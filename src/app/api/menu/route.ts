import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { put, list } from "@vercel/blob";
import { EMPTY_MENU_OVERRIDES, MenuOverridesState } from "@/data/menu-overrides";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const BLOB_NAME = "cafe7-menu-overrides.json";
const DATA_FILE = path.join(process.cwd(), "src", "data", "menu-overrides.json");

async function readFromBlob(): Promise<MenuOverridesState | null> {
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
      return {
        overrides: json.overrides || {},
        deletedIds: Array.isArray(json.deletedIds) ? json.deletedIds : [],
        customItems: Array.isArray(json.customItems) ? json.customItems : [],
        customCategories: Array.isArray(json.customCategories) ? json.customCategories : [],
      };
    }
  } catch (err) {
    console.warn("Blob read menu overrides error:", err);
  }
  return null;
}

async function writeToBlob(state: MenuOverridesState): Promise<boolean> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return false;
  try {
    await put(BLOB_NAME, JSON.stringify(state), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      cacheControlMaxAge: 0,
    });
    return true;
  } catch (err) {
    console.error("Blob write menu overrides error:", err);
    return false;
  }
}

function readLocalMenuState(): MenuOverridesState {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, "utf-8");
      const json = JSON.parse(raw || "{}");
      return {
        overrides: json.overrides || {},
        deletedIds: Array.isArray(json.deletedIds) ? json.deletedIds : [],
        customItems: Array.isArray(json.customItems) ? json.customItems : [],
        customCategories: Array.isArray(json.customCategories) ? json.customCategories : [],
      };
    }
  } catch {
    // ignore
  }
  return EMPTY_MENU_OVERRIDES;
}

export async function GET() {
  const fromBlob = await readFromBlob();
  if (fromBlob) return NextResponse.json(fromBlob);
  return NextResponse.json(readLocalMenuState());
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const state: MenuOverridesState = {
      overrides: body.overrides && typeof body.overrides === "object" ? body.overrides : {},
      deletedIds: Array.isArray(body.deletedIds) ? body.deletedIds : [],
      customItems: Array.isArray(body.customItems) ? body.customItems : [],
      customCategories: Array.isArray(body.customCategories) ? body.customCategories : [],
    };

    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf-8");
    } catch {
      // read-only serverless fs
    }

    await writeToBlob(state);

    return NextResponse.json({ success: true, state });
  } catch (err) {
    console.error("PUT /api/menu failed:", err);
    return NextResponse.json({ error: "Invalid menu update payload" }, { status: 400 });
  }
}
