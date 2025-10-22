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
    <div className="space-y-6">
      {/* Options */}
      <div className="rounded-2xl border p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={exportExcel} onChange={(e) => setExportExcel(e.target.checked)} />
            Excel export
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={exportZip} onChange={(e) => setExportZip(e.target.checked)} />
            ZIP export (rename by AI title)
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={excelThumbnails}
              onChange={(e) => setExcelThumbnails(e.target.checked)}
              disabled={!exportExcel}
            />
            Show thumbnails in Excel (PNG/JPEG)
          </label>
        </div>
        <p className="text-xs text-gray-500">
          Excel columns: Image/Filename, Title, Alt/Description. ZIP keeps original image quality and uses SEO-friendly filenames.
        </p>
      </div>

      {/* File input */}
      <input
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.gif"
        multiple
        onChange={handleFilePick}
        className="block w-full cursor-pointer rounded-lg border p-2"
      />

      {/* Selected count + progress */}
      <div className="flex items-center gap-3 text-sm">
        <span className="text-gray-700">
          {files.length} file{files.length === 1 ? "" : "s"} selected
        </span>
        {loading && <span className="text-gray-500">• Uploading: {progress}%</span>}
      </div>

      {/* Progress bar */}
      {loading && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div className="h-2 bg-black transition-all" style={{ width: `${progress}%` }} />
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

      {/* Analyze */}
      <button
        onClick={handleAnalyze}
        disabled={!canSubmit}
        className="rounded-2xl bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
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
                className="inline-block rounded-2xl bg-green-600 px-4 py-2 text-sm font-medium text-white"
              >
                Download Excel
              </a>
            )}
            {zipUrl && (
              <a
                href={zipUrl}
                download
                className="inline-block rounded-2xl bg-blue-600 px-4 py-2 text-sm font-medium text-white"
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
