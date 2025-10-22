// interface ProgressBarProps {
//   progress: number;
//   total: number;
//   isProcessing: boolean;
// }

// export default function ProgressBar({ progress, total, isProcessing }: ProgressBarProps) {
//   const percentage = total > 0 ? (progress / total) * 100 : 0;

//   if (!isProcessing && progress === 0) return null;

//   return (
//     <div className="w-full max-w-md mx-auto">
//       <div className="flex justify-between text-sm text-gray-600 mb-2">
//         <span>Processing...</span>
//         <span>{progress} of {total}</span>
//       </div>
//       <div className="w-full bg-gray-200 rounded-full h-2">
//         <div
//           className="bg-blue-600 h-2 rounded-full transition-all duration-300 ease-out"
//           style={{ width: `${percentage}%` }}
//         />
//       </div>
//       {isProcessing && (
//         <p className="text-sm text-gray-500 mt-2 text-center">
//           Please wait while we process your descriptions with AI...
//         </p>
//       )}
//     </div>
//   );
// }