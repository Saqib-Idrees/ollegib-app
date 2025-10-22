// 'use client'

// import { useState, useRef } from 'react'
// import { Upload, FileSpreadsheet, Download, Clock, CheckCircle, AlertCircle } from 'lucide-react'

// interface ProcessingOptions {
//   mode: 'standard' | 'advanced'
//   brandVoice?: string
//   characterLimit?: number | null
//   seoKeywords?: string
//   customPrompt?: string
// }

// interface UploadStatus {
//   status: 'idle' | 'uploading' | 'processing' | 'completed' | 'error'
//   progress?: number
//   message?: string
//   downloadUrl?: string
// }

// type LegacyProps = {
//   onUpload?: (file: File) => Promise<void>
//   isProcessing?: boolean
// }

// export default function FileUpload({ onUpload: _onUpload, isProcessing: _isProcessing }: LegacyProps = {}) {
//   const [file, setFile] = useState<File | null>(null)
//   const [processingOptions, setProcessingOptions] = useState<ProcessingOptions>({
//     mode: 'standard'
//   })
//   const [uploadStatus, setUploadStatus] = useState<UploadStatus>({ status: 'idle' })
//   const fileInputRef = useRef<HTMLInputElement>(null)

//   const handleFileSelect = (selectedFile: File) => {
//     setFile(selectedFile)
//     setUploadStatus({ status: 'idle' })
//   }

//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault()
//     const droppedFile = e.dataTransfer.files[0]
//     if (droppedFile && (droppedFile.name.endsWith('.xlsx') || droppedFile.name.endsWith('.csv'))) {
//       handleFileSelect(droppedFile)
//     }
//   }

//   const handleProcessingModeChange = (mode: 'standard' | 'advanced') => {
//     setProcessingOptions(prev => ({
//       ...prev,
//       mode,
//       // Reset advanced options when switching to standard
//       ...(mode === 'standard' && {
//         brandVoice: undefined,
//         characterLimit: undefined,
//         seoKeywords: undefined
//       })
//     }))
//   }

//   const startEnhancement = async () => {
//     if (!file) return

//     setUploadStatus({ status: 'uploading', message: 'Uploading file...' })

//     try {
//       const formData = new FormData()
//       formData.append('file', file)
//       formData.append('processingOptions', JSON.stringify(processingOptions))

//       const response = await fetch('/api/upload-and-process', {
//         method: 'POST',
//         body: formData,
//       })

//       if (!response.ok) {
//         throw new Error('Upload failed')
//       }

//       const result = await response.json()
      
//       // Start polling for progress
//       pollProgress(result.jobId)
//     } catch (error) {
//       setUploadStatus({ 
//         status: 'error', 
//         message: 'Upload failed. Please try again.' 
//       })
//     }
//   }

//   const pollProgress = async (jobId: string) => {
//     setUploadStatus({ status: 'processing', progress: 0, message: 'Processing descriptions...' })
    
//     const poll = async () => {
//       try {
//         const response = await fetch(`/api/progress/${jobId}`)
//         const data = await response.json()
        
//         if (data.status === 'completed') {
//           setUploadStatus({ 
//             status: 'completed', 
//             progress: 100, 
//             message: 'Processing completed!',
//             downloadUrl: data.downloadUrl 
//           })
//         } else if (data.status === 'error') {
//           setUploadStatus({ 
//             status: 'error', 
//             message: data.message || 'Processing failed' 
//           })
//         } else {
//           setUploadStatus({ 
//             status: 'processing', 
//             progress: data.progress,
//             message: `Processing ${data.current}/${data.total} descriptions...` 
//           })
//           setTimeout(poll, 1000)
//         }
//       } catch (error) {
//         setUploadStatus({ 
//           status: 'error', 
//           message: 'Failed to get progress updates' 
//         })
//       }
//     }
    
//     poll()
//   }

//   const downloadFile = () => {
//     if (uploadStatus.downloadUrl) {
//       const link = document.createElement('a')
//       link.href = uploadStatus.downloadUrl
//       link.download = `enhanced-${file?.name || 'descriptions.xlsx'}`
//       document.body.appendChild(link)
//       link.click()
//       document.body.removeChild(link)
//     }
//   }

//   const resetUpload = () => {
//     setFile(null)
//     setUploadStatus({ status: 'idle' })
//     setProcessingOptions({ mode: 'standard' })
//     if (fileInputRef.current) {
//       fileInputRef.current.value = ''
//     }
//   }

//   const getEstimatedTime = () => {
//     if (!file) return '0 minutes'
//     // Rough estimation based on file size and processing mode
//     const baseTime = Math.ceil((file.size / 1024 / 1024) * 2) // 2 minutes per MB
//     const modeMultiplier = processingOptions.mode === 'advanced' ? 1.5 : 1
//     return `${Math.max(1, Math.ceil(baseTime * modeMultiplier))} minute${Math.ceil(baseTime * modeMultiplier) > 1 ? 's' : ''}`
//   }

