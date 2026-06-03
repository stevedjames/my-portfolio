'use client'

import { motion } from 'framer-motion'
import { Download, ArrowDown, Mail } from 'lucide-react'
import { useState } from 'react'

// LinkedIn icon as inline SVG (lucide-react dropped it)
function LinkedInIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/>
      <rect x="2" y="9" width="4" height="12"/>
      <circle cx="4" cy="4" r="2"/>
    </svg>
  )
}

export default function Hero() {
  const [downloading, setDownloading] = useState(false)

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const res  = await fetch('/api/resume/download')
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = 'Steve_D_James_Resume.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Download failed. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
  }
  const item = {
    hidden: { opacity: 0, y: 30 },
    show:   { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' as const } },
  }

  return (
    <section
      className="hero-bg min-h-screen flex flex-col justify-center section-container relative"
      id="hero"
    >
      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          opacity: 0.3,
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, black, transparent)',
        }}
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-3xl"
      >
        {/* Status badge */}
        <motion.div variants={item} className="mb-8">
          <span className="badge inline-flex items-center gap-2">
            <span className="glow-dot" />
            Available for new opportunities
          </span>
        </motion.div>

        {/* Main heading */}
        <motion.div variants={item}>
          <p
            className="text-sm font-mono mb-3 uppercase tracking-widest"
            style={{ color: 'var(--accent)' }}
          >
            Hello, I&apos;m
          </p>
          <h1
            className="text-6xl md:text-7xl lg:text-8xl font-black leading-none tracking-tight mb-4"
            style={{ color: 'var(--text)' }}
          >
            Steve D{' '}
            <span className="gradient-text">James</span>
          </h1>
        </motion.div>

        {/* Role */}
        <motion.div variants={item}>
          <h2
            className="text-xl md:text-2xl font-medium mb-6"
            style={{ color: 'var(--text-muted)' }}
          >
            Data Engineer at{' '}
            <span style={{ color: 'var(--accent)', fontWeight: 600 }}>EY GDS</span>
            <span className="cursor-blink" />
          </h2>
        </motion.div>

        {/* Bio */}
        <motion.p
          variants={item}
          className="text-base md:text-lg leading-relaxed mb-10 max-w-2xl"
          style={{ color: 'var(--text-muted)' }}
        >
          M.Tech in AI &bull; Building scalable data pipelines on GCP &bull; Trivandrum, Kerala
        </motion.p>

        {/* CTAs */}
        <motion.div variants={item} className="flex flex-wrap gap-4">
          <button
            suppressHydrationWarning
            id="hero-download-resume"
            onClick={handleDownload}
            disabled={downloading}
            className="btn-primary"
          >
            <Download size={16} />
            {downloading ? 'Generating PDF…' : 'Download Resume'}
          </button>

          <a
            href="#experience"
            className="btn-ghost"
            id="hero-view-work"
          >
            View My Work
            <ArrowDown size={14} />
          </a>
        </motion.div>

        {/* Social links */}
        <motion.div variants={item} className="flex gap-4 mt-10">
          <a
            id="hero-linkedin"
            href="https://www.linkedin.com/in/steve-d-james-abaaas1a0/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm transition-colors duration-200"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <LinkedInIcon size={16} />
            LinkedIn
          </a>
          <a
            id="hero-email"
            href="mailto:stevedjames1999@gmail.com"
            className="flex items-center gap-2 text-sm transition-colors duration-200"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <Mail size={16} />
            stevedjames1999@gmail.com
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 0.8 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs font-mono uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
        >
          <ArrowDown size={14} style={{ color: 'var(--accent)' }} />
        </motion.div>
      </motion.div>
    </section>
  )
}
