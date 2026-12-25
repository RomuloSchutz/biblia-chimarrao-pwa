import React, { useEffect, useMemo, useState } from 'react'

const INDEX_URL = '/bible/blivre/index.json'
const CACHE_PREFIX = '/bible/blivre/'

export default function BibleReader({ onBack }) {
  const [index,setIndex] = useState(null)
  const [bookId,setBookId] = useState('gen')
  const [chapter,setChapter] = useState(1)
  const [booksData,setBooksData] = useState({})
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [fontSize,setFontSize] = useState(19)
  const [highContrast,setHighContrast] = useState(false)

  useEffect(() => {
    let active = true
    fetch(INDEX_URL).then(r => { if(!r.ok) throw new Error('Não foi possível carregar o índice bíblico.'); return r.json() })
      .then(data => { if(active){setIndex(data);setLoading(false)} })
      .catch(e => { if(active){setError(e.message || 'Falha ao carregar a Bíblia.');setLoading(false)} })
    return () => { active = false }
  }, [])

  const selectedBook = index?.books.find(b => b[0] === bookId)
  const batchFile = selectedBook?.[3]
  useEffect(() => {
    if(!batchFile || booksData[batchFile]) return
    let active = true
    setLoading(true);setError('')
    fetch(CACHE_PREFIX + batchFile).then(r => {if(!r.ok) throw new Error('Não foi possível carregar este conjunto de livros.');return r.json()})
      .then(data => {if(active){setBooksData(old=>({...old,[batchFile]:data.books || {[data.id]:data}}));setLoading(false)}})
      .catch(e => {if(active){setError(e.message || 'Falha ao carregar o texto.');setLoading(false)}})
    return () => {active=false}
  }, [batchFile,booksData])

  const bookData = batchFile ? booksData[batchFile]?.[bookId] : null
  const verses = bookData?.chapters?.[chapter] || []
  const chapterOptions = useMemo(() => selectedBook ? Array.from({length:selectedBook[2]},(_,i)=>i+1) : [], [selectedBook])

  function changeBook(nextId) { setBookId(nextId);setChapter(1); }
  function moveChapter(delta) {
    if(!index || !selectedBook) return
    const pos=index.books.findIndex(b=>b[0]===bookId)
    if(delta>0 && chapter<selectedBook[2]) setChapter(chapter+1)
    else if(delta<0 && chapter>1) setChapter(chapter-1)
    else {
      const next=index.books[pos+delta]
      if(next){setBookId(next[0]);setChapter(delta>0?1:next[2])}
    }
  }

  if(!index && loading) return <main className="dashboard" style={{padding:24}}><p>Carregando a Bíblia...</p></main>
  if(!index) return <main className="dashboard" style={{padding:24}}><button className="logout" onClick={onBack}>← Voltar</button><p role="alert">{error}</p></main>

  return <main className="dashboard" style={{maxWidth:900,margin:'0 auto',padding:20}}>
    <header className="dash-header"><div><strong>BÍBLIA + CHIMARRÃO</strong><small>Leitor da Bíblia Sagrada</small></div><button className="logout" onClick={onBack}>← Voltar</button></header>
    <section style={{marginTop:20,padding:18,borderRadius:16,background:'var(--card, #fff)',color:'var(--text, #222)'}}>
      <p className="eyebrow">BÍBLIA SAGRADA · BÍBLIA LIVRE</p>
      <h1 style={{marginTop:4}}>Leia a Palavra</h1>
      <div style={{display:'grid',gridTemplateColumns:'minmax(0,2fr) minmax(100px,1fr)',gap:10}}>
        <label>Livro<select aria-label="Livro bíblico" value={bookId} onChange={e=>changeBook(e.target.value)} style={{display:'block',width:'100%',padding:12,borderRadius:8,marginTop:5}}>{index.books.map(b=><option key={b[0]} value={b[0]}>{b[1]}</option>)}</select></label>
        <label>Capítulo<select aria-label="Capítulo" value={chapter} onChange={e=>setChapter(Number(e.target.value))} style={{display:'block',width:'100%',padding:12,borderRadius:8,marginTop:5}}>{chapterOptions.map(n=><option key={n} value={n}>{n}</option>)}</select></label>
      </div>
      <div style={{display:'flex',gap:8,flexWrap:'wrap',alignItems:'center',marginTop:14}}>
        <button className="logout" onClick={()=>setFontSize(v=>Math.max(15,v-1))} aria-label="Diminuir fonte">A−</button>
        <button className="logout" onClick={()=>setFontSize(v=>Math.min(28,v+1))} aria-label="Aumentar fonte">A+</button>
        <button className="logout" onClick={()=>setHighContrast(v=>!v)}>{highContrast?'Contraste normal':'Alto contraste'}</button>
        <span style={{fontSize:13,opacity:.75}}>Fonte: {fontSize}px</span>
      </div>
    </section>
    <article aria-live="polite" style={{marginTop:16,padding:22,borderRadius:16,background:highContrast?'#111':'#f7f2e8',color:highContrast?'#fff':'#28251f',lineHeight:1.85,fontSize, minHeight:240}}>
      <h2 style={{fontSize:Math.max(22,fontSize+5),marginTop:0}}>{selectedBook?.[1]} {chapter}</h2>
      {loading?<p>Carregando capítulo...</p>:error?<p role="alert">{error}</p>:verses.length?verses.map(v=><p key={v.v} style={{margin:'0 0 10px'}}><sup style={{fontSize:'.68em',fontWeight:700,marginRight:5,opacity:.7}}>{v.v}</sup>{v.t}</p>):<p>Este capítulo ainda não está disponível neste conjunto.</p>}
    </article>
    <nav aria-label="Navegação entre capítulos" style={{display:'flex',justifyContent:'space-between',gap:10,marginTop:14}}>
      <button className="logout" onClick={()=>moveChapter(-1)} disabled={index.books[0][0]===bookId&&chapter===1}>← Anterior</button>
      <button className="logout" onClick={()=>moveChapter(1)} disabled={index.books.at(-1)[0]===bookId&&chapter===selectedBook?.[2]}>Próximo →</button>
    </nav>
    <footer style={{marginTop:22,padding:14,fontSize:12,lineHeight:1.6,opacity:.8}}>
      <strong>{index.translation} — {index.license}</strong><br/>{index.attribution}<br/><a href={index.sourceUrl} target="_blank" rel="noreferrer">Informações da tradução e licença</a>
    </footer>
  </main>
}
