export interface ExcelRow {
  handle: string;
  description: string;
}

export interface ProcessedRow {
  id: number;
  handle: string;
  description_old: string;
  description_new: string | null;
  sessionId?: string | null;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  sessionId?: string;
  processedCount?: number;
}

export interface ExportResponse {
  success: boolean;
  message: string;
  data?: ProcessedRow[];
}

export interface ProcessingOptions {
  mode: 'standard' | 'advanced'
  brandVoice?: string
  characterLimit?: number | null
  seoKeywords?: string
  customPrompt?: string
}

export interface JobRow {
  handle: string
  originalDescription: string
  enhancedDescription?: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
}

export interface UploadStatus {
  status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error'
  progress?: number
  message?: string
  downloadUrl?: string
}

export interface JobProgress {
  status: 'processing' | 'completed' | 'failed'
  progress: number
  current: number
  total: number
  rows: JobRow[]
  processingOptions: ProcessingOptions
  downloadUrl?: string
  message?: string
}

export interface ProgressResponse {
  status: 'processing' | 'completed' | 'failed'
  progress: number
  current: number
  total: number
  downloadUrl?: string
  message?: string
}