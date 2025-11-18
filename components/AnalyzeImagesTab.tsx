// components/AnalyzeImagesTab.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";

type ApiRow = {
  index: number;
  originalName: string;
  seoFilename: string;
  title: string;
  description: string;
  mime: string;
};

export default function AnalyzeImagesTab() {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ApiRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [excelUrl, setExcelUrl] = useState<string | null>(null);
  const [zipUrl, setZipUrl] = useState<string | null>(null);

  const [exportExcel, setExportExcel] = useState(true);
  const [exportZip, setExportZip] = useState(false);
  const [excelThumbnails, setExcelThumbnails] = useState(true);

  const canSubmit = useMemo(() => files.length > 0 && !loading, [files, loading]);

  useEffect(() => {
    return () => previews.forEach((u) => URL.revokeObjectURL(u));
  }, [previews]);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files || []);
    previews.forEach((u) => URL.revokeObjectURL(u));
    const nextPreviews = picked.map((f) => URL.createObjectURL(f));
    setFiles(picked);
    setPreviews(nextPreviews);
    setResults([]);
    setExcelUrl(null);
    setZipUrl(null);
    setError(null);
    setProgress(0);
  };

  const handleAnalyze = async () => {
    if (files.length === 0) return;
    setLoading(true);
    setError(null);
    setResults([]);
    setExcelUrl(null);
    setZipUrl(null);
    setProgress(0);

    try {
      const form = new FormData();
      files.forEach((f) => form.append("files", f));
      form.append("exportExcel", String(exportExcel));
      form.append("exportZip", String(exportZip));
      form.append("excelThumbnails", String(excelThumbnails));

      const res = await new Promise<Response>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/analyze-images");
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onreadystatechange = () => {
          if (xhr.readyState === XMLHttpRequest.DONE) {
            const ok = xhr.status >= 200 && xhr.status < 300;
            const response = new Response(xhr.responseText ?? "", {
              status: xhr.status,
              statusText: xhr.statusText,
              headers: { "Content-Type": xhr.getResponseHeader("Content-Type") || "application/json" },
            });
            ok ? resolve(response) : reject(response);
          }
        };
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(form);
      }).catch(async (r: any) => {
        if (r instanceof Response) {
          try {
            const j = await r.json();
            throw new Error(j?.error || `Failed (${r.status})`);
          } catch {
            throw new Error(`Failed (${r.status})`);
          }
        }
        throw r;
      });

      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j?.error || "Request failed");
      }

      const data = (await res.json()) as {
        ok: boolean;
        count: number;
        results: ApiRow[];
        excelUrl: string | null;
        zipUrl: string | null;
      };

      setResults(data.results || []);
      setExcelUrl(data.excelUrl);
      setZipUrl(data.zipUrl);
      setProgress(100);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Analyze Product Images</h1>
        <p className="mt-2 text-sm text-gray-600">Upload images to extract AI-powered insights and descriptions</p>
      </div>

      {/* Options */}
      <div className="space-y-3">
  <label className="flex items-center gap-2 text-sm text-gray-700">
    <input
      type="checkbox"
      checked={exportExcel}
      onChange={(e) => setExportExcel(e.target.checked)}
      className="h-4 w-4 rounded border-gray-300 accent-[#9333EA] focus:ring-0 cursor-pointer"
    />
    Excel export
  </label>

  <label className="flex items-center gap-2 text-sm text-gray-700">
    <input
      type="checkbox"
      checked={exportZip}
      onChange={(e) => setExportZip(e.target.checked)}
      className="h-4 w-4 rounded border-gray-300 accent-[#9333EA] focus:ring-0 cursor-pointer"
    />
    ZIP export (rename by AI title)
  </label>

  <label className="flex items-center gap-2 text-sm text-gray-700">
    <input
      type="checkbox"
      checked={excelThumbnails}
      onChange={(e) => setExcelThumbnails(e.target.checked)}
      disabled={!exportExcel}
      className="h-4 w-4 rounded border-gray-300 accent-[#9333EA] focus:ring-0 cursor-pointer disabled:opacity-50"
    />
    Show thumbnails in Excel (PNG/JPEG)
  </label>

  <p className="text-xs text-gray-500">
    Excel columns: Image/Filename, Title, Alt/Description. ZIP keeps original image quality and uses SEO-friendly filenames.
  </p>
</div>

      {/* File input - Drop zone */}
      <div className="relative rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-12 text-center">
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif"
          multiple
          onChange={handleFilePick}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
        <div className="pointer-events-none">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-purple-100">
            <svg className="h-8 w-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-base font-semibold text-gray-900">Drop your images here</p>
          <p className="mt-1 text-sm text-gray-500">or click to browse from your computer</p>
          <button className="mt-4 rounded-xl bg-purple-600 px-6 py-2.5 text-sm font-medium text-white">
            Choose Files
          </button>
        </div>
      </div>

      {/* Selected count + progress */}
      <div className="text-center text-sm text-gray-600">
        {files.length} file{files.length === 1 ? "" : "s"} selected
        {loading && <span className="ml-2">• Uploading: {progress}%</span>}
      </div>

      {/* Progress bar */}
      {loading && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div className="h-2 bg-purple-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      {/* Gallery */}
      {previews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {previews.map((src, i) => (
            <div key={i} className="rounded-xl border p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={files[i]?.name || `image-${i + 1}`} className="h-28 w-full rounded-md object-cover" />
              <div className="mt-1 truncate text-xs text-gray-500">{files[i]?.name}</div>
            </div>
          ))}
        </div>
      )}

      {/* Format info badges */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
            <svg className="h-3 w-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-gray-600">JPG, PNG, WEBP</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
            <svg className="h-3 w-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-gray-600">Multiple images</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-100">
            <svg className="h-3 w-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <span className="text-gray-600">Max 10MB per file</span>
        </div>
      </div>

      {/* Analyze */}
      <button
        onClick={handleAnalyze}
        disabled={!canSubmit}
        className="w-full rounded-xl bg-gray-400 px-4 py-3 text-sm font-medium text-white disabled:opacity-50 enabled:bg-gray-500 enabled:hover:bg-gray-600"
      >
        {loading ? "Analyzing..." : "Analyze & Export"}
      </button>

      {/* Error */}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Preview table */}
      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Preview (AI Results)</h3>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">#</th>
                  <th className="px-3 py-2 text-left font-medium">SEO Filename</th>
                  <th className="px-3 py-2 text-left font-medium">Title</th>
                  <th className="px-3 py-2 text-left font-medium">Alt / Description</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.index} className="odd:bg-white even:bg-gray-50">
                    <td className="px-3 py-2 align-top text-gray-500">{r.index}</td>
                    <td className="px-3 py-2 align-top">{r.seoFilename}</td>
                    <td className="px-3 py-2 align-top">{r.title}</td>
                    <td className="px-3 py-2 align-top">{r.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Download buttons */}
          <div className="flex flex-wrap items-center gap-3">
            {excelUrl && (
              <a
                href={excelUrl}
                download
                className="inline-block bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 shadow-lg py-2 px-4 rounded-lg font-medium transition-colors items-center justify-center space-x-2"
              >
                Download Excel
              </a>
            )}
            {zipUrl && (
              <a
                href={zipUrl}
                download
                className="inline-block bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 shadow-lg py-2 px-4 rounded-lg font-medium transition-colors items-center justify-center space-x-2"
              >
                Download ZIP
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}