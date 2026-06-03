'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, Loader2, Check, X, Pencil } from 'lucide-react'
import type { Education } from '@/lib/types'

function ToggleSwitch({ checked, onChange, id }: { checked: boolean; onChange: (v: boolean) => void; id: string }) {
  return (
    <button id={id} onClick={() => onChange(!checked)} className="relative inline-flex items-center w-10 h-5 rounded-full transition-colors duration-200" style={{ background: checked ? 'var(--accent)' : 'var(--border)' }}>
      <span className="absolute w-3.5 h-3.5 rounded-full bg-white transition-transform duration-200" style={{ transform: checked ? 'translateX(22px)' : 'translateX(3px)' }} />
    </button>
  )
}

export default function EducationAdminPage() {
  const [data, setData]     = useState<Education[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const initialForm = { institution: '', degree: '', field: '', specialization: '', start_year: '', end_year: '', cgpa: '', show_on_portfolio: true, include_in_resume: true, display_order: 0 }
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState(initialForm)
  const [savingEdit, setSavingEdit] = useState(false)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: edu } = await supabase.from('education').select('*').order('display_order')
    setData(edu ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleToggle = async (id: string, field: 'show_on_portfolio' | 'include_in_resume', value: boolean) => {
    await supabase.from('education').update({ [field]: value }).eq('id', id)
    setData(prev => prev.map(e => e.id === id ? { ...e, [field]: value } : e))
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this education entry?')) return
    await supabase.from('education').delete().eq('id', id)
    setData(prev => prev.filter(e => e.id !== id))
  }

  const handleSave = async () => {
    setSaving(true)
    const { data: newEdu } = await supabase.from('education').insert({
      ...form,
      start_year: form.start_year ? parseInt(form.start_year) : null,
      end_year:   form.end_year   ? parseInt(form.end_year)   : null,
      cgpa:       form.cgpa       ? parseFloat(form.cgpa)     : null,
    }).select().single()
    if (newEdu) setData(prev => [...prev, newEdu])
    setAdding(false)
    setForm(initialForm)
    setSaving(false)
  }

  const handleEditClick = (edu: Education) => {
    setEditingId(edu.id)
    setEditForm({
      institution: edu.institution,
      degree: edu.degree,
      field: edu.field || '',
      specialization: edu.specialization || '',
      start_year: edu.start_year ? String(edu.start_year) : '',
      end_year: edu.end_year ? String(edu.end_year) : '',
      cgpa: edu.cgpa ? String(edu.cgpa) : '',
      show_on_portfolio: edu.show_on_portfolio,
      include_in_resume: edu.include_in_resume,
      display_order: edu.display_order
    })
  }

  const handleSaveEdit = async () => {
    if (!editingId) return
    setSavingEdit(true)
    const { data: updatedEdu } = await supabase.from('education').update({
      ...editForm,
      start_year: editForm.start_year ? parseInt(editForm.start_year) : null,
      end_year:   editForm.end_year   ? parseInt(editForm.end_year)   : null,
      cgpa:       editForm.cgpa       ? parseFloat(editForm.cgpa)     : null,
    }).eq('id', editingId).select().single()
    if (updatedEdu) setData(prev => prev.map(e => e.id === editingId ? updatedEdu : e))
    setEditingId(null)
    setSavingEdit(false)
  }

  if (loading) return <div className="flex items-center gap-2 py-8" style={{ color: 'var(--text-muted)' }}><Loader2 size={18} className="animate-spin" /> Loading…</div>

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>Education</h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Manage academic background entries</p>
        </div>
        <button onClick={() => setAdding(true)} className="btn-primary"><Plus size={15} /> Add Education</button>
      </div>

      {adding && (
        <div className="card mb-6">
          <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>New Education</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {[['institution','Institution'],['degree','Degree'],['field','Field of Study'],['specialization','Specialization'],['start_year','Start Year'],['end_year','End Year'],['cgpa','CGPA']].map(([key, label]) => (
              <div key={key} className="flex flex-col gap-1">
                <label className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</label>
                <input className="admin-input" value={(form as unknown as Record<string,string>)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-6 mb-4">
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id="edu-portfolio" checked={form.show_on_portfolio} onChange={v => setForm(f => ({ ...f, show_on_portfolio: v }))} />Show on Portfolio</label>
            <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id="edu-resume" checked={form.include_in_resume} onChange={v => setForm(f => ({ ...f, include_in_resume: v }))} />Include in Resume</label>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save</button>
            <button onClick={() => setAdding(false)} className="btn-ghost"><X size={14} /> Cancel</button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {data.map(edu => (
          <div key={edu.id} className="card">
            {editingId === edu.id ? (
              <div>
                <h2 className="text-base font-semibold mb-4" style={{ color: 'var(--text)' }}>Edit Education</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                  {[['institution','Institution'],['degree','Degree'],['field','Field of Study'],['specialization','Specialization'],['start_year','Start Year'],['end_year','End Year'],['cgpa','CGPA']].map(([key, label]) => (
                    <div key={key} className="flex flex-col gap-1">
                      <label className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</label>
                      <input className="admin-input" value={(editForm as unknown as Record<string,string>)[key]} onChange={e => setEditForm(f => ({ ...f, [key]: e.target.value }))} />
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-6 mb-4">
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id={`edit-edu-p-${edu.id}`} checked={editForm.show_on_portfolio} onChange={v => setEditForm(f => ({ ...f, show_on_portfolio: v }))} />Show on Portfolio</label>
                  <label className="flex items-center gap-2 text-sm" style={{ color: 'var(--text)' }}><ToggleSwitch id={`edit-edu-r-${edu.id}`} checked={editForm.include_in_resume} onChange={v => setEditForm(f => ({ ...f, include_in_resume: v }))} />Include in Resume</label>
                </div>
                <div className="flex gap-3">
                  <button onClick={handleSaveEdit} disabled={savingEdit} className="btn-primary">{savingEdit ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save</button>
                  <button onClick={() => setEditingId(null)} className="btn-ghost"><X size={14} /> Cancel</button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold" style={{ color: 'var(--text)' }}>{edu.degree}{edu.field ? ` — ${edu.field}` : ''}</h3>
                  {edu.specialization && <p className="text-sm" style={{ color: 'var(--accent)' }}>Specialization: {edu.specialization}</p>}
                  <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{edu.institution}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{edu.start_year} – {edu.end_year}{edu.cgpa ? ` | CGPA: ${edu.cgpa}` : ''}</p>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="flex flex-col gap-1.5">
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}><ToggleSwitch id={`edu-p-${edu.id}`} checked={edu.show_on_portfolio} onChange={v => handleToggle(edu.id, 'show_on_portfolio', v)} />Portfolio</label>
                    <label className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}><ToggleSwitch id={`edu-r-${edu.id}`} checked={edu.include_in_resume} onChange={v => handleToggle(edu.id, 'include_in_resume', v)} />Resume</label>
                  </div>
                  <button onClick={() => handleEditClick(edu)} style={{ color: 'var(--accent)' }}><Pencil size={15} /></button>
                  <button onClick={() => handleDelete(edu.id)} style={{ color: '#ef4444' }}><Trash2 size={15} /></button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
