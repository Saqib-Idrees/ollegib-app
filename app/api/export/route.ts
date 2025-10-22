import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/db';
import { createExcelBuffer } from '../../../lib/excel';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId');

    if (!sessionId) {
      return NextResponse.json(
        { success: false, message: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Fetch processed data from database
    const processedData = await db.processedData.findMany({
      where: { sessionId: sessionId },
      orderBy: { id: 'asc' },
    });

    if (processedData.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No data found for this session' },
        { status: 404 }
      );
    }

 // Create Excel buffer (Node.js Buffer)
const excelBuffer = createExcelBuffer(processedData);

// Convert Buffer -> ArrayBuffer
const arrayBuffer = excelBuffer.buffer.slice(
  excelBuffer.byteOffset,
  excelBuffer.byteOffset + excelBuffer.byteLength
) as ArrayBuffer;

// Return Excel file
return new NextResponse(arrayBuffer, {
  headers: {
    'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'Content-Disposition': `attachment; filename="processed_descriptions_${new Date().toISOString().split('T')[0]}.xlsx"`,
  },
});

  } catch (error) {
    console.error('Export API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : 'Internal server error'
      },
      { status: 500 }
    );
  }
}