//   return (
//     <div className="max-w-4xl mx-auto p-6 space-y-6">
//       {/* File Upload Section */}
//       <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-8">
//         <div className="text-center">
//           <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
//           <h3 className="text-lg font-semibold text-gray-900 mb-2">
//             Upload your Excel or CSV file
//           </h3>
//           <p className="text-sm text-gray-600 mb-6">
//             File should contain handles and descriptions columns
//           </p>
          
//           <div 
//             className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors cursor-pointer"
//             onDrop={handleDrop}
//             onDragOver={(e) => e.preventDefault()}
//             onClick={() => fileInputRef.current?.click()}
//           >
//             <input
//               type="file"
//               ref={fileInputRef}
//               className="hidden"
//               accept=".xlsx,.csv"
//               onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
//             />
            
//             {file ? (
//               <div className="flex items-center justify-center space-x-2">
//                 <FileSpreadsheet className="h-8 w-8 text-green-500" />
//                 <span className="text-sm font-medium text-gray-900">{file.name}</span>
//               </div>
//             ) : (
//               <div>
//                 <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
//                   Choose File
//                 </button>
//                 <p className="text-sm text-gray-500 mt-2">or drag and drop here</p>
//               </div>
//             )}
//           </div>
          
//           <div className="flex items-center justify-center space-x-4 mt-4 text-xs text-gray-500">
//             <span className="flex items-center">
//               <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
//               .xlsx
//             </span>
//             <span className="flex items-center">
//               <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
//               .csv
//             </span>
//             <span className="flex items-center">
//               <span className="w-2 h-2 bg-blue-500 rounded-full mr-1"></span>
//               Max 10MB
//             </span>
//           </div>
//         </div>
//       </div>

//       {/* Processing Mode Section */}
//       {file && (
//         <div className="bg-white rounded-lg border border-gray-200 p-6">
//           <h3 className="text-lg font-semibold text-gray-900 mb-4">
//             Choose Processing Mode
//           </h3>
          
//           {/* Standard Mode */}
//           <div className="mb-4">
//             <label className="flex items-start space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
//               <input
//                 type="radio"
//                 name="processingMode"
//                 value="standard"
//                 checked={processingOptions.mode === 'standard'}
//                 onChange={() => handleProcessingModeChange('standard')}
//                 className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//               />
//               <div className="flex-1">
//                 <div className="flex items-center space-x-2 mb-1">
//                   <span className="font-medium text-gray-900">Standard</span>
//                   <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
//                     Recommended
//                   </span>
//                 </div>
//                 <p className="text-sm text-gray-600 mb-2">
//                   AI will rewrite descriptions maintaining the same brand tone, character length, and overall feel without customization. Perfect for quick enhancement while preserving your existing style.
//                 </p>
//                 <div className="flex items-center space-x-4 text-xs text-gray-500">
//                   <span className="flex items-center">
//                     <Clock className="h-3 w-3 mr-1" />
//                     Faster processing
//                   </span>
//                   <span className="flex items-center">
//                     <CheckCircle className="h-3 w-3 mr-1" />
//                     Preserves brand voice
//                   </span>
//                 </div>
//               </div>
//             </label>
//           </div>

//           {/* Advanced Mode */}
//           <div className="mb-4">
//             <label className="flex items-start space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
//               <input
//                 type="radio"
//                 name="processingMode"
//                 value="advanced"
//                 checked={processingOptions.mode === 'advanced'}
//                 onChange={() => handleProcessingModeChange('advanced')}
//                 className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//               />
//               <div className="flex-1">
//                 <div className="flex items-center space-x-2 mb-1">
//                   <span className="font-medium text-gray-900">Advanced</span>
//                   <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
//                     Customizable
//                   </span>
//                 </div>
//                 <p className="text-sm text-gray-600 mb-2">
//                   Full customization control with brand voice definition, character limits, and SEO keyword integration. Ideal for specific branding requirements and optimization goals.
//                 </p>
//                 <div className="flex items-center space-x-4 text-xs text-gray-500">
//                   <span className="flex items-center">
//                     <CheckCircle className="h-3 w-3 mr-1" />
//                     Full customization
//                   </span>
//                   <span className="flex items-center">
//                     <CheckCircle className="h-3 w-3 mr-1" />
//                     SEO optimization
//                   </span>
//                 </div>
//               </div>
//             </label>

