'use client'

import AnimatedSection from './AnimatedSection'
import { motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import type { Project } from '@/lib/types'

interface ProjectsProps {
  data: Project[]
}

export default function ProjectsSection({ data }: ProjectsProps) {
  if (!data.length) return null

  return (
    <section id="projects" className="section-container">
      <div className="section-separator mb-24" />
      <AnimatedSection>
        <p className="section-subheading">// What I&apos;ve Built</p>
        <h2 className="section-heading">Projects</h2>
        <div className="accent-line mb-12" />
      </AnimatedSection>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data
          .sort((a, b) => a.display_order - b.display_order)
          .map((project, i) => (
            <AnimatedSection key={project.id} delay={i * 0.1}>
              <motion.div
                className="card flex flex-col gap-4 h-full"
                whileHover={{ scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 260 }}
              >
                {/* Project number */}
                <span
                  className="text-4xl font-black font-mono leading-none"
                  style={{
                    color: 'var(--border)',
                    WebkitTextStroke: '1px var(--accent)',
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>

                <div className="flex-1">
                  <h3
                    className="text-lg font-bold mb-2"
                    style={{ color: 'var(--text)' }}
                  >
                    {project.title}
                  </h3>
                  {project.description && (
                    <p
                      className="text-sm leading-relaxed mb-4"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {project.description}
                    </p>
                  )}
                </div>

                {/* Tech stack */}
                {project.tech_stack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {project.tech_stack.map(tech => (
                      <span key={tech} className="badge text-xs">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatedSection>
          ))}
      </div>
    </section>
  )
}
