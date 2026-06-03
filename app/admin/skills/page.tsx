'use client'

export const dynamic = 'force-dynamic'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Trash2, Loader2, Pencil, Check, X } from 'lucide-react'
import type { Skill } from '@/lib/types'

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

export default function SkillsAdminPage() {
  const [data, setData]     = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const initialForm = { category: '', skill_name: '', show_on_portfolio: true, include_in_resume: true, display_order: 0 }
  const [form, setForm]     = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState(initialForm)
  const [savingEdit, setSavingEdit] = useState(false)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: skills } = await supabase.from('skills').select('*').order('category').order('display_order')
    setData(skills ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const grouped = data.reduce<Record<string, Skill[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = []
    acc[s.category].push(s)
    return acc
  }, {})

  const handleToggle = async (id: string, field: 'show_on_portfolio' | 'include_in_resume', value: boolean) => {
    await supabase.from('skills').update({ [field]: value }).eq('id', id)
    setData(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s))
  }

  const handleDelete = async (id: string) => {
    await supabase.from('skills').delete().eq('id', id)
    setData(prev => prev.filter(s => s.id !== id))
  }

  const handleAdd = async () => {
    if (!form.category || !form.skill_name) return
    setSaving(true)
    const { data: newSkill } = await supabase.from('skills').insert(form).select().single()
    if (newSkill) setData(prev => [...prev, newSkill])
    setForm(f => ({ ...f, skill_name: '' }))
    setSaving(false)
  }

  const handleEditClick = (skill: Skill) => {
    setEditingId(skill.id)
    setEditForm({
      category: skill.category,
      skill_name: skill.skill_name,
      show_on_portfolio: skill.show_on_portfolio,
      include_in_resume: skill.include_in_resume,
      display_order: skill.display_order
    })
  }

  const handleSaveEdit = async () => {
    if (!editingId || !editForm.category || !editForm.skill_name) return
    setSavingEdit(true)
    const { data: updatedSkill } = await supabase.from('skills').update(editForm).eq('id', editingId).select().single()
    if (updatedSkill) setData(prev => prev.map(s => s.id === editingId ? updatedSkill : s))
    setEditingId(null)
    setSavingEdit(false)
  }

  if (loading) return <div className="flex items-center gap-2 py-8" style={{ color: 'var(--text-muted)' }}><Loader2 size={18} className="animate-spin" /> Loading…</div>

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text)' }}>Skills</h1>
      <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>Manage technical skills grouped by category</p>

      {/* Add form */}
      <div className="card mb-6">
        <h2 className="text-sm font-semibold mb-3" style={{ color: 'var(--text)' }}>Add Skill</h2>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex flex-col gap-1">
            <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Category</label>
            <input className="admin-input" placeholder="e.g. Cloud Technologies" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Skill Name</label>
            <input className="admin-input" placeholder="e.g. BigQuery" value={form.skill_name} onChange={e => setForm(f => ({ ...f, skill_name: e.target.value }))} />
          </div>
          <label className="flex items-center gap-2 text-sm pb-0.5" style={{ color: 'var(--text)' }}>
            <ToggleSwitch id="skill-portfolio" checked={form.show_on_portfolio} onChange={v => setForm(f => ({ ...f, show_on_portfolio: v }))} />
            Portfolio
          </label>
          <label className="flex items-center gap-2 text-sm pb-0.5" style={{ color: 'var(--text)' }}>
            <ToggleSwitch id="skill-resume" checked={form.include_in_resume} onChange={v => setForm(f => ({ ...f, include_in_resume: v }))} />
            Resume
          </label>
          <button onClick={handleAdd} disabled={saving} className="btn-primary pb-0.5">
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
            Add
          </button>
        </div>
      </div>

      {/* Grouped skill list */}
      {Object.entries(grouped).map(([category, skills]) => (
        <div key={category} className="card mb-4">
          <h3 className="text-xs font-mono font-semibold uppercase tracking-widest mb-3" style={{ color: 'var(--accent)' }}>{category}</h3>
          <div className="flex flex-col gap-2">
            {skills.map(skill => (
              <div key={skill.id}>
                {editingId === skill.id ? (
                  <div className="flex flex-wrap items-end gap-3 p-3 rounded-lg border border-dashed" style={{ borderColor: 'var(--accent)', background: 'var(--surface-2)' }}>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Category</label>
                      <input className="admin-input py-1 text-sm" value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))} />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs" style={{ color: 'var(--text-muted)' }}>Skill Name</label>
                      <input className="admin-input py-1 text-sm" value={editForm.skill_name} onChange={e => setEditForm(f => ({ ...f, skill_name: e.target.value }))} />
                    </div>
                    <label className="flex items-center gap-1.5 text-xs pb-1" style={{ color: 'var(--text)' }}>
                      <ToggleSwitch id={`edit-skill-p-${skill.id}`} checked={editForm.show_on_portfolio} onChange={v => setEditForm(f => ({ ...f, show_on_portfolio: v }))} />
                      Portfolio
                    </label>
                    <label className="flex items-center gap-1.5 text-xs pb-1" style={{ color: 'var(--text)' }}>
                      <ToggleSwitch id={`edit-skill-r-${skill.id}`} checked={editForm.include_in_resume} onChange={v => setEditForm(f => ({ ...f, include_in_resume: v }))} />
                      Resume
                    </label>
                    <button onClick={handleSaveEdit} disabled={savingEdit} className="btn-primary py-1.5 px-3 pb-1" style={{ height: '32px' }}>
                      {savingEdit ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    </button>
                    <button onClick={() => setEditingId(null)} className="btn-ghost py-1.5 px-3 pb-1" style={{ height: '32px' }}>
                      <X size={13} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between p-2 rounded-lg" style={{ background: 'var(--surface-2)' }}>
                    <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>{skill.skill_name}</span>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <ToggleSwitch id={`skill-p-${skill.id}`} checked={skill.show_on_portfolio} onChange={v => handleToggle(skill.id, 'show_on_portfolio', v)} />
                        Portfolio
                      </label>
                      <label className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <ToggleSwitch id={`skill-r-${skill.id}`} checked={skill.include_in_resume} onChange={v => handleToggle(skill.id, 'include_in_resume', v)} />
                        Resume
                      </label>
                      <button onClick={() => handleEditClick(skill)} style={{ color: 'var(--accent)' }}><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(skill.id)} style={{ color: '#ef4444' }}><Trash2 size={14} /></button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