//             {/* Advanced Options */}
//             {processingOptions.mode === 'advanced' && (
//               <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                   {/* Custom Prompt */}
//                   <div className="md:col-span-3">
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Custom Prompt (optional)
//                     </label>
//                     <textarea
//                       value={processingOptions.customPrompt || ''}
//                       onChange={(e) => setProcessingOptions(prev => ({ ...prev, customPrompt: e.target.value }))}
//                       placeholder="e.g., Rewrite in a playful, witty tone focusing on comfort and versatility. Keep it under 120 characters."
//                       rows={3}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
//                     />
//                     <p className="text-xs text-gray-500 mt-1">
//                       If provided, this prompt will be used to guide all rewrites.
//                     </p>
//                   </div>
//                   {/* Brand Voice */}
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Brand Voice
//                     </label>
//                     <select
//                       value={processingOptions.brandVoice || ''}
//                       onChange={(e) => setProcessingOptions(prev => ({ ...prev, brandVoice: e.target.value }))}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
//                     >
//                       <option value="">Select brand voice...</option>
//                       <option value="friendly">Friendly & Approachable</option>
//                       <option value="professional">Professional & Formal</option>
//                       <option value="funny">Funny & Playful</option>
//                       <option value="persuasive">Persuasive & Sales-oriented</option>
//                       <option value="luxury">Luxury & Premium</option>
//                       <option value="casual">Casual & Conversational</option>
//                       <option value="technical">Technical & Detailed</option>
//                     </select>
//                   </div>

//                   {/* Character Limit */}
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       Character Limit
//                     </label>
//                     <select
//                       value={processingOptions.characterLimit || ''}
//                       onChange={(e) => setProcessingOptions(prev => ({ 
//                         ...prev, 
//                         characterLimit: e.target.value ? parseInt(e.target.value) : null 
//                       }))}
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
//                     >
//                       <option value="">No limit</option>
//                       <option value="100">100 characters</option>
//                       <option value="125">125 characters</option>
//                       <option value="150">150 characters</option>
//                       <option value="200">200 characters</option>
//                       <option value="250">250 characters</option>
//                       <option value="300">300 characters</option>
//                     </select>
//                   </div>

//                   {/* SEO Keywords */}
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-2">
//                       SEO Keywords
//                     </label>
//                     <input
//                       type="text"
//                       value={processingOptions.seoKeywords || ''}
//                       onChange={(e) => setProcessingOptions(prev => ({ ...prev, seoKeywords: e.target.value }))}
//                       placeholder="keyword1, keyword2, keyword3"
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
//                     />
//                     <p className="text-xs text-gray-500 mt-1">
//                       Comma-separated keywords to include
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {/* Status and Action Section */}
//       {file && (
//         <div className="bg-white rounded-lg border border-gray-200 p-6">
//           <div className="flex items-center justify-between mb-4">
//             <div className="flex items-center space-x-2">
//               <CheckCircle className="h-5 w-5 text-green-500" />
//               <span className="text-sm font-medium text-gray-900">Your data is processed securely</span>
//             </div>
//             <div className="flex items-center space-x-2 text-sm text-gray-600">
//               <Clock className="h-4 w-4" />
//               <span>Estimated time: {getEstimatedTime()}</span>
//             </div>
//           </div>

//           {uploadStatus.status === 'idle' && (
//             <button
//               onClick={startEnhancement}
//               className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
//             >
//               <Upload className="h-5 w-5" />
//               <span>Start Enhancement</span>
//             </button>
//           )}

//           {uploadStatus.status === 'uploading' && (
//             <div className="text-center">
//               <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-2"></div>
//               <p className="text-sm text-gray-600">{uploadStatus.message}</p>
//             </div>
//           )}

//           {uploadStatus.status === 'processing' && (
//             <div className="space-y-3">
//               <div className="flex items-center justify-between text-sm">
//                 <span className="text-gray-600">{uploadStatus.message}</span>
//                 <span className="font-medium">{uploadStatus.progress}%</span>
//               </div>
//               <div className="w-full bg-gray-200 rounded-full h-2">
//                 <div 
//                   className="bg-blue-600 h-2 rounded-full transition-all duration-300"
//                   style={{ width: `${uploadStatus.progress || 0}%` }}
//                 ></div>
//               </div>
//             </div>
//           )}

//           {uploadStatus.status === 'completed' && (
//             <div className="text-center space-y-3">
//               <div className="flex items-center justify-center space-x-2 text-green-600 mb-4">
//                 <CheckCircle className="h-6 w-6" />
//                 <span className="font-medium">{uploadStatus.message}</span>
//               </div>
//               <div className="flex space-x-3">
//                 <button
//                   onClick={downloadFile}
//                   className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
//                 >
//                   <Download className="h-4 w-4" />
//                   <span>Download Enhanced File</span>
//                 </button>
//                 <button
//                   onClick={resetUpload}
//                   className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
//                 >
//                   Upload Another
//                 </button>
//               </div>
//             </div>
//           )}

//           {uploadStatus.status === 'error' && (
//             <div className="text-center space-y-3">
//               <div className="flex items-center justify-center space-x-2 text-red-600 mb-4">
//                 <AlertCircle className="h-6 w-6" />
//                 <span className="font-medium">{uploadStatus.message}</span>
//               </div>
//               <button
//                 onClick={() => setUploadStatus({ status: 'idle' })}
//                 className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
//               >
//                 Try Again
//               </button>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   )
// }