import { NextRequest, NextResponse } from 'next/server'
export const runtime = 'nodejs'
import { db } from '../../../lib/db'
import * as XLSX from 'xlsx'
import { v4 as uuidv4 } from 'uuid'
import fs from 'fs'
import path from 'path'
import { enhanceDescription } from '../../../lib/ai'
import { ProcessingOptions } from '../../../lib/types'
type JobRow = {
  handle: string
  sku: string
  brandId: string
  originalDescription: string
  enhancedDescription?: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
}
// Global storage for job progress
declare global {
  var jobProgress: Map<string, {
    status: 'processing' | 'completed' | 'failed'
    progress: number
    current: number
    total: number
    rows: JobRow[]
    processingOptions: ProcessingOptions
    dbAvailable: boolean
    downloadUrl?: string
    message?: string
  }>
}

if (!global.jobProgress) {
  global.jobProgress = new Map()
}

const jobProgress = global.jobProgress

export async function POST(request: NextRequest) {
  try {
    // Best-effort DB availability check; do not hard-fail request
    let dbAvailable = true
    try {
      await db.$connect()
    } catch (e) {
      console.warn('DB unavailable, proceeding without persistence')
      dbAvailable = false
    }
    const formData = await request.formData()
    const file = formData.get('file') as File
    const processingOptionsStr = formData.get('processingOptions') as string | null
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    let processingOptions: ProcessingOptions
    try {
      processingOptions = processingOptionsStr
        ? JSON.parse(processingOptionsStr)
        : { mode: 'standard' }
    } catch (err) {
      return NextResponse.json({ error: 'Invalid processingOptions JSON' }, { status: 400 })
    }
    
    // Read and parse the file (use your existing excel parsing logic)
    const buffer = Buffer.from(await file.arrayBuffer())
    let workbook: XLSX.WorkBook
    
    const fileName = (file as any).name || ''
    const fileType = (file as any).type || ''
    if (fileName.endsWith('.csv') || fileType === 'text/csv') {
      const csvData = buffer.toString('utf8')
      workbook = XLSX.read(csvData, { type: 'string' })
    } else {
      workbook = XLSX.read(buffer, { type: 'buffer' })
    }

    const worksheet = workbook.Sheets[workbook.SheetNames[0]]
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][]
    
    // Find header indices
     const headers = (jsonData[0] || []).map(h => typeof h === 'string' ? h.toLowerCase().trim() : '')
    const handleIndex = headers.findIndex(h => h.includes('handle'))
    const descriptionIndex = headers.findIndex(h => h.includes('description'))
    const skuIndex = headers.findIndex(h => h.includes('sku'))
    
    if (handleIndex === -1 || descriptionIndex === -1 || skuIndex === -1) {
      return NextResponse.json({ 
        error: 'File must contain "handle", "description", and "sku" columns' 
      }, { status: 400 })
    }

    // Extract data rows
    const rows: JobRow[] = jsonData.slice(1)
      .filter(row => row[handleIndex] && row[descriptionIndex] && row[skuIndex])
      .map(row => {
        const handle = row[handleIndex].toString().trim()
        const sku = row[skuIndex].toString().trim()
        const brandId = sku.split('-')[0] || ''
        return {
          handle,
          sku,
          brandId,
          originalDescription: row[descriptionIndex].toString().trim(),
          status: 'pending'
        }
      })

    if (rows.length === 0) {
      return NextResponse.json({ 
        error: 'No valid data rows found' 
      }, { status: 400 })
    }

    const jobId = uuidv4()

    // Save to database with processing options (optional)
    if (dbAvailable) {
      try {
        await db.processedData.createMany({
          data: rows.map(row => ({
            handle: row.handle,
            description_old: row.originalDescription,
            description_new: null,
            processingMode: processingOptions.mode,
            brandVoice: processingOptions.brandVoice,
            characterLimit: processingOptions.characterLimit,
            seoKeywords: processingOptions.seoKeywords
          }))
        })

        await db.processingJob.create({
          data: {
            id: jobId,
            status: 'processing',
            totalRows: rows.length,
            processingMode: processingOptions.mode,
            brandVoice: processingOptions.brandVoice,
            characterLimit: processingOptions.characterLimit,
            seoKeywords: processingOptions.seoKeywords
          }
        })
      } catch (dbError) {
        console.error('Database error:', dbError)
        dbAvailable = false
      }
    }

    // Store job in memory
    jobProgress.set(jobId, {
      status: 'processing',
      progress: 0,
      current: 0,
      total: rows.length,
      rows,
      processingOptions,
      dbAvailable
    })

    // Start background processing
    processDescriptionsInBackground(jobId)

    return NextResponse.json({ 
      jobId,
      message: 'Processing started',
      totalRows: rows.length,
      persisted: dbAvailable
    })

  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ 
      error: 'Failed to process file' 
    }, { status: 500 })
  }
}

