'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Moon, Sun, Menu, X, Download } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const NAV_LINKS = [
  { label: 'About',        href: '#about' },
  { label: 'Experience',   href: '#experience' },
  { label: 'Skills',       href: '#skills' },
  { label: 'Projects',     href: '#projects' },
  { label: 'Education',    href: '#education' },
  { label: 'Publications', href: '#publications' },
]

interface NavbarProps {
  isDark: boolean
  toggleTheme: () => void
}

export default function Navbar({ isDark, toggleTheme }: NavbarProps) {
  const [scrolled, setScrolled]   = useState(false)
  const [menuOpen, setMenuOpen]   = useState(false)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleDownload = async () => {
    setDownloading(true)
    try {
      const res = await fetch('/api/resume/download')
      if (!res.ok) throw new Error('Failed')
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href     = url
      a.download = 'Steve_D_James_Resume.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch {
      alert('Resume download failed. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0,   opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'backdrop-blur-xl border-b'
            : ''
        }`}
        style={{
          background: scrolled
            ? 'color-mix(in srgb, var(--bg) 80%, transparent)'
            : 'transparent',
          borderColor: scrolled ? 'var(--border)' : 'transparent',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="font-mono text-sm font-semibold flex items-center gap-2">
            <span style={{ color: 'var(--accent)' }}>&lt;</span>
            <span style={{ color: 'var(--text)' }}>Steve D James</span>
            <span style={{ color: 'var(--accent)' }}>/&gt;</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium transition-colors duration-200"
                style={{ color: 'var(--text-muted)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              suppressHydrationWarning
              id="theme-toggle"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              aria-label="Toggle theme"
            >
              <motion.div
                key={isDark ? 'sun' : 'moon'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0,   opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                {isDark
                  ? <Sun  size={15} style={{ color: 'var(--accent)' }} />
                  : <Moon size={15} style={{ color: 'var(--text-muted)' }} />
                }
              </motion.div>
            </button>

            {/* Download Resume */}
            <button
              suppressHydrationWarning
              id="resume-download-nav"
              onClick={handleDownload}
              disabled={downloading}
              className="hidden md:flex btn-primary text-sm"
            >
              <Download size={14} />
              {downloading ? 'Generating…' : 'Resume'}
            </button>

            {/* Mobile menu toggle */}
            <button
              suppressHydrationWarning
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen
                ? <X    size={16} style={{ color: 'var(--text)' }} />
                : <Menu size={16} style={{ color: 'var(--text)' }} />
              }
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-40 w-72 flex flex-col gap-2 p-8 pt-24 md:hidden"
            style={{ background: 'var(--surface)', borderLeft: '1px solid var(--border)' }}
          >
            {NAV_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-base font-medium py-2"
                style={{ color: 'var(--text)' }}
              >
                {link.label}
              </a>
            ))}
            <div className="section-separator mt-4 mb-4" />
            <button
              suppressHydrationWarning
              onClick={() => { setMenuOpen(false); handleDownload() }}
              className="btn-primary justify-center"
            >
              <Download size={14} />
              Download Resume
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-30 md:hidden"
            style={{ background: 'rgba(0,0,0,0.5)' }}
            onClick={() => setMenuOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
