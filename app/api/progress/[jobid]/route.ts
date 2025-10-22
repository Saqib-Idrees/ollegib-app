import { NextRequest, NextResponse } from 'next/server'
import { JobRow, ProcessingOptions } from '../../../../lib/types'

if (!global.jobProgress) {
  global.jobProgress = new Map()
}

const jobProgress = global.jobProgress

export async function GET(
  request: NextRequest,
  { params }: { params: { jobid: string } }
) {
  const { jobid } = params
  
  if (!jobid) {
    return NextResponse.json({ error: 'Job ID is required' }, { status: 400 })
  }

  const job = jobProgress.get(jobid)
  
  if (!job) {
    return NextResponse.json({ error: 'Job not found' }, { status: 404 })
  }

  if (job.status === 'failed') {
    return NextResponse.json({
      status: 'error',
      progress: job.progress,
      current: job.current,
      total: job.total,
      message: job.message || 'Processing failed'
    })
  }

  return NextResponse.json({
    status: job.status,
    progress: job.progress,
    current: job.current,
    total: job.total,
    downloadUrl: job.downloadUrl,
    message: job.message
  })
}