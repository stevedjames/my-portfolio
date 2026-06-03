'use client'

import AnimatedSection from './AnimatedSection'
import { motion } from 'framer-motion'
import type { Skill } from '@/lib/types'

interface SkillsProps {
  data: Skill[]
}

export default function SkillsSection({ data }: SkillsProps) {
  if (!data.length) return null

  // Group by category
  const grouped = data.reduce<Record<string, Skill[]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = []
    acc[skill.category].push(skill)
    return acc
  }, {})

  const categories = Object.entries(grouped)

  return (
    <section id="skills" className="section-container">
      <div className="section-separator mb-24" />
      <AnimatedSection>
        <p className="section-subheading">// Tech Stack</p>
        <h2 className="section-heading">Skills & Technologies</h2>
        <div className="accent-line mb-12" />
      </AnimatedSection>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map(([category, skills], catIdx) => (
          <AnimatedSection key={category} delay={catIdx * 0.08}>
            <div className="card h-full">
              <h3
                className="text-xs font-mono font-semibold uppercase tracking-widest mb-4"
                style={{ color: 'var(--accent)' }}
              >
                {category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {skills
                  .sort((a, b) => a.display_order - b.display_order)
                  .map((skill, idx) => (
                    <motion.span
                      key={skill.id}
                      initial={{ opacity: 0, scale: 0.85 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.04, duration: 0.3 }}
                      whileHover={{ scale: 1.05 }}
                      className="skill-chip"
                    >
                      {skill.skill_name}
                    </motion.span>
                  ))}
              </div>
            </div>
          </AnimatedSection>
        ))}
      </div>
    </section>
  )
}