async function processDescriptionsInBackground(jobId: string) {
  const job = jobProgress.get(jobId)
  if (!job) return

  try {
    for (let i = 0; i < job.rows.length; i++) {
      const row = job.rows[i]
      row.status = 'processing'
      
      try {
        const enhancedDescription = await enhanceDescription(
          row.originalDescription,
          job.processingOptions
        )

        // Avoid repeating SKU in the rephrased description if original already contained it
        const originalContainsSku = row.originalDescription.toLowerCase().includes(row.sku.toLowerCase())
        let rephrased = enhancedDescription || ''
        if (originalContainsSku && rephrased) {
          const skuRegex = new RegExp(row.sku.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
          rephrased = rephrased.replace(skuRegex, '').replace(/\s{2,}/g, ' ').trim()
        }

        // Enforce template with literal \n newlines
        const templated = `${rephrased}\nProduct SKU: ${row.sku}\nBrand ID: ${row.brandId}`

        row.enhancedDescription = templated
        row.status = 'completed'

        // Update database if available
        if (job.dbAvailable) {
          try {
            await db.processedData.updateMany({
              where: { 
                handle: row.handle,
                description_old: row.originalDescription
              },
              data: { 
                description_new: templated
              }
            })
            await db.processingJob.update({
              where: { id: jobId },
              data: { 
                processedRows: i + 1,
                progress: Math.round(((i + 1) / job.total) * 100)
              }
            })
          } catch (dbErr) {
            console.error('DB update error:', dbErr)
            job.dbAvailable = false
          }
        }

      } catch (error) {
        console.error(`Failed to process row ${i}:`, error)
        row.status = 'failed'
        
        if (job.dbAvailable) {
          try {
            await db.processedData.updateMany({
              where: { 
                handle: row.handle,
                description_old: row.originalDescription
              },
              data: { }
            })
          } catch (dbErr) {
            console.error('DB update error:', dbErr)
            job.dbAvailable = false
          }
        }
      }

      job.current = i + 1
      job.progress = Math.round((job.current / job.total) * 100)
    }

    // Generate download file
    const downloadUrl = await generateDownloadFile(jobId, job.rows)
    job.status = 'completed'
    job.downloadUrl = downloadUrl

    if (job.dbAvailable) {
      try {
        await db.processingJob.update({
          where: { id: jobId },
          data: { 
            status: 'completed',
            downloadUrl: downloadUrl
          }
        })
      } catch (dbErr) {
        console.error('DB final update error:', dbErr)
        job.dbAvailable = false
      }
    }

  } catch (error) {
    console.error('Background processing error:', error)
    job.status = 'failed'
    job.message = 'Processing failed'

     if (job.dbAvailable) {
       try {
         await db.processingJob.update({
          where: { id: jobId },
          data: { 
            status: 'failed',
            errorMessage: error instanceof Error ? error.message : 'Unknown error'
          }
        })
       } catch (dbErr) {
         console.error('DB failure update error:', dbErr)
         job.dbAvailable = false
       }
     }
  }
}

async function generateDownloadFile(jobId: string, rows: JobRow[]): Promise<string> {
  const worksheetData = [
    ['Handle', 'Original Description', 'Enhanced Description', 'Status'],
    ...rows.map(row => [
      row.handle,
      row.originalDescription,
      row.enhancedDescription || 'Failed to process',
      row.status
    ])
  ]

  const worksheet = XLSX.utils.aoa_to_sheet(worksheetData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Enhanced Descriptions')

  const downloadsDir = path.join(process.cwd(), 'public', 'downloads')
  if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir, { recursive: true })
  }

  const filename = `enhanced-descriptions-${jobId}.xlsx`
  const filepath = path.join(downloadsDir, filename)

  try {
    const arrayBuffer = XLSX.write(workbook, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer
    const nodeBuffer = Buffer.from(new Uint8Array(arrayBuffer))
    fs.writeFileSync(filepath, nodeBuffer)
  } catch (err) {
    console.error('Failed to write download file:', err)
    throw err
  }

  return `/downloads/${filename}`
}