import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { parseExcelFile } from '../../../lib/excel';
import { enhanceDescription } from '../../../lib/ai';
import { randomUUID } from 'crypto';
import { createExcelBuffer } from '../../../lib/excel';
import fs from 'fs';
import path from 'path';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    // Preflight: try DB connection, but don't fail the whole request if unavailable
    let dbAvailable = true;
    if (!process.env.DATABASE_URL) {
      console.warn('DATABASE_URL not configured. Proceeding without DB writes.');
      dbAvailable = false;
    } else {
      try {
        await db.$connect();
      } catch (connErr) {
        console.error('Database connection error:', connErr);
        dbAvailable = false;
      }
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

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
      // Some browsers or proxies send octet-stream; we still attempt to parse safely
      'application/octet-stream'
    ]);
    
    // Debug logging for uploads
    console.log('Incoming upload:', {
      type: (file as any).type,
      name: (file as any).name,
      size: (file as any).size
    });
    
    if (!allowedTypes.has((file as any).type)) {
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

    // Generate session ID
    const sessionId = randomUUID();

    // Process each row with AI
    const processedRows = [];
    
    for (const row of excelData) {
      if (!row.handle || !row.description || !row.sku) {
        continue;
      }

      try {
        // Get AI-enhanced description
        const enhancedDescription = await enhanceDescription(row.description, {
          mode: 'standard',
        });
        
        // Avoid repeating SKU in the rephrased description if original already contained it
        const originalContainsSku = row.description.toLowerCase().includes(row.sku.toLowerCase());
        let rephrased = enhancedDescription || '';
        if (originalContainsSku && rephrased) {
          const skuRegex = new RegExp(row.sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
          rephrased = rephrased.replace(skuRegex, '').replace(/\s{2,}/g, ' ').trim();
        }

        // Convert internal newlines to literal \n markers for display
        rephrased = rephrased.replace(/\r\n|\r|\n/g, '\\n ').trim();

        const modelId = row.sku.split('-')[0] || '';
        const templated = `<p>${rephrased}</p>\\n<p>Product SKU: ${row.sku} \\n Model ID: ${modelId}</p>`;
        
        if (dbAvailable) {
          // Save to database
          const savedRow = await db.processedData.create({
            data: {
              handle: row.handle,
              description_old: row.description,
              description_new: templated,
              sessionId: sessionId,
            },
          });
          processedRows.push(savedRow);
        } else {
          processedRows.push({
            handle: row.handle,
            description_old: row.description,
            description_new: templated,
            sessionId: sessionId,
          });
        }
      } catch (error) {
        console.error('Error processing row:', error);
        if (dbAvailable) {
          // Save with original description if AI fails
          const savedRow = await db.processedData.create({
            data: {
              handle: row.handle,
              description_old: row.description,
              description_new: row.description, // fallback to original
              sessionId: sessionId,
            },
          });
          processedRows.push(savedRow);
        } else {
          processedRows.push({
            handle: row.handle,
            description_old: row.description,
            description_new: row.description,
            sessionId: sessionId,
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${processedRows.length} rows`,
      sessionId: sessionId,
      processedCount: processedRows.length,
      persisted: dbAvailable,
    });

  } catch (error) {
    console.error('Upload API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}