// components/MetaGeneratorTab.tsx
"use client";

import React, { useState } from "react";

export default function MetaGeneratorTab() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any[] | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string>("");

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setPreview(null);
    setDownloadUrl(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (customPrompt && customPrompt.trim().length > 0) {
        formData.append("customPrompt", customPrompt.trim());
      }

      const res = await fetch("/api/generate-meta", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        try {
          const err = await res.json();
          throw new Error(err?.error || "Failed to process file");
        } catch {
          throw new Error("Failed to process file");
        }
      }

      const data = await res.json();
      setPreview(data.preview || []);
      setDownloadUrl(data.downloadUrl || null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Custom prompt */}
      <div className="space-y-2">
        <label className="block text-sm font-medium">Optional custom prompt</label>
        <textarea
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder="e.g., Write in a modern minimal brand voice. Keep title under 55 chars and description under 150 chars with key benefits."
          className="w-full min-h-[80px] p-2 border rounded"
        />
      </div>
      {/* File input */}
      <input
        type="file"
        accept=".xlsx,.xls,.csv"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      {/* Upload button */}
      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="px-4 py-2 rounded-2xl bg-black text-white disabled:opacity-50"
      >
        {loading ? "Processing..." : "Upload & Generate Meta"}
      </button>

      {/* Error message */}
      {error && <p className="text-red-600 text-sm">{error}</p>}

      {/* Preview */}
      {preview && preview.length > 0 && (
        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-2">Preview (first 5 rows)</h3>
          <table className="w-full text-sm border">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1">Handle</th>
                <th className="border px-2 py-1">Product Name</th>
                <th className="border px-2 py-1">Meta Title</th>
                <th className="border px-2 py-1">Meta Description</th>
              </tr>
            </thead>
            <tbody>
              {preview.map((row, idx) => (
                <tr key={idx}>
                  <td className="border px-2 py-1">{row.handle}</td>
                  <td className="border px-2 py-1">{row.name}</td>
                  <td className="border px-2 py-1">{row.metaTitle}</td>
                  <td className="border px-2 py-1">{row.metaDescription}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Download link */}
      {downloadUrl && (
        <a
          href={downloadUrl}
          download
          className="inline-block mt-4 px-4 py-2 rounded-2xl bg-green-600 text-white"
        >
          Download Excel
        </a>
      )}
    </div>
  );
}