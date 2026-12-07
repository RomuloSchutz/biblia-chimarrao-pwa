import React from 'react'

const media = 'https://srabzgokulsiujusbqxl.supabase.co/storage/v1/object/public/book-media/6b4bd1c9-1e0e-407f-a001-a99ab63a6d19'

export default function DesejoEsperancaIlustrada({ onBack, onHome }) {
  return <main className="dashboard">
    <header className="dash-header"><div><strong>BÍBLIA + CHIMARRÃO</strong><small>Obra de Romulo Schutz</small></div><div className="header-actions"><button className="logout" onClick={onBack}>← Livros</button><button className="logout" onClick={onHome}>⌂ Início</button></div></header>
    <section className="author-work-detail">
      <div className="author-work-detail-cover"><img src={media + '/01-capa-frontal.png'} alt="Capa de Entre o Desejo e a Esperança — Edição Ilustrada"/></div>
      <div className="author-work-detail-copy">
        <span className="author-work-status">EDIÇÃO ILUSTRADA · EM PREPARAÇÃO</span>
        <h1 style={{color:'#f9ebcf'}}>Entre o Desejo e a Esperança — Edição Ilustrada</h1>
        <h2 style={{color:'#dab77a'}}>Como aquilo em que confiamos transforma o que fazemos</h2>
        <p>Uma reflexão bíblica sobre desejo, espera e esperança, organizada nos movimentos de ação, reação e transformação, com Cristo no centro.</p>
        <p><strong>Romulo Schutz</strong></p><p>Preço definido: <strong>R$ 24,90</strong> · Disponibilidade para compra ainda não liberada.</p>
      </div>
    </section>
    <section className="author-work-editorial"><p className="eyebrow" style={{color:'#dab77a'}}>APRESENTAÇÃO DA OBRA</p><article><h2 style={{color:'#f9ebcf'}}>Sinopse</h2><p>O que acontece com a nossa esperança quando a vida toma um rumo diferente do que imaginamos? Um desejo pode orientar planos e esforços, mas também pode receber o peso de uma certeza: a de que só haverá sentido se tudo acontecer de determinada maneira. Quando a realidade contraria esse roteiro, nossas respostas revelam em que depositamos a confiança.</p><p>O livro acompanha essa experiência em três movimentos — ação, reação e transformação. Examina a espera, o sofrimento, as fugas que procuramos, a dificuldade de rever certezas e as promessas religiosas que fazem da prosperidade uma medida da fé. As Escrituras conduzem o percurso, em diálogo com a história, a teologia, a filosofia e contribuições da psicanálise.</p><p>O centro da reflexão é Jesus Cristo, crucificado e ressuscitado: nele encontramos esperança para viver com responsabilidade, receber cuidado e continuar quando a resposta esperada demora.</p></article></section>
    <section className="author-work-editorial"><p className="eyebrow" style={{color:'#dab77a'}}>TRÊS MOVIMENTOS DE REFLEXÃO</p><article><h2 style={{color:'#f9ebcf'}}>Desejo, confiança e transformação</h2><h3 style={{color:'#dab77a'}}>O que desejamos</h3><p>O que imaginamos e o lugar que damos aos bens, às expectativas e à aprovação.</p><h3 style={{color:'#dab77a'}}>Em que confiamos</h3><p>Como atravessar a demora e a dor sem transformar resultados em medida do valor de uma pessoa.</p><h3 style={{color:'#dab77a'}}>O que nos transforma</h3><p>O cuidado da igreja, o exame dos ensinamentos e a crítica à fé tratada como contrato de benefícios. A esperança em Cristo sustenta escolhas, relações e transformação no presente.</p></article></section>
    <section className="author-work-editorial"><p className="eyebrow" style={{color:'#dab77a'}}>MAPA MENTAL DA OBRA</p><article><h2 style={{color:'#f9ebcf'}}>Uma visão do percurso</h2><img src={media + '/03-mapa-mental.png'} alt="Mapa mental de Entre o Desejo e a Esperança — Edição Ilustrada" style={{display:'block',width:'100%',height:'auto',borderRadius:12}} loading="lazy"/></article></section>
    <section className="author-work-editorial edition-spread-section"><p className="eyebrow" style={{color:'#dab77a'}}>CONHEÇA A EDIÇÃO</p><article><h2 style={{color:'#f9ebcf'}}>Capa aberta</h2><p>Veja a composição editorial da edição ilustrada.</p><a className="edition-spread-link" href={media + '/02-capa-aberta.png'} target="_blank" rel="noreferrer"><img className="edition-spread-image" src={media + '/02-capa-aberta.png'} alt="Capa aberta de Entre o Desejo e a Esperança — Edição Ilustrada" loading="lazy"/><span>Clique para ampliar a capa aberta</span></a></article></section>
    <section className="author-work-editorial"><article><h2 style={{color:'#f9ebcf'}}>Do autor para o leitor</h2><figure style={{margin:'1.5rem 0'}}><img style={{width:'100%',height:'auto',borderRadius:12}} src={media + '/04-foto-autor-romulo-schutz.webp'} alt="Romulo Schutz, autor" loading="lazy"/></figure></article></section>
    <section className="author-content-heading"><p className="eyebrow">SITUAÇÃO EDITORIAL</p><h2>Em preparação</h2><p>Esta edição está em preparação. A apresentação editorial já pode ser conhecida; a liberação do livro digital e a abertura das vendas serão comunicadas quando estiverem oficialmente disponíveis.</p></section>
  </main>
}
