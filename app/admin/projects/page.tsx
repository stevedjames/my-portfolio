'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, Loader2, Check, X, Pencil } from 'lucide-react'
import type { Project } from '@/lib/types'

function ToggleSwitch({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button id={id} onClick={() => onChange(!checked)} className="relative inline-flex items-center w-10 h-5 rounded-full transition-colors duration-200" style={{ background: checked ? 'var(--accent)' : 'var(--border)' }}>
      <span className="absolute w-3.5 h-3.5 rounded-full bg-white transition-transform duration-200" style={{ transform: checked ? 'translateX(22px)' : 'translateX(3px)' }} />
    </button>
  )
}

export default function ProjectsAdminPage() {
  const [data, setData]     = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const initialForm = { title: '', description: '', tech_stack_str: '', show_on_portfolio: true, include_in_resume: true, display_order: 0 }
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState(initialForm)
  const [savingEdit, setSavingEdit] = useState(false)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: projects } = await supabase.from('projects').select('*').order('display_order')
    setData(projects ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleToggle = async (id: string, field: 'show_on_portfolio' | 'include_in_resume', value: boolean) => {
    await supabase.from('projects').update({ [field]: value }).eq('id', id)
    setData(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p))
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project?')) return
    await supabase.from('projects').delete().eq('id', id)
    setData(prev => prev.filter(p => p.id !== id))
  }

  const handleSave = async () => {
    setSaving(true)
    const tech_stack = form.tech_stack_str.split(',').map(t => t.trim()).filter(Boolean)
    const { data: newProj } = await supabase.from('projects').insert({ ...form, tech_stack }).select().single()
    if (newProj) setData(prev => [...prev, newProj])
    setAdding(false)
    setForm(initialForm)
    setSaving(false)
  }

  const handleEditClick = (p: Project) => {
    setEditingId(p.id)
    setEditForm({
      title: p.title,
      description: p.description || '',
      tech_stack_str: (p.tech_stack || []).join(', '),
      show_on_portfolio: p.show_on_portfolio,
      include_in_resume: p.include_in_resume,
      display_order: p.display_order
    })
  }

  const handleSaveEdit = async () => {
    if (!editingId) return
    setSavingEdit(true)
    const tech_stack = editForm.tech_stack_str.split(',').map(t => t.trim()).filter(Boolean)
    const { data: updatedProj } = await supabase.from('projects').update({
      ...editForm,
      tech_stack
    }).eq('id', editingId).select().single()
    if (updatedProj) setData(prev => prev.map(p => p.id === editingId ? updatedProj : p))
    setEditingId(null)
    setSavingEdit(false)
  }

  if (loading) return <div className="flex items-center gap-2 py-8" style={{ color: 'var(--text-muted)' }}><Loader2 size={18} className="animate-spin" /> Loading…</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Projects</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Manage portfolio and resume project entries</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary"><Plus size={15} /> Add Project</button>
      </div>

      {adding && (
        <div className="card mb-6">
          <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>New Project</h2>
          <div className="flex flex-col gap-3 mb-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Title</label>
              <input className="admin-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Description</label>
              <textarea rows={3} className="admin-input resize-none" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Tech Stack (comma-separated)</label>
              <input className="admin-input" placeholder="Python, TensorFlow, BigQuery" value={form.tech_stack_str} onChange={e => setForm(f => ({ ...f, tech_stack_str: e.target.value }))} />
            </div>
          </div>
          <div className="flex items-center gap-6 mb-4">
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id="proj-portfolio" checked={form.show_on_portfolio} onChange={v => setForm(f => ({ ...f, show_on_portfolio: v }))} />Show on Portfolio</label>
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id="proj-resume" checked={form.include_in_resume} onChange={v => setForm(f => ({ ...f, include_in_resume: v }))} />Include in Resume</label>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save</button>
            <button onClick={() => setAdding(false)} className="btn-ghost"><X size={14} /> Cancel</button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {data.map(p => (
          <div key={p.id} className="card">
            {editingId === p.id ? (
              <div>
                <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Edit Project</h2>
                <div className="flex flex-col gap-3 mb-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Title</label>
                    <input className="admin-input" value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Description</label>
                    <textarea rows={3} className="admin-input resize-none" value={editForm.description} onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Tech Stack (comma-separated)</label>
                    <input className="admin-input" value={editForm.tech_stack_str} onChange={e => setEditForm(f => ({ ...f, tech_stack_str: e.target.value }))} />
                  </div>
                </div>
                <div className="flex items-center gap-6 mb-4">
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id={`edit-proj-p-${p.id}`} checked={editForm.show_on_portfolio} onChange={v => setEditForm(f => ({ ...f, show_on_portfolio: v }))} />Show on Portfolio</label>
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id={`edit-proj-r-${p.id}`} checked={editForm.include_in_resume} onChange={v => setEditForm(f => ({ ...f, include_in_resume: v }))} />Include in Resume</label>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleSaveEdit} disabled={savingEdit} className="btn-primary">{savingEdit ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save</button>
                  <button onClick={() => setEditingId(null)} className="btn-ghost"><X size={14} /> Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold mb-1" style={{ color: 'var(--text)' }}>{p.title}</h3>
                  {p.description && <p className="text-sm mb-2" style={{ color: 'var(--text-muted)' }}>{p.description}</p>}
                  {p.tech_stack.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {p.tech_stack.map(t => <span key={t} className="badge text-xs">{t}</span>)}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}><ToggleSwitch id={`proj-p-${p.id}`} checked={p.show_on_portfolio} onChange={v => handleToggle(p.id, 'show_on_portfolio', v)} />Portfolio</label>
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}><ToggleSwitch id={`proj-r-${p.id}`} checked={p.include_in_resume} onChange={v => handleToggle(p.id, 'include_in_resume', v)} />Resume</label>
                  </div>
                  <button onClick={() => handleEditClick(p)} style={{ color: 'var(--accent)' }}><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(p.id)} style={{ color: '#ef4444' }}><Trash2 size={15} /></button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
