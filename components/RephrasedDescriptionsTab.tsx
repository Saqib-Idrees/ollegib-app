"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  CheckCircle,
  Clock,
  FileSpreadsheet,
  Download,
  AlertCircle,
} from "lucide-react";

export default function RephrasedDescriptionsTab() {
  const [file, setFile] = useState<File | null>(null);
  const [mode, setMode] = useState<"standard" | "advanced">("standard");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any[] | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setPreview(null);
    setDownloadUrl(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("mode", mode);

      const res = await fetch("/api/rephrase-excel", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to process file");

      const data = await res.json();
      setPreview(data.preview || []);
      setDownloadUrl(data.downloadUrl || null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) setFile(droppedFile);
  };

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
  };

  const resetUpload = () => {
    setFile(null);
    setPreview(null);
    setDownloadUrl(null);
    setError(null);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-8 max-w-3xl mx-auto">
    <div className="text-center mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Your File</h2>
      <p className="text-gray-600">Import Excel or CSV file with handles and descriptions</p>
    </div>
      {/* File Upload Section */}
      <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-[#7a00f6] hover:bg-purple-50/50 transition-all duration-200 mb-6">
        <div className="text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Drag or drop your file here
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
            File should contain handles and descriptions columns
          </p>

          <div
            // className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 hover:border-blue-400 dark:hover:border-blue-500 transition-colors cursor-pointer"
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".xlsx,.csv"
              onChange={(e) =>
                e.target.files?.[0] && handleFileSelect(e.target.files[0])
              }
            />

            {file ? (
              <div className="flex items-center justify-center space-x-2">
                <FileSpreadsheet className="h-8 w-8 text-green-500" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {file.name}
                </span>
              </div>
            ) : (
              <div>
                <button className="px-6 py-3 bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 shadow-lg">
                  Choose File
                </button>
                {/* <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  or drag and drop here
                </p> */}
              </div>
            )}
          </div>

          {/* Requirements */}
      <div className="flex flex-wrap justify-center gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">✓</div>
          Excel (.xlsx) format
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">✓</div>
          CSV (.csv) format
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="w-5 h-5 rounded-full bg-green-500 text-white flex items-center justify-center text-xs">✓</div>
          Max 10MB file size
        </div>
      </div>
        </div>
      </div>

      {/* Processing Mode Section */}
{file && (
  <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 p-6  mb-6">
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
      Choose Processing Mode
    </h3>

    {/* Standard Mode */}
    <div className="mb-4">
      <label className="flex items-start space-x-3 p-4 border dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
        <input
          type="radio"
          name="processingMode"
          value="standard"
          checked={mode === "standard"}
          onChange={() => setMode("standard")}
          className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
        />
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-gray-900 dark:text-white">Standard</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
              Recommended
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            AI rewrites descriptions while preserving your brand tone, character length, and overall feel.
            Ideal for quick enhancement without custom settings.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center">
              <Clock className="h-3 w-3 mr-1" />
              Faster processing
            </span>
            <span className="flex items-center">
              <CheckCircle className="h-3 w-3 mr-1" />
              Preserves brand voice
            </span>
          </div>
        </div>
      </label>
    </div>

    {/* Advanced Mode */}
    <div className="mb-1">
      <label className="flex items-start space-x-3 p-4 border dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
        <input
          type="radio"
          name="processingMode"
          value="advanced"
          checked={mode === "advanced"}
          onChange={() => setMode("advanced")}
          className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
        />
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-medium text-gray-900 dark:text-white">Advanced</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
              Customizable
            </span>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
            Full control over brand voice, character limits, and SEO keywords—perfect for precise branding and optimization.
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center">
              <CheckCircle className="h-3 w-3 mr-1" />
              Full customization
            </span>
            <span className="flex items-center">
              <CheckCircle className="h-3 w-3 mr-1" />
              SEO optimization
            </span>
          </div>
        </div>
      </label>

      {/* Advanced Options (UI only — hook up to your existing state if you have it) */}
      {mode === "advanced" && (
        <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* If you already have these states/handlers, replace inputs below with your controlled components */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Custom Prompt (optional)
              </label>
              <textarea
                placeholder="e.g., Rewrite in a playful, witty tone focusing on comfort and versatility. Keep it under 120 characters."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                If provided, this prompt will guide all rewrites.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Brand Voice
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                defaultValue=""
              >
                <option value="">Select brand voice...</option>
                <option value="friendly">Friendly & Approachable</option>
                <option value="professional">Professional & Formal</option>
                <option value="funny">Funny & Playful</option>
                <option value="persuasive">Persuasive & Sales-oriented</option>
                <option value="luxury">Luxury & Premium</option>
                <option value="casual">Casual & Conversational</option>
                <option value="technical">Technical & Detailed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Character Limit
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                defaultValue=""
              >
                <option value="">No limit</option>
                <option value="100">100 characters</option>
                <option value="125">125 characters</option>
                <option value="150">150 characters</option>
                <option value="200">200 characters</option>
                <option value="250">250 characters</option>
                <option value="300">300 characters</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                SEO Keywords
              </label>
              <input
                type="text"
                placeholder="keyword1, keyword2, keyword3"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Comma-separated keywords to include.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
)}

      {/* Upload Action & Status */}
      {file && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-600 p-6 space-y-4">
          {error && (
            <div className="text-center text-red-600 dark:text-red-400 text-sm">{error}</div>
          )}

          {!loading && !downloadUrl && (
            <button
              onClick={handleUpload}
              disabled={!file}
              className="w-full bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 shadow-lg py-3 px-4 transition-colors flex items-center justify-center space-x-2"
              >
              <Upload className="h-5 w-5" />
              <span>Start Enhancement</span>
            </button>
          )}

          {loading && (
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Processing your file...</p>
            </div>
          )}

          {/* {preview && preview.length > 0 && (
            <div className="border dark:border-gray-600 rounded-lg p-4 overflow-auto">
              <h3 className="font-semibold mb-2 dark:text-white">Preview (first 5 rows)</h3>
              <table className="w-full text-sm border dark:border-gray-600">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700">
                    <th className="border dark:border-gray-600 px-2 py-1 dark:text-white">Handle</th>
                    <th className="border dark:border-gray-600 px-2 py-1 dark:text-white">Original</th>
                    <th className="border dark:border-gray-600 px-2 py-1 dark:text-white">Improved</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, idx) => (
                    <tr key={idx}>
                      <td className="border dark:border-gray-600 px-2 py-1 dark:text-white">{row.handle}</td>
                      <td className="border dark:border-gray-600 px-2 py-1 dark:text-white">{row.original}</td>
                      <td className="border dark:border-gray-600 px-2 py-1 dark:text-white">{row.improved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )} */}

          {downloadUrl && (
            <div className="text-center space-y-3">
              <div className="flex items-center justify-center space-x-2 text-green-700 mb-2">
                <CheckCircle className="h-6 w-6" />
                <span className="font-medium">
                  File processed successfully!
                </span>
              </div>
              <div className="flex space-x-3">
                <a
                  href={downloadUrl}
                  download
                  className="flex-1 bg-gradient-to-r from-[#b100fd] to-[#7a00f6] text-white rounded-lg font-medium cursor-pointer hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 shadow-lg py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Download File</span>
                </a>
                <button
                  onClick={resetUpload}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 dark:bg-gray-700 rounded-lg hover:from-[#7a00f6] hover:to-[#4200d5] transition-all duration-200 transition-colors"
                >
                  Upload Another
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
