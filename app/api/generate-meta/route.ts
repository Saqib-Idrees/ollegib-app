// app/api/generate-meta/route.ts
import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // 1. Parse Excel or CSV into JSON
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows: any[] = XLSX.utils.sheet_to_json(sheet);

    const products = rows.map((row) => ({
      handle: row.Handle || row.handle || "",
      name: row.Name || row.name || "",
      description: row.Description || row.description || "",
    }));

    // Debug: log the parsed products
    console.log("Parsed products:", products.slice(0, 3)); // Show first 3 products

    // 2. Generate meta fields with Groq API
    const results = [];
    for (const product of products) {
      const prompt = `Generate SEO meta title and description for this product. Be concise and avoid repetition.

Product: ${product.name}
Description: ${product.description}

Format your response exactly like this:
Meta Title: [60 chars max, compelling, includes product name]
Meta Description: [155 chars max, persuasive, highlights key benefits]

Guidelines:
- Keep titles under 60 characters
- Keep descriptions under 155 characters  
- Use the product name naturally
- Focus on key benefits and features
- Avoid repetitive words or phrases
- Make it compelling for search engines`;

      const completion = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.5,
      });

      const text = completion.choices[0]?.message?.content || "";
      let metaTitle = "";
      let metaDescription = "";

      // Debug: log the AI response for troubleshooting
      console.log(`AI Response for ${product.name}:`, text);

      // Improved parsing with multiple fallback strategies
      const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      
      // Try to find Meta Title and Meta Description with various patterns
      for (const line of lines) {
        if (line.match(/^Meta Title[:\-]?\s*(.+)/i)) {
          metaTitle = line.replace(/^Meta Title[:\-]?\s*/i, '').trim();
        } else if (line.match(/^Meta Description[:\-]?\s*(.+)/i)) {
          metaDescription = line.replace(/^Meta Description[:\-]?\s*/i, '').trim();
        }
      }

      // Fallback: if not found with patterns, use first two non-empty lines
      if (!metaTitle && lines.length > 0) {
        metaTitle = lines[0];
      }
      if (!metaDescription && lines.length > 1) {
        metaDescription = lines[1];
      }

      // Final fallback: use product name and description
      if (!metaTitle) {
        metaTitle = product.name || "Product";
      }
      if (!metaDescription) {
        metaDescription = product.description || "Quality product";
      }

      // Clean up and ensure character limits
      metaTitle = metaTitle.replace(/[\[\]]/g, '').substring(0, 60);
      metaDescription = metaDescription.replace(/[\[\]]/g, '').substring(0, 155);

      // Debug: log the final results
      console.log(`Final results for ${product.name}:`, { metaTitle, metaDescription });

      results.push({
        handle: product.handle,
        name: product.name,
        description: product.description,
        metaTitle,
        metaDescription,
      });
    }

    // 3. Build Excel file
    const sheetData = results.map((r) => ({
      Handle: r.handle,
      "Product Name": r.name,
      "Product Description": r.description,
      "Meta Title": r.metaTitle,
      "Meta Description": r.metaDescription,
    }));

    const newWorkbook = XLSX.utils.book_new();
    const newSheet = XLSX.utils.json_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Meta");

    const outDir = path.join(process.cwd(), "public", "downloads");
    await fs.promises.mkdir(outDir, { recursive: true });

    const filename = `meta-${uuidv4()}.xlsx`;
    const filePath = path.join(outDir, filename);

    // Use writeFileSync instead of writeFile for better error handling
    const excelBuffer = XLSX.write(newWorkbook, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(filePath, excelBuffer);

    // 4. Return preview + download URL
    return NextResponse.json({
      preview: results.slice(0, 5),
      downloadUrl: `/downloads/${filename}`,
    });
  } catch (err: any) {
    console.error("generate-meta error", err);
    return NextResponse.json({ error: "Meta generation failed" }, { status: 500 });
  }
}
