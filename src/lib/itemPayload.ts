/**
 * SBA Portal
 * Parses the admin item-bank form (JSON from the inline editor or
 * multipart/form-data from the full "Item / Question Entry" page with
 * optional question / option images). Uploaded images go to
 * public/uploads/items/ with randomised file names.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { itemSchema, itemToDb } from "@/lib/itemSchema";

const FILE_FIELDS: Record<string, string> = {
  item_image: "itemImage",
  option_a_image: "optionAImage",
  option_b_image: "optionBImage",
  option_c_image: "optionCImage",
  option_d_image: "optionDImage",
};

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export type ItemPayloadResult =
  | { ok: true; data: ReturnType<typeof itemToDb> }
  | { ok: false; message: string };

export async function parseItemPayload(request: Request): Promise<ItemPayloadResult> {
  const contentType = request.headers.get("content-type") ?? "";
  let body: Record<string, unknown> = {};

  if (contentType.includes("multipart/form-data")) {
    const fd = await request.formData();
    for (const [key, value] of fd.entries()) {
      if (typeof value === "string") body[key] = value;
    }
    // The form names the select "itemType"; the schema field is "type"
    if (body.itemType !== undefined && body.type === undefined) body.type = body.itemType;
    body.isActive = fd.get("isActive") !== "false" && fd.get("isActive") !== "0";

    for (const [field, key] of Object.entries(FILE_FIELDS)) {
      const file = fd.get(field);
      if (file instanceof File && file.size > 0) {
        if (!file.type.startsWith("image/")) {
          return { ok: false, message: "Only image files can be uploaded for questions and options." };
        }
        if (file.size > MAX_IMAGE_BYTES) {
          return { ok: false, message: "Each image must be 2 MB or smaller." };
        }
        const dir = path.join(process.cwd(), "public", "uploads", "items");
        await mkdir(dir, { recursive: true });
        const rawExt = path.extname(file.name).toLowerCase();
        const ext = /^\.[a-z0-9]{1,6}$/.test(rawExt) ? rawExt : ".png";
        const name = Date.now() + "-" + randomBytes(6).toString("hex") + ext;
        await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
        body[key] = "/uploads/items/" + name;
      }
    }
  } else {
    const json = await request.json().catch(() => null);
    body = json && typeof json === "object" ? (json as Record<string, unknown>) : {};
    body.isActive = body.isActive !== false && body.isActive !== "false";
  }

  const parsed = itemSchema.safeParse(body);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  return { ok: true, data: itemToDb(parsed.data) };
}
