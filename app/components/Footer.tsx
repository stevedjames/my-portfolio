import { Heart, Mail } from 'lucide-react'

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

export default function Footer() {
  return (
    <footer
      className="border-t py-12"
      style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
    >
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <p
            className="font-mono text-sm font-semibold mb-1"
            style={{ color: 'var(--text)' }}
          >
            Steve D James
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Data Engineer · Trivandrum, Kerala
          </p>
        </div>

        <div className="flex items-center gap-4">
          <a
            id="footer-linkedin"
            href="https://www.linkedin.com/in/steve-d-james-abaaas1a0/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm transition-colors duration-200"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <LinkedInIcon size={15} />
            LinkedIn
          </a>
          <a
            id="footer-email"
            href="mailto:stevedjames1999@gmail.com"
            className="flex items-center gap-2 text-sm transition-colors duration-200"
            style={{ color: 'var(--text-muted)' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            <Mail size={15} />
            stevedjames1999@gmail.com
          </a>
        </div>

        <p
          className="text-xs flex items-center gap-1"
          style={{ color: 'var(--text-muted)' }}
        >
          Built with <Heart size={12} style={{ color: 'var(--accent)' }} /> using Next.js
        </p>
      </div>
    </footer>
  )
}
