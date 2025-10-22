// 'use client';

// import { useState } from 'react';
// import { Download } from 'lucide-react';

// interface DownloadButtonProps {
//   sessionId: string | null;
//   disabled: boolean;
// }

// export default function DownloadButton({ sessionId, disabled }: DownloadButtonProps) {
//   const [isDownloading, setIsDownloading] = useState(false);

//   const handleDownload = async () => {
//     if (!sessionId || disabled) return;

//     setIsDownloading(true);
//     try {
//       const response = await fetch(`/api/export?sessionId=${sessionId}`);
      
//       if (!response.ok) {
//         try {
//           const err = await response.json();
//           throw new Error(err?.message || 'Download failed');
//         } catch {
//           throw new Error('Download failed');
//         }
//       }

//       const blob = await response.blob();
//       const url = window.URL.createObjectURL(blob);
//       const a = document.createElement('a');
//       a.href = url;
//       a.download = `processed_descriptions_${new Date().toISOString().split('T')[0]}.xlsx`;
//       document.body.appendChild(a);
//       a.click();
//       document.body.removeChild(a);
//       window.URL.revokeObjectURL(url);
//     } catch (error) {
//       console.error('Download error:', error);
//       const msg = error instanceof Error ? error.message : 'Failed to download file. Please try again.';
//       alert(msg);
//     } finally {
//       setIsDownloading(false);
//     }
//   };

//   return (
//     <button
//       onClick={handleDownload}
//       disabled={disabled || isDownloading}
//       className="btn-secondary flex items-center gap-2"
//     >
//       <Download className="h-4 w-4" />
//       {isDownloading ? 'Downloading...' : 'Download Results'}
//     </button>
//   );
// }