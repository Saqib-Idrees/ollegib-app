// lib/exportExcel.ts
import * as XLSX from "xlsx";

export type ExportRow = {
  handle: string;
  originalDescription?: string;
  improvedDescription?: string;
  imageAnalysis?: {
    name: string;
    alt: string;
    enrichedDescription: string;
  };
  meta?: {
    name: string;
    metaTitle: string;
    metaDescription: string;
  };
};

/**
 * Exports rows to Excel, automatically including fields depending on what's available.
 * @param rows Array of product rows with optional fields from each feature.
 * @param filename Output Excel filename (default: "output.xlsx").
 * @returns URL for download (blob object).
 */
export function exportToExcel(rows: ExportRow[], filename = "output.xlsx") {
  const sheetData = rows.map((r) => ({
    Handle: r.handle || "",
    "Original Description": r.originalDescription || "",
    "Improved Description": r.improvedDescription || "",
    "Generated Name": r.imageAnalysis?.name || "",
    "Image Alt Text": r.imageAnalysis?.alt || "",
    "Image-Based Description": r.imageAnalysis?.enrichedDescription || "",
    "Product Name": r.meta?.name || "",
    "Meta Title": r.meta?.metaTitle || "",
    "Meta Description": r.meta?.metaDescription || "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);

  return url;
}
