import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  try {
    const supabase = await createClient()

    const [expRes, expBulletsRes, eduRes, skillsRes, projectsRes, pubsRes] =
      await Promise.all([
        supabase
          .from('experience')
          .select('*')
          .eq('show_on_portfolio', true)
          .order('display_order'),
        supabase
          .from('experience_bullets')
          .select('*')
          .eq('show_on_portfolio', true)
          .order('display_order'),
        supabase
          .from('education')
          .select('*')
          .eq('show_on_portfolio', true)
          .order('display_order'),
        supabase
          .from('skills')
          .select('*')
          .eq('show_on_portfolio', true)
          .order('display_order'),
        supabase
          .from('projects')
          .select('*')
          .eq('show_on_portfolio', true)
          .order('display_order'),
        supabase
          .from('publications')
          .select('*')
          .eq('show_on_portfolio', true),
      ])

    // Attach bullets to experiences
    const bullets = expBulletsRes.data ?? []
    const experience = (expRes.data ?? []).map(exp => ({
      ...exp,
      bullets: bullets.filter(b => b.experience_id === exp.id),
    }))

    return NextResponse.json({
      experience,
      education:    eduRes.data     ?? [],
      skills:       skillsRes.data  ?? [],
      projects:     projectsRes.data ?? [],
      publications: pubsRes.data    ?? [],
    })
  } catch (error) {
    console.error('Portfolio API error:', error)
    return NextResponse.json({ error: 'Failed to fetch portfolio data' }, { status: 500 })
  }
}
