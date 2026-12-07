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
        <p>Uma reflexão ilustrada sobre a relação entre aquilo que desejamos, aquilo em que depositamos nossa confiança e as escolhas que fazemos ao longo da vida. A obra convida o leitor a observar como expectativas, decisões e experiências podem conduzir a amadurecimento, transformação e esperança.</p>
        <p><strong>Romulo Schutz</strong></p>
      </div>
    </section>
    <section className="author-work-editorial"><p className="eyebrow" style={{color:'#dab77a'}}>APRESENTAÇÃO DA OBRA</p><article><h2 style={{color:'#f9ebcf'}}>Sinopse</h2><p>O desejo faz parte da experiência humana. Desejamos construir, conquistar, pertencer e encontrar sentido. Mas nem todo desejo conduz ao caminho que imaginamos, e nem toda espera é perda de tempo. Esta edição ilustrada propõe uma reflexão sobre como aquilo em que confiamos influencia nossas atitudes, nossas reações e a direção que damos à própria vida.</p><p>Entre expectativas e realidade, a esperança não é uma fuga do presente: é uma força que ajuda a atravessá-lo com consciência, responsabilidade e fé.</p></article></section>
    <section className="author-work-editorial"><p className="eyebrow" style={{color:'#dab77a'}}>TRÊS MOVIMENTOS DE REFLEXÃO</p><article><h2 style={{color:'#f9ebcf'}}>Desejo, confiança e transformação</h2><h3 style={{color:'#dab77a'}}>O que desejamos</h3><p>Reconhecer os desejos que orientam nossas escolhas e perguntar de onde eles nascem.</p><h3 style={{color:'#dab77a'}}>Em que confiamos</h3><p>Perceber como nossas convicções, expectativas e referências influenciam a maneira de reagir às circunstâncias.</p><h3 style={{color:'#dab77a'}}>O que nos transforma</h3><p>Compreender que a esperança amadurece quando se torna atitude, perseverança e compromisso com aquilo que reconhecemos como verdadeiro.</p></article></section>
    <section className="author-work-editorial"><p className="eyebrow" style={{color:'#dab77a'}}>MAPA MENTAL DA OBRA</p><article><h2 style={{color:'#f9ebcf'}}>Uma visão do percurso</h2><img src={media + '/03-mapa-mental.png'} alt="Mapa mental de Entre o Desejo e a Esperança — Edição Ilustrada" style={{display:'block',width:'100%',height:'auto',borderRadius:12}} loading="lazy"/></article></section>
    <section className="author-work-editorial edition-spread-section"><p className="eyebrow" style={{color:'#dab77a'}}>CONHEÇA A EDIÇÃO</p><article><h2 style={{color:'#f9ebcf'}}>Capa aberta</h2><p>Veja a composição editorial da edição ilustrada.</p><a className="edition-spread-link" href={media + '/02-capa-aberta.png'} target="_blank" rel="noreferrer"><img className="edition-spread-image" src={media + '/02-capa-aberta.png'} alt="Capa aberta de Entre o Desejo e a Esperança — Edição Ilustrada" loading="lazy"/><span>Clique para ampliar a capa aberta</span></a></article></section>
    <section className="author-work-editorial"><article><h2 style={{color:'#f9ebcf'}}>Do autor para o leitor</h2><figure style={{margin:'1.5rem 0'}}><img style={{width:'100%',height:'auto',borderRadius:12}} src={media + '/04-foto-autor-romulo-schutz.webp'} alt="Romulo Schutz, autor" loading="lazy"/></figure></article></section>
    <section className="author-content-heading"><p className="eyebrow">SITUAÇÃO EDITORIAL</p><h2>Em preparação</h2><p>Esta edição está em preparação. A apresentação editorial já pode ser conhecida; a liberação do livro digital e a abertura das vendas serão comunicadas quando estiverem oficialmente disponíveis.</p></section>
  </main>
}
