import { NextRequest, NextResponse } from 'next/server';
import { parseExcelFile } from '../../../lib/excel';
import { enhanceDescription } from '../../../lib/ai';
import { createExcelBuffer } from '../../../lib/excel';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { ProcessingOptions } from '../../../lib/types';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const mode = formData.get('mode') as 'standard' | 'advanced';

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = new Set([
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
      'application/octet-stream'
    ]);
    
    if (!allowedTypes.has(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Invalid file type. Please upload an Excel or CSV file.' },
        { status: 400 }
      );
    }

    // Parse Excel file
    const buffer = Buffer.from(await file.arrayBuffer());
    let excelData;
    try {
      excelData = parseExcelFile(buffer);
    } catch (parseError) {
      console.error('Parse error:', parseError);
      return NextResponse.json(
        { success: false, message: 'Failed to parse file. Ensure it is a valid .xlsx or .csv with two columns.' },
        { status: 400 }
      );
    }

    if (excelData.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No data found in the Excel file' },
        { status: 400 }
      );
    }

    // Process each row with AI
    const processedRows = [];
    const previewRows = [];
    
    for (let i = 0; i < excelData.length; i++) {
      const row = excelData[i];
      if (!row.handle || !row.description) {
        continue;
      }

      try {
        // Create processing options based on mode
        const processingOptions: ProcessingOptions = {
          mode: mode || 'standard'
        };

        // Get AI-enhanced description
        const enhancedDescription = await enhanceDescription(row.description, processingOptions);
        
        const processedRow = {
          handle: row.handle,
          description_old: row.description,
          description_new: enhancedDescription,
        };
        
        processedRows.push(processedRow);
        
        // Add to preview (first 5 rows)
        if (previewRows.length < 5) {
          previewRows.push({
            handle: row.handle,
            original: row.description,
            improved: enhancedDescription,
          });
        }
      } catch (error) {
        console.error('Error processing row:', error);
        // Add original description if AI fails
        const processedRow = {
          handle: row.handle,
          description_old: row.description,
          description_new: row.description, // fallback to original
        };
        processedRows.push(processedRow);
        
        if (previewRows.length < 5) {
          previewRows.push({
            handle: row.handle,
            original: row.description,
            improved: row.description,
          });
        }
      }
    }

    // Create downloadable Excel file
    let downloadUrl: string | undefined;
    try {
      const excelBuffer = createExcelBuffer(processedRows as any);
      const fileId = randomUUID();
      const fileName = `rephrased-descriptions-${fileId}.xlsx`;
      const downloadsDir = path.join(process.cwd(), 'public', 'downloads');
      if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir, { recursive: true });
      }
      const filePath = path.join(downloadsDir, fileName);
      fs.writeFileSync(filePath, excelBuffer);
      downloadUrl = `/downloads/${fileName}`;
    } catch (fileErr) {
      console.error('Failed to write Excel file:', fileErr);
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${processedRows.length} rows`,
      processedCount: processedRows.length,
      preview: previewRows,
      downloadUrl,
    });

  } catch (error) {
    console.error('Rephrase Excel API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}

