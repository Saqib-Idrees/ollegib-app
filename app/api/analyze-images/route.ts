// app/api/analyze-images/route.ts
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import fs from "node:fs";
import path from "node:path";
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { v4 as uuidv4 } from "uuid";

export const runtime = "nodejs";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type FileItem = {
  originalName: string;
  buffer: Buffer;
  mime: string;
  ext: string;
};

type AiRow = FileItem & {
  imageName: string;
  altText: string;
  seoBase: string;
  seoFilename: string;
};

function toBool(v: FormDataEntryValue | null, fallback = false) {
  const s = (typeof v === "string" ? v : "").toLowerCase().trim();
  if (s === "true") return true;
  if (s === "false") return false;
  return fallback;
}

function extFrom(file: File, fallbackMime = "application/octet-stream"): string {
  const nameExt = path.extname(file.name || "");
  if (nameExt) return nameExt;
  const mime = file.type || fallbackMime;
  if (mime.includes("png")) return ".png";
  if (mime.includes("jpeg") || mime.includes("jpg")) return ".jpg";
  if (mime.includes("webp")) return ".webp";
  if (mime.includes("gif")) return ".gif";
  return ".bin";
}

function sanitizeSeoBase(input: string): string {
  let s = (input || "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  if (!s) s = "image";
  return s.replace(/\s+/g, "_");
}

function uniqueSeoFilename(base: string, ext: string, used: Set<string>): string {
  const lowerKey = (name: string) => `${name}${ext}`.toLowerCase();
  let candidate = base;
  let n = 1;
  while (used.has(lowerKey(candidate))) {
    candidate = `${base}_${n++}`;
  }
  used.add(lowerKey(candidate));
  return `${candidate}${ext}`;
}

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();

    const exportExcel = toBool(form.get("exportExcel"), true);
    const exportZip = toBool(form.get("exportZip"), false);
    const excelThumbnails = toBool(form.get("excelThumbnails"), true);

    const files = form.getAll("files") as File[];
    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No images provided" }, { status: 400 });
    }

    // Read uploaded files
    const rawItems: FileItem[] = [];
    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const mime = file.type || "application/octet-stream";
      const ext = extFrom(file);
      rawItems.push({
        originalName: file.name || `image${rawItems.length + 1}${ext}`,
        buffer,
        mime,
        ext,
      });
    }

    // Analyze each image with OpenAI
    const results: AiRow[] = [];
    for (const item of rawItems) {
      const base64 = item.buffer.toString("base64");
      const dataUrl = `data:${item.mime};base64,${base64}`;

      const systemPrompt = `
        You are an ecommerce content specialist.
        Avoid marketing fluff and repeated adjectives like "elegant", "premium", or "luxury".
        For each product image, create:
        1) "imageName": a concise, descriptive product name (≤60 chars, no quotes/emojis). Focus on material, color, type, model.
        2) "altText": a short alt text (≤125 chars) describing what the image shows — clear, factual, no sales language.
        Return STRICT JSON:
        { "imageName": string, "altText": string }
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.4,
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "text", text: "Analyze this product image:" },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          } as any,
        ],
        response_format: { type: "json_object" } as any,
      });

      const raw = response.choices[0]?.message?.content || "{}";
      let parsed: any = {};
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = { imageName: "", altText: "" };
      }

      // Validation & fallback
      let imageName = (parsed.imageName || "").toString().trim();
      if (!imageName) imageName = "Unnamed Image";
      let altText = (parsed.altText || "").toString().trim();
      if (altText.length > 125) altText = altText.slice(0, 125).trim();
      if (!altText) altText = "Product image";

      results.push({
        ...item,
        imageName,
        altText,
        seoBase: sanitizeSeoBase(imageName || altText),
        seoFilename: "",
      });
    }

    // Ensure unique filenames
    const used = new Set<string>();
    for (const r of results) {
      const base = r.seoBase || "image";
      r.seoFilename = uniqueSeoFilename(base, r.ext, used);
    }

    // Output directory
    const outDir = path.join(process.cwd(), "public", "downloads");
    await fs.promises.mkdir(outDir, { recursive: true });

    // Build Excel
    let excelUrl: string | null = null;
    if (exportExcel) {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Images");

      sheet.addRow([
        excelThumbnails ? "IMAGE (thumb)" : "FILENAME",
        "IMAGE NAME",
        "ALT TEXT (≤125)",
      ]);
      const header = sheet.getRow(1);
      header.font = { bold: true };
      header.height = 24;

      sheet.getColumn(1).width = excelThumbnails ? 22 : 45;
      sheet.getColumn(2).width = 40;
      sheet.getColumn(3).width = 90;

      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        const rowNumber = i + 2;

        if (
          excelThumbnails &&
          (r.mime.toLowerCase().includes("png") ||
            r.mime.toLowerCase().includes("jpeg") ||
            r.mime.toLowerCase().includes("jpg"))
        ) {
          sheet.addRow(["", r.imageName, r.altText]);
          sheet.getRow(rowNumber).height = 95;
          const ext = r.mime.toLowerCase().includes("png") ? "png" : "jpeg";
          const imageId = workbook.addImage({
            buffer: r.buffer as any,
            extension: ext as "png" | "jpeg",
          });
          sheet.addImage(imageId, {
            tl: { col: 0, row: rowNumber - 1 },
            ext: { width: 120, height: 120 },
            editAs: "oneCell",
          });
        } else {
          sheet.addRow([r.seoFilename, r.imageName, r.altText]);
          sheet.getRow(rowNumber).height = 22;
        }
      }

      const excelName = `images-${uuidv4()}.xlsx`;
      const excelPath = path.join(outDir, excelName);
      const wbBuffer = await workbook.xlsx.writeBuffer();
      await fs.promises.writeFile(excelPath, Buffer.from(wbBuffer));
      excelUrl = `/downloads/${excelName}`;
    }

    // Build ZIP
    let zipUrl: string | null = null;
    if (exportZip) {
      const zip = new JSZip();
      for (const r of results) {
        zip.file(r.seoFilename, r.buffer);
      }
      const zipBuffer = await zip.generateAsync({
        type: "nodebuffer",
        compression: "STORE",
      });
      const zipName = `images-${uuidv4()}.zip`;
      const zipPath = path.join(outDir, zipName);
      await fs.promises.writeFile(zipPath, zipBuffer);
      zipUrl = `/downloads/${zipName}`;
    }

    return NextResponse.json({
      ok: true,
      count: results.length,
      results: results.map((r, i) => ({
        index: i + 1,
        originalName: r.originalName,
        seoFilename: r.seoFilename,
        imageName: r.imageName,
        altText: r.altText,
        mime: r.mime,
      })),
      excelUrl,
      zipUrl,
    });
  } catch (err) {
    console.error("analyze-images error", err);
    return NextResponse.json({ error: "Image analysis failed" }, { status: 500 });
  }
}
