import { NextResponse } from 'next/server'
import { renderToBuffer, type DocumentProps } from '@react-pdf/renderer'
import { ResumePDF } from '@/lib/resume/ResumePDF'
import { createServiceClient } from '@/lib/supabase/server'
import React from 'react'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET() {
  try {
    const supabase = createServiceClient()

    // Fetch all include_in_resume = true data
    const [expRes, expBulletsRes, eduRes, skillsRes, projectsRes, pubsRes] =
      await Promise.all([
        supabase
          .from('experience')
          .select('*')
          .eq('include_in_resume', true)
          .order('display_order'),
        supabase
          .from('experience_bullets')
          .select('*')
          .eq('include_in_resume', true)
          .order('display_order'),
        supabase
          .from('education')
          .select('*')
          .eq('include_in_resume', true)
          .order('display_order'),
        supabase
          .from('skills')
          .select('*')
          .eq('include_in_resume', true)
          .order('display_order'),
        supabase
          .from('projects')
          .select('*')
          .eq('include_in_resume', true)
          .order('display_order'),
        supabase
          .from('publications')
          .select('*')
          .eq('include_in_resume', true),
      ])

    const bullets    = expBulletsRes.data ?? []
    const experience = (expRes.data ?? []).map(exp => ({
      ...exp,
      bullets: bullets.filter(b => b.experience_id === exp.id),
    }))

    // Render PDF — cast through unknown to satisfy renderToBuffer's DocumentProps constraint
    const element = React.createElement(ResumePDF, {
      experience,
      education:    eduRes.data     ?? [],
      skills:       skillsRes.data  ?? [],
      projects:     projectsRes.data ?? [],
      publications: pubsRes.data    ?? [],
    }) as unknown as React.ReactElement<DocumentProps>

    const buffer = await renderToBuffer(element)

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':        'application/pdf',
        'Content-Disposition': 'attachment; filename="Steve_D_James_Resume.pdf"',
        'Cache-Control':       'no-store',
      },
    })
  } catch (error) {
    console.error('Resume generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate resume. Please check Supabase configuration.' },
      { status: 500 }
    )
  }
}
