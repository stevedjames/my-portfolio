'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, Loader2, Check, X, Pencil } from 'lucide-react'
import type { Publication } from '@/lib/types'

function ToggleSwitch({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button id={id} onClick={() => onChange(!checked)} className="relative inline-flex items-center w-10 h-5 rounded-full transition-colors duration-200" style={{ background: checked ? 'var(--accent)' : 'var(--border)' }}>
      <span className="absolute w-3.5 h-3.5 rounded-full bg-white transition-transform duration-200" style={{ transform: checked ? 'translateX(22px)' : 'translateX(3px)' }} />
    </button>
  )
}

export default function PublicationsAdminPage() {
  const [data, setData]     = useState<Publication[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const initialForm = { title: '', journal: '', year: '', show_on_portfolio: true, include_in_resume: true }
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState(initialForm)
  const [savingEdit, setSavingEdit] = useState(false)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: pubs } = await supabase.from('publications').select('*')
    setData(pubs ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleToggle = async (id: string, field: 'show_on_portfolio' | 'include_in_resume', value: boolean) => {
    await supabase.from('publications').update({ [field]: value }).eq('id', id)
    setData(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p))
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this publication?')) return
    await supabase.from('publications').delete().eq('id', id)
    setData(prev => prev.filter(p => p.id !== id))
  }

  const handleSave = async () => {
    setSaving(true)
    const { data: newPub } = await supabase.from('publications').insert({
      ...form,
      year: form.year ? parseInt(form.year) : null,
    }).select().single()
    if (newPub) setData(prev => [...prev, newPub])
    setAdding(false)
    setForm(initialForm)
    setSaving(false)
  }

  const handleEditClick = (pub: Publication) => {
    setEditingId(pub.id)
    setEditForm({
      title: pub.title,
      journal: pub.journal || '',
      year: pub.year ? String(pub.year) : '',
      show_on_portfolio: pub.show_on_portfolio,
      include_in_resume: pub.include_in_resume
    })
  }

  const handleSaveEdit = async () => {
    if (!editingId) return
    setSavingEdit(true)
    const { data: updatedPub } = await supabase.from('publications').update({
      ...editForm,
      year: editForm.year ? parseInt(editForm.year) : null,
    }).eq('id', editingId).select().single()
    if (updatedPub) setData(prev => prev.map(p => p.id === editingId ? updatedPub : p))
    setEditingId(null)
    setSavingEdit(false)
  }

  if (loading) return <div className="flex items-center gap-2 py-8" style={{ color: 'var(--text-muted)' }}><Loader2 size={18} className="animate-spin" /> Loading…</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Publications</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Manage research publications</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary"><Plus size={15} /> Add Publication</button>
      </div>

      {adding && (
        <div className="card mb-6">
          <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>New Publication</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Title</label>
              <input className="admin-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Journal</label>
              <input className="admin-input" value={form.journal} onChange={e => setForm(f => ({ ...f, journal: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Year</label>
              <input type="number" className="admin-input" value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} />
            </div>
          </div>
          <div className="flex items-center gap-6 mb-4">
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id="pub-portfolio" checked={form.show_on_portfolio} onChange={v => setForm(f => ({ ...f, show_on_portfolio: v }))} />Show on Portfolio</label>
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id="pub-resume" checked={form.include_in_resume} onChange={v => setForm(f => ({ ...f, include_in_resume: v }))} />Include in Resume</label>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save</button>
            <button onClick={() => setAdding(false)} className="btn-ghost"><X size={14} /> Cancel</button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {data.map(pub => (
          <div key={pub.id} className="card">
            {editingId === pub.id ? (
              <div>
                <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Edit Publication</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Title</label>
                    <input className="admin-input" value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Journal</label>
                    <input className="admin-input" value={editForm.journal} onChange={e => setEditForm(f => ({ ...f, journal: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Year</label>
                    <input type="number" className="admin-input" value={editForm.year} onChange={e => setEditForm(f => ({ ...f, year: e.target.value }))} />
                  </div>
                </div>
                <div className="flex items-center gap-6 mb-4">
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id={`edit-pub-p-${pub.id}`} checked={editForm.show_on_portfolio} onChange={v => setEditForm(f => ({ ...f, show_on_portfolio: v }))} />Show on Portfolio</label>
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id={`edit-pub-r-${pub.id}`} checked={editForm.include_in_resume} onChange={v => setEditForm(f => ({ ...f, include_in_resume: v }))} />Include in Resume</label>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleSaveEdit} disabled={savingEdit} className="btn-primary">{savingEdit ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save</button>
                  <button onClick={() => setEditingId(null)} className="btn-ghost"><X size={14} /> Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>{pub.title}</h3>
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{pub.journal}{pub.year ? ` · ${pub.year}` : ''}</p>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}><ToggleSwitch id={`pub-p-${pub.id}`} checked={pub.show_on_portfolio} onChange={v => handleToggle(pub.id, 'show_on_portfolio', v)} />Portfolio</label>
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}><ToggleSwitch id={`pub-r-${pub.id}`} checked={pub.include_in_resume} onChange={v => handleToggle(pub.id, 'include_in_resume', v)} />Resume</label>
                  </div>
                  <button onClick={() => handleEditClick(pub)} style={{ color: 'var(--accent)' }}><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(pub.id)} style={{ color: '#ef4444' }}><Trash2 size={15} /></button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
