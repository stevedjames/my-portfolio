'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Briefcase, GraduationCap, Code2, FolderKanban, BookOpen, Download } from 'lucide-react'
import Link from 'next/link'

interface Stats {
  experience:   number
  education:    number
  skills:       number
  projects:     number
  publications: number
}

export default function DashboardPage() {
  const [stats, setStats]       = useState<Stats | null>(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    Promise.all([
      supabase.from('experience').select('id', { count: 'exact', head: true }),
      supabase.from('education').select('id', { count: 'exact', head: true }),
      supabase.from('skills').select('id', { count: 'exact', head: true }),
      supabase.from('projects').select('id', { count: 'exact', head: true }),
      supabase.from('publications').select('id', { count: 'exact', head: true }),
    ]).then(([exp, edu, skills, proj, pubs]) => {
      setStats({
        experience:   exp.count   ?? 0,
        education:    edu.count   ?? 0,
        skills:       skills.count ?? 0,
        projects:     proj.count  ?? 0,
        publications: pubs.count  ?? 0,
      })
    })
  }, [])

  const handleDownload = async () => {
    setDownloading(true)
    const res  = await fetch('/api/resume/download')
    const blob = await res.blob()
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href     = url
    a.download = 'Steve_D_James_Resume.pdf'
    a.click()
    URL.revokeObjectURL(url)
    setDownloading(false)
  }

  const CARDS = [
    { label: 'Experience Entries', count: stats?.experience,   icon: Briefcase,    href: '/admin/experience'   },
    { label: 'Education Entries',  count: stats?.education,    icon: GraduationCap,href: '/admin/education'    },
    { label: 'Skills',             count: stats?.skills,       icon: Code2,        href: '/admin/skills'       },
    { label: 'Projects',           count: stats?.projects,     icon: FolderKanban, href: '/admin/projects'     },
    { label: 'Publications',       count: stats?.publications, icon: BookOpen,     href: '/admin/publications' },
  ]

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>
        Dashboard
      </h1>
      <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
        Manage your portfolio content and download your resume.
      </p>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {CARDS.map(({ label, count, icon: Icon, href }) => (
          <Link key={href} href={href}>
            <div
              className="card flex flex-col gap-3 cursor-pointer h-full"
              style={{ padding: '1.25rem' }}
            >
              <Icon size={20} style={{ color: 'var(--accent)' }} />
              <div>
                <p
                  className="text-2xl font-bold"
                  style={{ color: 'var(--text)' }}
                >
                  {count ?? '–'}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {label}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Resume download */}
      <div
        className="card flex items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-base font-semibold mb-1" style={{ color: 'var(--text)' }}>
            ATS Resume PDF
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Generates a fresh PDF from all entries marked &quot;Include in Resume&quot;
          </p>
        </div>
        <button
          id="admin-download-resume"
          onClick={handleDownload}
          disabled={downloading}
          className="btn-primary flex-shrink-0"
        >
          <Download size={15} />
          {downloading ? 'Generating…' : 'Download Resume'}
        </button>
      </div>
    </div>
  )
}
