'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  Code2,
  FolderKanban,
  BookOpen,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Sun,
  Moon
} from 'lucide-react'

const NAV = [
  { href: '/admin/dashboard',    label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/admin/experience',   label: 'Experience',  icon: Briefcase       },
  { href: '/admin/education',    label: 'Education',   icon: GraduationCap   },
  { href: '/admin/skills',       label: 'Skills',      icon: Code2           },
  { href: '/admin/projects',     label: 'Projects',    icon: FolderKanban    },
  { href: '/admin/publications', label: 'Publications',icon: BookOpen        },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname     = usePathname()
  const router       = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [isDark, setIsDark] = useState(true)

  // Sync theme with localStorage + DOM
  useEffect(() => {
    setMounted(true)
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

  // Skip layout for login page
  if (pathname === '/admin/login') return <>{children}</>

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  if (!mounted) return null

  return (
    <div
      className="min-h-screen flex w-full"
      style={{ background: 'var(--bg)', color: 'var(--text)' }}
    >
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          background: 'var(--surface)',
          borderRight: '1px solid var(--border)',
        }}
      >
        {/* Logo */}
        <div
          className="h-16 flex items-center justify-between px-5 border-b flex-shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <span className="font-mono text-sm font-bold" style={{ color: 'var(--accent)' }}>
            &lt;Admin /&gt;
          </span>
          <button
            className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg"
            style={{ background: 'var(--surface-2)', color: 'var(--text)' }}
            onClick={() => setSidebarOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-4 flex flex-col gap-1 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={`admin-sidebar-item ${
                pathname === href ? 'active' : ''
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom actions */}
        <div
          className="p-4 border-t flex flex-col gap-2 flex-shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-sidebar-item"
          >
            <ExternalLink size={16} />
            View Portfolio
          </a>
          <button
            id="admin-logout"
            onClick={handleLogout}
            className="admin-sidebar-item w-full text-left"
            style={{ color: '#ef4444' }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top bar */}
        <header
          className="h-16 flex items-center justify-between px-6 border-b sticky top-0 z-30"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-4">
            <button
              className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg"
              style={{ background: 'var(--surface-2)', color: 'var(--text)' }}
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={16} />
            </button>
            <p className="text-sm font-medium hidden md:block" style={{ color: 'var(--text-muted)' }}>
              Portfolio CMS
            </p>
          </div>
          
          {/* Theme Toggle */}
          <button
            id="admin-theme-toggle"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-200"
            style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
            aria-label="Toggle theme"
          >
            {isDark
              ? <Sun  size={15} style={{ color: 'var(--accent)' }} />
              : <Moon size={15} style={{ color: 'var(--text-muted)' }} />
            }
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
