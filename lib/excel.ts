// import * as XLSX from 'xlsx';
// import { ExcelRow, ProcessedRow } from './types';

// export function parseExcelFile(buffer: Buffer): ExcelRow[] {
//   try {
//     const workbook = XLSX.read(buffer, { type: 'buffer' });
//     const sheetName = workbook.SheetNames[0];
//     const worksheet = workbook.Sheets[sheetName];
    
//     const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];
    
//     // Skip header row and process data
//     const rows: ExcelRow[] = [];
//     for (let i = 1; i < data.length; i++) {
//       const row = data[i];
//       if (row && row.length >= 2) {
//         rows.push({
//           handle: row[0]?.toString() || '',
//           description: row[1]?.toString() || '',
//         });
//       }
//     }
    
//     return rows;
//   } catch (error) {
//     console.error('Error parsing Excel file:', error);
//     throw new Error('Failed to parse Excel file');
//   }
// }

// export function createExcelBuffer(data: ProcessedRow[]): Buffer {
//   try {
//     const worksheet = XLSX.utils.json_to_sheet(
//       data.map(row => ({
//         'Handles': row.handle,
//         'New Descriptions': row.description_new || row.description_old,
//       }))
//     );
    
//     const workbook = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(workbook, worksheet, 'Processed Data');
    
//     return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
//   } catch (error) {
//     console.error('Error creating Excel file:', error);
//     throw new Error('Failed to create Excel file');
//   }
// }