'use client'

import AnimatedSection from './AnimatedSection'
import { GraduationCap } from 'lucide-react'
import type { Education } from '@/lib/types'

interface EducationProps {
  data: Education[]
}

export default function EducationSection({ data }: EducationProps) {
  if (!data.length) return null

  return (
    <section id="education" className="section-container">
      <div className="section-separator mb-24" />
      <AnimatedSection>
        <p className="section-subheading">// Academic Background</p>
        <h2 className="section-heading">Education</h2>
        <div className="accent-line mb-12" />
      </AnimatedSection>

      <div className="flex flex-col gap-6">
        {data
          .sort((a, b) => a.display_order - b.display_order)
          .map((edu, i) => (
            <AnimatedSection key={edu.id} delay={i * 0.1}>
              <div className="card flex gap-5">
                {/* Icon */}
                <div
                  className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center"
                  style={{
                    background: 'var(--accent-glow)',
                    border: '1px solid var(--accent)',
                  }}
                >
                  <GraduationCap size={20} style={{ color: 'var(--accent)' }} />
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3
                        className="text-lg font-bold"
                        style={{ color: 'var(--text)' }}
                      >
                        {edu.degree}
                        {edu.field ? ` — ${edu.field}` : ''}
                      </h3>
                      {edu.specialization && (
                        <p
                          className="text-sm font-medium"
                          style={{ color: 'var(--accent)' }}
                        >
                          Specialization: {edu.specialization}
                        </p>
                      )}
                      <p
                        className="text-sm mt-0.5"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {edu.institution}
                      </p>
                    </div>
                    <div className="text-right">
                      <p
                        className="text-xs font-mono"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        {edu.start_year} – {edu.end_year}
                      </p>
                      {edu.cgpa && (
                        <p
                          className="text-sm font-semibold mt-0.5"
                          style={{ color: 'var(--text)' }}
                        >
                          CGPA: {edu.cgpa}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          ))}
      </div>
    </section>
  )
}
