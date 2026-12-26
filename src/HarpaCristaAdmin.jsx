import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase.js'

const emptyForm = { number: '', title: '', theme: '', reference: '', notes: '' }

function fromRow(row) {
  return { id: row.id, number: row.hymn_number || '', title: row.title || '', theme: row.theme || '', reference: row.bible_reference || '', notes: row.admin_notes || '' }
}

export default function HarpaCristaAdmin({ isAdmin = false, onBack }) {
  const [hymns, setHymns] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    async function loadCatalog() {
      if (!isAdmin || !supabase) { setLoading(false); return }
      setLoading(true)
      const { data, error } = await supabase.from('harpa_hymn_catalog')
        .select('id,hymn_number,title,theme,bible_reference,admin_notes,updated_at')
        .order('hymn_number', { ascending: true })
      if (!active) return
      if (error) {
        setMessage('Não foi possível carregar o catálogo: ' + error.message)
        setHymns([])
      } else {
        setHymns((data || []).map(fromRow))
        setMessage('')
      }
      setLoading(false)
    }
    loadCatalog()
    return () => { active = false }
  }, [isAdmin])

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR')
    return [...hymns].filter(item => !term || [item.number, item.title, item.theme, item.reference].join(' ').toLocaleLowerCase('pt-BR').includes(term))
      .sort((a, b) => String(a.number).localeCompare(String(b.number), 'pt-BR', { numeric: true }))
  }, [hymns, search])

  if (!isAdmin) return (
    <main className="dashboard" style={{ maxWidth: 760, margin: '0 auto', padding: 24 }}>
      <button className="logout" onClick={onBack}>← Voltar</button>
      <section className="support-page" style={{ marginTop: 24 }}>
        <p className="eyebrow">HARPA CRISTÃ</p><h1>Acesso reservado</h1>
        <p>Esta área é exclusiva do administrador.</p>
      </section>
    </main>
  )

  function updateField(field, value) { setForm(current => ({ ...current, [field]: value })) }

  async function saveHymn(event) {
    event.preventDefault()
    const title = form.title.trim()
    if (!title || !supabase || saving) return
    setSaving(true); setMessage('')
    const payload = {
      hymn_number: form.number.trim(),
      title,
      theme: form.theme.trim(),
      bible_reference: form.reference.trim(),
      admin_notes: form.notes.trim()
    }
    const result = editingId
      ? await supabase.from('harpa_hymn_catalog').update(payload).eq('id', editingId).select('id,hymn_number,title,theme,bible_reference,admin_notes').single()
      : await supabase.from('harpa_hymn_catalog').insert(payload).select('id,hymn_number,title,theme,bible_reference,admin_notes').single()
    if (result.error) {
      setMessage('Não foi possível salvar: ' + result.error.message)
    } else {
      const saved = fromRow(result.data)
      setHymns(current => editingId ? current.map(item => item.id === editingId ? saved : item) : [...current, saved])
      setForm(emptyForm); setEditingId(null)
      setMessage(editingId ? 'Registro atualizado e sincronizado.' : 'Hino cadastrado e sincronizado.')
    }
    setSaving(false)
  }

  function editHymn(item) {
    setForm({ number: item.number || '', title: item.title || '', theme: item.theme || '', reference: item.reference || '', notes: item.notes || '' })
    setEditingId(item.id); setMessage(''); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function deleteHymn(id) {
    if (!window.confirm('Excluir este registro administrativo?')) return
    setSaving(true); setMessage('')
    const { error } = await supabase.from('harpa_hymn_catalog').delete().eq('id', id)
    if (error) setMessage('Não foi possível excluir: ' + error.message)
    else {
      setHymns(current => current.filter(item => item.id !== id))
      if (editingId === id) { setEditingId(null); setForm(emptyForm) }
      setMessage('Registro excluído e sincronizado.')
    }
    setSaving(false)
  }

  function exportCatalog() {
    const blob = new Blob([JSON.stringify({ format: 'biblia-chimarrao-harpa-admin-v1', exported_at: new Date().toISOString(), hymns }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'catalogo-administrativo-harpa.json'; anchor.click()
    URL.revokeObjectURL(url); setMessage('Cópia do catálogo administrativo exportada.')
  }

  return (
    <main className="dashboard" style={{ maxWidth: 900, margin: '0 auto', padding: 20 }}>
      <header className="dash-header">
        <div><strong>BÍBLIA + CHIMARRÃO</strong><small>Administração · Harpa Cristã</small></div>
        <button className="logout" onClick={onBack}>← Voltar</button>
      </header>
      <section className="support-page" style={{ marginTop: 20 }}>
        <p className="eyebrow">MÓDULO ADMINISTRATIVO</p><h1>Harpa Cristã</h1>
        <p>Área privada para organizar o catálogo e os dados administrativos dos hinos.</p>
        <div role="status" style={{ border: '1px solid #b78a43', borderRadius: 12, padding: 14, margin: '18px 0' }}>
          <strong>Conteúdo protegido bloqueado — aguardando autorização da CPAD</strong>
          <p style={{ marginBottom: 0 }}>O cadastro de letras, partituras e gravações permanece desabilitado. O acesso administrativo, por si só, não substitui a licença de reprodução digital.</p>
        </div>
        <h2>{editingId ? 'Editar registro do hino' : 'Cadastrar hino no catálogo'}</h2>
        <form onSubmit={saveHymn} style={{ display: 'grid', gap: 12 }}>
          <label>Número do hino<input inputMode="numeric" value={form.number} onChange={e => updateField('number', e.target.value)} placeholder="Ex.: 001" /></label>
          <label>Título do hino *<input value={form.title} onChange={e => updateField('title', e.target.value)} placeholder="Título para identificação administrativa" required /></label>
          <label>Tema ou categoria<input value={form.theme} onChange={e => updateField('theme', e.target.value)} placeholder="Ex.: fé, esperança, gratidão" /></label>
          <label>Referência bíblica<input value={form.reference} onChange={e => updateField('reference', e.target.value)} placeholder="Ex.: Salmo 23" /></label>
          <label>Notas administrativas<textarea value={form.notes} onChange={e => updateField('notes', e.target.value)} rows={3} placeholder="Observações sobre organização, revisão ou autorização" /></label>
          <label style={{ opacity: .65 }}>Letra do hino<textarea value="" disabled rows={4} placeholder="Indisponível até autorização formal da CPAD." /></label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="submit" disabled={saving || loading}>{saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Adicionar ao catálogo'}</button>
            {editingId && <button type="button" className="logout" disabled={saving} onClick={() => { setEditingId(null); setForm(emptyForm) }}>Cancelar edição</button>}
          </div>
        </form>
        {message && <p role="status" aria-live="polite" style={{ marginTop: 12 }}>{message}</p>}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
          <h2 style={{ margin: 0 }}>Catálogo administrativo ({hymns.length})</h2>
          <button type="button" className="logout" onClick={exportCatalog} disabled={!hymns.length}>Exportar cópia JSON</button>
        </div>
        <label style={{ display: 'block', marginTop: 12 }}>Buscar hino<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por número, título, tema ou referência" /></label>
        {loading ? <p style={{ marginTop: 16 }}>Carregando catálogo seguro...</p> : filtered.length ? <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
          {filtered.map(item => <article key={item.id} style={{ border: '1px solid rgba(183,138,67,.55)', borderRadius: 12, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div><strong>{(item.number ? item.number + ' · ' : '') + item.title}</strong>
                {item.theme && <p style={{ margin: '6px 0 0' }}>Tema: {item.theme}</p>}
                {item.reference && <small>Referência: {item.reference}</small>}
                {item.notes && <p style={{ margin: '6px 0 0' }}>{item.notes}</p>}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'start' }}>
                <button type="button" disabled={saving} onClick={() => editHymn(item)}>Editar</button>
                <button type="button" className="logout" disabled={saving} onClick={() => deleteHymn(item.id)}>Excluir</button>
              </div>
            </div>
            <small style={{ display: 'block', marginTop: 10, opacity: .7 }}>Registro administrativo sincronizado · letra não cadastrada</small>
          </article>)}
        </div> : <p style={{ marginTop: 16 }}>Nenhum hino cadastrado ainda. Use o formulário acima para organizar os registros.</p>}
        <p style={{ marginTop: 24, fontSize: 13, opacity: .75 }}>Os registros ficam no banco seguro do projeto Bíblia + Chimarrão e são sincronizados entre seus dispositivos. O acesso é validado também pelo banco de dados, não apenas pela tela do aplicativo.</p>
      </section>
    </main>
  )
}
