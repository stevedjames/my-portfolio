'use client'

import AnimatedSection from './AnimatedSection'
import { BookOpen } from 'lucide-react'
import type { Publication } from '@/lib/types'

interface PublicationsProps {
  data: Publication[]
}

export default function PublicationsSection({ data }: PublicationsProps) {
  if (!data.length) return null

  return (
    <section id="publications" className="section-container">
      <div className="section-separator mb-24" />
      <AnimatedSection>
        <p className="section-subheading">// Research</p>
        <h2 className="section-heading">Publications</h2>
        <div className="accent-line mb-12" />
      </AnimatedSection>

      <div className="flex flex-col gap-4">
        {data.map((pub, i) => (
          <AnimatedSection key={pub.id} delay={i * 0.1}>
            <div className="card flex gap-4">
              <div
                className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center"
                style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent)' }}
              >
                <BookOpen size={16} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <h3
                  className="text-base font-semibold leading-snug mb-1"
                  style={{ color: 'var(--text)' }}
                >
                  {pub.title}
                </h3>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  {pub.journal}
                  {pub.year ? ` · ${pub.year}` : ''}
                </p>
              </div>
            </div>
          </AnimatedSection>
        ))}
      </div>
    </section>
  )
}
