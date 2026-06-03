'use client'

import { motion } from 'framer-motion'
import { Briefcase, Calendar, MapPin } from 'lucide-react'
import AnimatedSection from './AnimatedSection'
import type { Experience } from '@/lib/types'

function formatDate(dateStr: string | null, isCurrent: boolean): string {
  if (isCurrent) return 'Present'
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

interface ExperienceProps {
  data: Experience[]
}

export default function ExperienceSection({ data }: ExperienceProps) {
  if (!data.length) return null

  return (
    <section id="experience" className="section-container">
      <AnimatedSection>
        <p className="section-subheading">// Work History</p>
        <h2 className="section-heading">Experience</h2>
        <div className="accent-line mb-12" />
      </AnimatedSection>

      <div className="relative pl-6">
        {/* Vertical timeline line */}
        <div
          className="absolute left-0 top-2 bottom-0 w-px"
          style={{
            background: 'linear-gradient(to bottom, var(--accent), transparent)',
          }}
        />

        <div className="flex flex-col gap-10">
          {data.map((exp, i) => (
            <AnimatedSection key={exp.id} delay={i * 0.1}>
              <motion.div
                className="card relative"
                whileHover={{ scale: 1.005 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {/* Timeline dot */}
                <div
                  className="absolute -left-10 top-6 w-3 h-3 rounded-full border-2"
                  style={{
                    background: exp.is_current ? 'var(--accent)' : 'var(--surface)',
                    borderColor: 'var(--accent)',
                    boxShadow: exp.is_current ? '0 0 12px var(--accent)' : 'none',
                  }}
                />

                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <h3
                      className="text-xl font-bold mb-1"
                      style={{ color: 'var(--text)' }}
                    >
                      {exp.role_title}
                    </h3>
                    <p
                      className="text-base font-semibold"
                      style={{ color: 'var(--accent)' }}
                    >
                      {exp.company_name}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div
                      className="flex items-center gap-1.5 text-xs"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <Calendar size={12} />
                      {formatDate(exp.start_date, false)} –{' '}
                      {formatDate(exp.end_date, exp.is_current)}
                    </div>
                    {exp.location && (
                      <div
                        className="flex items-center gap-1.5 text-xs"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        <MapPin size={12} />
                        {exp.location}
                      </div>
                    )}
                    {exp.is_current && (
                      <span className="badge text-xs">Current</span>
                    )}
                  </div>
                </div>

                {/* Bullet points */}
                {exp.bullets && exp.bullets.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {exp.bullets
                      .filter(b => b.show_on_portfolio)
                      .sort((a, b) => a.display_order - b.display_order)
                      .map(bullet => (
                        <li
                          key={bullet.id}
                          className="flex gap-3 text-sm leading-relaxed"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          <span
                            className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: 'var(--accent)' }}
                          />
                          {bullet.description}
                        </li>
                      ))}
                  </ul>
                )}
              </motion.div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  )
}
