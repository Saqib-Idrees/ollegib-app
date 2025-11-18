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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setError(null);
    setPreview(null);
    setDownloadUrl(null);
  };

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
    <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Generate Meta-Titles & Descriptions</h1>
        <p className="mt-2 text-sm text-gray-600">Create SEO-optimized meta tags for your products</p>
      </div>

      {/* Custom prompt */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Optional custom prompt</label>
        <textarea
          value={customPrompt}
          onChange={(e) => setCustomPrompt(e.target.value)}
          placeholder="e.g., Write in a modern minimal brand voice. Keep title under 55 chars and description under 150 chars with key benefits."
          className="w-full min-h-[80px] rounded-lg border border-gray-300 bg-white p-3 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
        />
      </div>

      {/* File input - Drop zone */}
      <div className="relative rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <div className="pointer-events-none">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100">
            <svg className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
            </svg>
          </div>
          <p className="text-base font-semibold text-gray-900">Drop your file here</p>
          <p className="mt-1 text-sm text-gray-500">or click to browse from your computer</p>
          <button className="mt-4 rounded-xl bg-purple-600 px-6 py-2.5 text-sm font-medium text-white">
            Choose File
          </button>
        </div>
      </div>

      {/* File status */}
      <div className="text-center text-sm text-gray-600">
        {file ? file.name : "No file chosen"}
      </div>

      {/* Format info badges */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
            <svg className="h-3 w-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-gray-600">Excel (.xlsx) format</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
            <svg className="h-3 w-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-gray-600">CSV (.csv) format</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
            <svg className="h-3 w-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-gray-600">Max 10MB file size</span>
        </div>
      </div>

      {/* Upload button */}
      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="w-full rounded-xl bg-gray-400 px-4 py-3 text-sm font-medium text-white disabled:opacity-50 enabled:bg-gray-500 enabled:hover:bg-gray-600"
      >
        {loading ? "Processing..." : "Upload & Generate Meta"}
      </button>

      {/* Error message */}
      {error && <p className="text-center text-sm text-red-600">{error}</p>}

      {/* Preview */}
      {preview && preview.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Preview (first 5 rows)</h3>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-900">Handle</th>
                  <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-900">Product Name</th>
                  <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-900">Meta Title</th>
                  <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-900">Meta Description</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((row, idx) => (
                  <tr key={idx} className="odd:bg-white even:bg-gray-50">
                    <td className="border-b border-gray-200 px-3 py-2 text-gray-700">{row.handle}</td>
                    <td className="border-b border-gray-200 px-3 py-2 text-gray-700">{row.name}</td>
                    <td className="border-b border-gray-200 px-3 py-2 text-gray-700">{row.metaTitle}</td>
                    <td className="border-b border-gray-200 px-3 py-2 text-gray-700">{row.metaDescription}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Download link */}
      {downloadUrl && (
        <div className="text-center">
          <a
            href={downloadUrl}
            download
            className="flex-1 bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 shadow-lg py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
          >
            Download Excel
          </a>
        </div>
      )}
    </div>
  );
}