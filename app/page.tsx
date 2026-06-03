'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ExperienceSection from './components/Experience'
import SkillsSection from './components/Skills'
import ProjectsSection from './components/Projects'
import EducationSection from './components/Education'
import PublicationsSection from './components/Publications'
import Footer from './components/Footer'
import type { PortfolioData } from '@/lib/types'

export default function Home() {
  const [isDark, setIsDark]   = useState(true)
  const [data, setData]       = useState<PortfolioData | null>(null)
  const [loading, setLoading] = useState(true)

  // Sync theme with localStorage + DOM
  useEffect(() => {
    const stored      = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const dark        = stored === 'dark' || (!stored && prefersDark)
    setIsDark(dark)
    document.documentElement.classList.toggle('dark', dark)
  }, [])

  const toggleTheme = () => {
    const next = !isDark
    setIsDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
  }

  // Fetch portfolio data from API
  useEffect(() => {
    fetch('/api/portfolio')
      .then(r => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Navbar isDark={isDark} toggleTheme={toggleTheme} />

      <main>
        <Hero />

        {loading ? (
          <div className="section-container flex justify-center py-32">
            <div className="flex flex-col items-center gap-4">
              <div
                className="w-10 h-10 rounded-full border-2 animate-spin"
                style={{
                  borderColor: 'var(--accent)',
                  borderTopColor: 'transparent',
                }}
              />
              <p className="text-sm font-mono" style={{ color: 'var(--text-muted)' }}>
                Loading portfolio…
              </p>
            </div>
          </div>
        ) : data && !('error' in data) ? (
          <>
            <ExperienceSection   data={data.experience}   />
            <SkillsSection       data={data.skills}       />
            <ProjectsSection     data={data.projects}     />
            <EducationSection    data={data.education}    />
            <PublicationsSection data={data.publications} />
          </>
        ) : (
          <div className="section-container text-center py-32">
            <p style={{ color: 'var(--text-muted)' }}>
              Portfolio data unavailable. Please configure your Supabase credentials in{' '}
              <code className="font-mono text-sm">.env.local</code>.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </>
  )
}
