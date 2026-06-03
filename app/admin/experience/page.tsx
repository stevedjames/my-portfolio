'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, ChevronDown, ChevronUp, Loader2, Pencil, Check, X } from 'lucide-react'
import type { Experience, ExperienceBullet } from '@/lib/types'

function ToggleSwitch({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button
      id={id}
      onClick={() => onChange(!checked)}
      className="relative inline-flex items-center w-10 h-5 rounded-full transition-colors duration-200"
      style={{ background: checked ? 'var(--accent)' : 'var(--border)' }}
    >
      <span
        className="absolute w-3.5 h-3.5 rounded-full bg-white transition-transform duration-200"
        style={{ transform: checked ? 'translateX(22px)' : 'translateX(3px)' }}
      />
    </button>
  )
}

export default function ExperienceAdminPage() {
  const [data, setData]           = useState<Experience[]>([])
  const [loading, setLoading]     = useState(true)
  const [expanded, setExpanded]   = useState<string | null>(null)
  const [adding, setAdding]       = useState(false)
  const initialForm = {
    company_name: '', role_title: '', location: '',
    start_date: '', end_date: '', is_current: false,
    show_on_portfolio: true, include_in_resume: true, display_order: 0,
  }
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState(initialForm)
  const [savingEdit, setSavingEdit] = useState(false)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: exp } = await supabase
      .from('experience')
      .select('*, bullets:experience_bullets(*)')
      .order('display_order')
    setData(exp ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleToggle = async (
    id: string,
    field: 'show_on_portfolio' | 'include_in_resume',
    value: boolean
  ) => {
    await supabase.from('experience').update({ [field]: value }).eq('id', id)
    setData(prev =>
      prev.map(e => (e.id === id ? { ...e, [field]: value } : e))
    )
  }

  const handleBulletToggle = async (
    id: string,
    field: 'show_on_portfolio' | 'include_in_resume',
    value: boolean
  ) => {
    await supabase.from('experience_bullets').update({ [field]: value }).eq('id', id)
    setData(prev =>
      prev.map(e => ({
        ...e,
        bullets: (e.bullets ?? []).map(b =>
          b.id === id ? { ...b, [field]: value } : b
        ),
      }))
    )
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this experience entry?')) return
    await supabase.from('experience').delete().eq('id', id)
    setData(prev => prev.filter(e => e.id !== id))
  }

  const handleAddBullet = async (expId: string) => {
    const desc = prompt('Enter bullet description:')
    if (!desc) return
    const { data: newBullet } = await supabase
      .from('experience_bullets')
      .insert({ experience_id: expId, description: desc, display_order: 0, show_on_portfolio: true, include_in_resume: true })
      .select()
      .single()
    if (newBullet) {
      setData(prev =>
        prev.map(e =>
          e.id === expId
            ? { ...e, bullets: [...(e.bullets ?? []), newBullet] }
            : e
        )
      )
    }
  }

  const handleDeleteBullet = async (expId: string, bulletId: string) => {
    await supabase.from('experience_bullets').delete().eq('id', bulletId)
    setData(prev =>
      prev.map(e =>
        e.id === expId
          ? { ...e, bullets: (e.bullets ?? []).filter(b => b.id !== bulletId) }
          : e
      )
    )
  }

  const handleEditBullet = async (expId: string, bullet: ExperienceBullet) => {
    const desc = prompt('Edit bullet description:', bullet.description)
    if (!desc || desc === bullet.description) return
    await supabase.from('experience_bullets').update({ description: desc }).eq('id', bullet.id)
    setData(prev =>
      prev.map(e =>
        e.id === expId
          ? { ...e, bullets: (e.bullets ?? []).map(b => b.id === bullet.id ? { ...b, description: desc } : b) }
          : e
      )
    )
  }

  const handleSaveNew = async () => {
    setSaving(true)
    const { data: newExp } = await supabase
      .from('experience')
      .insert({ ...form })
      .select('*, bullets:experience_bullets(*)')
      .single()
    if (newExp) setData(prev => [newExp, ...prev])
    setAdding(false)
    setForm(initialForm)
    setSaving(false)
  }

  const handleEditClick = (exp: Experience) => {
    setEditingId(exp.id)
    setEditForm({
      company_name: exp.company_name,
      role_title: exp.role_title,
      location: exp.location || '',
      start_date: exp.start_date || '',
      end_date: exp.end_date || '',
      is_current: exp.is_current,
      show_on_portfolio: exp.show_on_portfolio,
      include_in_resume: exp.include_in_resume,
      display_order: exp.display_order
    })
  }

  const handleSaveEdit = async () => {
    if (!editingId) return
    setSavingEdit(true)
    const { data: updatedExp } = await supabase
      .from('experience')
      .update(editForm)
      .eq('id', editingId)
      .select('*, bullets:experience_bullets(*)')
      .single()
    if (updatedExp) setData(prev => prev.map(e => e.id === editingId ? updatedExp : e))
    setEditingId(null)
    setSavingEdit(false)
  }

  if (loading) return (
    <div className="flex items-center gap-2 py-8" style={{ color: 'var(--text-muted)' }}>
      <Loader2 size={18} className="animate-spin" /> Loading…
    </div>
  )

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Experience</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Manage work history entries and bullet points</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary">
          <Plus size={15} /> Add Experience
        </button>
      </div>

      {/* Add form */}
      {adding && (
        <div className="card mb-6">
          <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>New Experience</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Company Name</label>
              <input className="admin-input" value={form.company_name} onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Role Title</label>
              <input className="admin-input" value={form.role_title} onChange={e => setForm(f => ({ ...f, role_title: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Location</label>
              <input className="admin-input" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Start Date</label>
              <input type="date" className="admin-input" value={form.start_date} onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs" style={{ color: 'var(--text-muted)' }}>End Date (leave blank if current)</label>
              <input type="date" className="admin-input" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} />
            </div>
            <div className="flex items-center gap-3 pt-5">
              <label className="text-sm" style={{ color: 'var(--text)' }}>Is Current Role?</label>
              <ToggleSwitch id="new-is-current" checked={form.is_current} onChange={v => setForm(f => ({ ...f, is_current: v }))} />
            </div>
          </div>
          <div className="flex items-center gap-6 mb-4">
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}>
              <ToggleSwitch id="new-show-portfolio" checked={form.show_on_portfolio} onChange={v => setForm(f => ({ ...f, show_on_portfolio: v }))} />
              Show on Portfolio
            </label>
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}>
              <ToggleSwitch id="new-include-resume" checked={form.include_in_resume} onChange={v => setForm(f => ({ ...f, include_in_resume: v }))} />
              Include in Resume
            </label>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSaveNew} disabled={saving} className="btn-primary">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              Save
            </button>
            <button onClick={() => setAdding(false)} className="btn-ghost">
              <X size={14} /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* Experience list */}
      <div className="flex flex-col gap-4">
        {data.map(exp => (
          <div key={exp.id} className="card">
            {editingId === exp.id ? (
              <div>
                <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Edit Experience</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Company Name</label>
                    <input className="admin-input" value={editForm.company_name} onChange={e => setEditForm(f => ({ ...f, company_name: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Role Title</label>
                    <input className="admin-input" value={editForm.role_title} onChange={e => setEditForm(f => ({ ...f, role_title: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Location</label>
                    <input className="admin-input" value={editForm.location} onChange={e => setEditForm(f => ({ ...f, location: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Start Date</label>
                    <input type="date" className="admin-input" value={editForm.start_date} onChange={e => setEditForm(f => ({ ...f, start_date: e.target.value }))} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs" style={{ color: 'var(--text-muted)' }}>End Date (leave blank if current)</label>
                    <input type="date" className="admin-input" value={editForm.end_date} onChange={e => setEditForm(f => ({ ...f, end_date: e.target.value }))} />
                  </div>
                  <div className="flex items-center gap-3 pt-5">
                    <label className="text-sm" style={{ color: 'var(--text)' }}>Is Current Role?</label>
                    <ToggleSwitch id={`edit-is-current-${exp.id}`} checked={editForm.is_current} onChange={v => setEditForm(f => ({ ...f, is_current: v }))} />
                  </div>
                </div>
                <div className="flex items-center gap-6 mb-4">
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}>
                    <ToggleSwitch id={`edit-show-portfolio-${exp.id}`} checked={editForm.show_on_portfolio} onChange={v => setEditForm(f => ({ ...f, show_on_portfolio: v }))} />
                    Show on Portfolio
                  </label>
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}>
                    <ToggleSwitch id={`edit-include-resume-${exp.id}`} checked={editForm.include_in_resume} onChange={v => setEditForm(f => ({ ...f, include_in_resume: v }))} />
                    Include in Resume
                  </label>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleSaveEdit} disabled={savingEdit} className="btn-primary">
                    {savingEdit ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="btn-ghost">
                    <X size={14} /> Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>{exp.role_title}</h3>
                  <p className="text-sm" style={{ color: 'var(--accent)' }}>{exp.company_name}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {exp.start_date} – {exp.is_current ? 'Present' : exp.end_date}
                    {exp.location ? ` | ${exp.location}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <ToggleSwitch
                        id={`exp-portfolio-${exp.id}`}
                        checked={exp.show_on_portfolio}
                        onChange={v => handleToggle(exp.id, 'show_on_portfolio', v)}
                      />
                      Portfolio
                    </label>
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      <ToggleSwitch
                        id={`exp-resume-${exp.id}`}
                        checked={exp.include_in_resume}
                        onChange={v => handleToggle(exp.id, 'include_in_resume', v)}
                      />
                      Resume
                    </label>
                  </div>
                  <button onClick={() => handleEditClick(exp)} style={{ color: 'var(--accent)' }}>
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(exp.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                    style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                  <button
                    onClick={() => setExpanded(expanded === exp.id ? null : exp.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: 'var(--surface-2)', color: 'var(--text-muted)' }}
                  >
                    {expanded === exp.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>
            )}

            {/* Expanded bullets */}
            {expanded === exp.id && (
              <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Bullet Points</h4>
                  <button onClick={() => handleAddBullet(exp.id)} className="badge cursor-pointer flex items-center gap-1">
                    <Plus size={11} /> Add Bullet
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {(exp.bullets ?? []).sort((a, b) => a.display_order - b.display_order).map(bullet => (
                    <div key={bullet.id} className="flex items-center gap-3 p-3 rounded-lg" style={{ background: 'var(--surface-2)' }}>
                      <p className="flex-1 text-sm" style={{ color: 'var(--text)' }}>{bullet.description}</p>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <label className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                          <ToggleSwitch
                            id={`bullet-portfolio-${bullet.id}`}
                            checked={bullet.show_on_portfolio}
                            onChange={v => handleBulletToggle(bullet.id, 'show_on_portfolio', v)}
                          />
                          Portfolio
                        </label>
                        <label className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                          <ToggleSwitch
                            id={`bullet-resume-${bullet.id}`}
                            checked={bullet.include_in_resume}
                            onChange={v => handleBulletToggle(bullet.id, 'include_in_resume', v)}
                          />
                          Resume
                        </label>
                        <button onClick={() => handleEditBullet(exp.id, bullet)} style={{ color: 'var(--accent)' }}>
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => handleDeleteBullet(exp.id, bullet.id)} style={{ color: '#ef4444' }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                  {!(exp.bullets ?? []).length && (
                    <p className="text-sm" style={{ color: 'var(--text-muted)' }}>No bullets yet. Click "Add Bullet" to start.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
