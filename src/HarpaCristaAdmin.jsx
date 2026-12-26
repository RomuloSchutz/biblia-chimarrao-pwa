import React, { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'biblia-chimarrao-harpa-admin-catalog-v1'
const emptyForm = { number: '', title: '', theme: '', reference: '', notes: '' }

function readCatalog() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch { return [] }
}

export default function HarpaCristaAdmin({ isAdmin = false, onBack }) {
  const [hymns, setHymns] = useState(readCatalog)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(hymns)) }
    catch { setMessage('Não foi possível salvar neste aparelho. Verifique o espaço disponível no navegador.') }
  }, [hymns])

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR')
    return [...hymns].filter(item => !term || [item.number, item.title, item.theme, item.reference].join(' ').toLocaleLowerCase('pt-BR').includes(term))
      .sort((a, b) => Number(a.number || 0) - Number(b.number || 0))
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

  function saveHymn(event) {
    event.preventDefault()
    const title = form.title.trim()
    if (!title) { setMessage('Informe o título do hino para salvar o registro.'); return }
    const record = { ...form, number: form.number.trim(), title, theme: form.theme.trim(), reference: form.reference.trim(), notes: form.notes.trim(), id: editingId || (globalThis.crypto?.randomUUID?.() || String(Date.now())), updatedAt: new Date().toISOString() }
    setHymns(current => editingId ? current.map(item => item.id === editingId ? record : item) : [...current, record])
    setForm(emptyForm); setEditingId(null)
    setMessage(editingId ? 'Registro atualizado neste aparelho.' : 'Hino cadastrado neste aparelho.')
  }

  function editHymn(item) {
    setForm({ number: item.number || '', title: item.title || '', theme: item.theme || '', reference: item.reference || '', notes: item.notes || '' })
    setEditingId(item.id); setMessage(''); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function deleteHymn(id) {
    if (!window.confirm('Excluir este registro administrativo?')) return
    setHymns(current => current.filter(item => item.id !== id))
    if (editingId === id) { setEditingId(null); setForm(emptyForm) }
    setMessage('Registro excluído deste aparelho.')
  }

  function exportCatalog() {
    const blob = new Blob([JSON.stringify({ format: 'biblia-chimarrao-harpa-admin-v1', hymns }, null, 2)], { type: 'application/json' })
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
            <button type="submit">{editingId ? 'Salvar alterações' : 'Adicionar ao catálogo'}</button>
            {editingId && <button type="button" className="logout" onClick={() => { setEditingId(null); setForm(emptyForm) }}>Cancelar edição</button>}
          </div>
        </form>
        {message && <p role="status" aria-live="polite" style={{ marginTop: 12 }}>{message}</p>}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
          <h2 style={{ margin: 0 }}>Catálogo administrativo ({hymns.length})</h2>
          <button type="button" className="logout" onClick={exportCatalog} disabled={!hymns.length}>Exportar cópia JSON</button>
        </div>
        <label style={{ display: 'block', marginTop: 12 }}>Buscar hino<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por número, título, tema ou referência" /></label>
        {filtered.length ? <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
          {filtered.map(item => <article key={item.id} style={{ border: '1px solid rgba(183,138,67,.55)', borderRadius: 12, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div><strong>{(item.number ? item.number + ' · ' : '') + item.title}</strong>
                {item.theme && <p style={{ margin: '6px 0 0' }}>Tema: {item.theme}</p>}
                {item.reference && <small>Referência: {item.reference}</small>}
                {item.notes && <p style={{ margin: '6px 0 0' }}>{item.notes}</p>}
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'start' }}>
                <button type="button" onClick={() => editHymn(item)}>Editar</button>
                <button type="button" className="logout" onClick={() => deleteHymn(item.id)}>Excluir</button>
              </div>
            </div>
            <small style={{ display: 'block', marginTop: 10, opacity: .7 }}>Registro administrativo local · letra não cadastrada</small>
          </article>)}
        </div> : <p style={{ marginTop: 16 }}>Nenhum hino cadastrado ainda. Use o formulário acima para organizar os registros.</p>}
        <p style={{ marginTop: 24, fontSize: 13, opacity: .75 }}>Os registros são salvos somente no armazenamento deste navegador/aparelho. Use a exportação JSON para guardar uma cópia. Ainda não há sincronização com outros dispositivos nem publicação para leitores.</p>
      </section>
    </main>
  )
}
