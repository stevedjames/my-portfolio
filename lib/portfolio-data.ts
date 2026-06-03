import { createClient } from './supabase/server'
import type { PortfolioData } from './types'

export async function getPortfolioData(): Promise<PortfolioData> {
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

  const bullets    = expBulletsRes.data ?? []
  const experience = (expRes.data ?? []).map(exp => ({
    ...exp,
    bullets: bullets.filter(b => b.experience_id === exp.id),
  }))

  return {
    experience,
    education:    eduRes.data     ?? [],
    skills:       skillsRes.data  ?? [],
    projects:     projectsRes.data ?? [],
    publications: pubsRes.data    ?? [],
  }
}
