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
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* File Upload Section */}
      <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-8">
        <div className="text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Upload your Excel or CSV file
          </h3>
          <p className="text-sm text-gray-600 mb-6">
            File should contain handles and descriptions columns
          </p>

          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors cursor-pointer"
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
                <span className="text-sm font-medium text-gray-900">
                  {file.name}
                </span>
              </div>
            ) : (
              <div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                  Choose File
                </button>
                <p className="text-sm text-gray-500 mt-2">
                  or drag and drop here
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center space-x-4 mt-4 text-xs text-gray-500">
            <span className="flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
              .xlsx
            </span>
            <span className="flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
              .csv
            </span>
            <span className="flex items-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-1"></span>
              Max 10MB
            </span>
          </div>
        </div>
      </div>

      {/* Processing Mode Section */}
{file && (
  <div className="bg-white rounded-lg border border-gray-200 p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">
      Choose Processing Mode
    </h3>

    {/* Standard Mode */}
    <div className="mb-4">
      <label className="flex items-start space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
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
            <span className="font-medium text-gray-900">Standard</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
              Recommended
            </span>
          </div>
          <p className="text-sm text-gray-600 mb-2">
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
      <label className="flex items-start space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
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
            <span className="font-medium text-gray-900">Advanced</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
              Customizable
            </span>
          </div>
          <p className="text-sm text-gray-600 mb-2">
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
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* If you already have these states/handlers, replace inputs below with your controlled components */}
            <div className="md:col-span-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Prompt (optional)
              </label>
              <textarea
                placeholder="e.g., Rewrite in a playful, witty tone focusing on comfort and versatility. Keep it under 120 characters."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
                If provided, this prompt will guide all rewrites.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand Voice
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Character Limit
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                SEO Keywords
              </label>
              <input
                type="text"
                placeholder="keyword1, keyword2, keyword3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
              <p className="text-xs text-gray-500 mt-1">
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
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
          {error && (
            <div className="text-center text-red-600 text-sm">{error}</div>
          )}

          {!loading && !downloadUrl && (
            <button
              onClick={handleUpload}
              disabled={!file}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
            >
              <Upload className="h-5 w-5" />
              <span>Start Enhancement</span>
            </button>
          )}

          {loading && (
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
              <p className="text-sm text-gray-600">Processing your file...</p>
            </div>
          )}

          {preview && preview.length > 0 && (
            <div className="border rounded-lg p-4 overflow-auto">
              <h3 className="font-semibold mb-2">Preview (first 5 rows)</h3>
              <table className="w-full text-sm border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border px-2 py-1">Handle</th>
                    <th className="border px-2 py-1">Original</th>
                    <th className="border px-2 py-1">Improved</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, idx) => (
                    <tr key={idx}>
                      <td className="border px-2 py-1">{row.handle}</td>
                      <td className="border px-2 py-1">{row.original}</td>
                      <td className="border px-2 py-1">{row.improved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {downloadUrl && (
            <div className="text-center space-y-3">
              <div className="flex items-center justify-center space-x-2 text-green-600 mb-2">
                <CheckCircle className="h-6 w-6" />
                <span className="font-medium">
                  File processed successfully!
                </span>
              </div>
              <div className="flex space-x-3">
                <a
                  href={downloadUrl}
                  download
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Download File</span>
                </a>
                <button
                  onClick={resetUpload}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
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
