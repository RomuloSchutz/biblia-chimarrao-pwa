import React from 'react'
import book from './desejo-esperanca.json'
import { formatCommercialPrice } from './lib/commercial-catalog-api.js'

const cover = 'https://srabzgokulsiujusbqxl.supabase.co/storage/v1/object/public/covers/entre-o-desejo-e-a-esperanca-capa-frontal.png'

export default function DesejoEsperancaIlustrada({ onBack, onHome, product, onBuy }) {
  const ready = Boolean(product)
  const active = Boolean(product?.isActive)
  const price = ready ? formatCommercialPrice(product.amountCents, product.currency) : ''

  return <main className="dashboard">
    <header className="dash-header">
      <div><strong>BÍBLIA + CHIMARRÃO</strong><small>Obra de Romulo Schutz</small></div>
      <div className="header-actions">
        <button className="logout" onClick={onBack}>← Livros</button>
        <button className="logout" onClick={onHome}>⌂ Início</button>
      </div>
    </header>

    <section className="author-work-detail">
      <div className="author-work-detail-cover"><img src={cover} alt="Capa da edição ilustrada de Entre o Desejo e a Esperança" /></div>
      <div className="author-work-detail-copy">
        <span className="author-work-status">{active ? 'EDIÇÃO DISPONÍVEL' : 'EDIÇÃO EM PREPARAÇÃO'}</span>
        <h1 style={{color:'#f9ebcf'}}>Entre o Desejo e a Esperança</h1>
        <h2>Edição Ilustrada</h2>
        <p>Romulo Schutz · 18 capítulos</p>
        <div className="book-actions">
          {active
            ? <button onClick={onBuy}>Comprar edição ilustrada{price ? ' · '+price : ''} →</button>
            : <p className="book-license-note">{ready ? 'Esta edição está em preparação e ainda não está disponível para compra.' : 'Consultando as informações comerciais da edição…'}</p>}
          {price && <small className="book-license-note">Preço informado pelo catálogo comercial do aplicativo.</small>}
        </div>
      </div>
    </section>

    <section className="author-work-editorial">
      <p className="eyebrow" style={{color:'#dab77a'}}>APRESENTAÇÃO DA OBRA</p>
      <article><h2 style={{color:'#f9ebcf'}}>Sobre a obra</h2><h3 style={{color:'#dab77a'}}>Sinopse</h3><p>{book.synopsis}</p></article>
      <article><h2 style={{color:'#f9ebcf'}}>O significado da capa</h2><p>{book.meaning}</p></article>
      <article className="author-work-special">
        <h2 style={{color:'#f9ebcf'}}>O caminho do livro</h2>
        <ol>{book.map.map(item => <li key={item.title}><strong>{item.title}</strong><p>{item.text}</p></li>)}</ol>
      </article>
    </section>

    <section className="author-work-editorial edition-spread-section">
      <p className="eyebrow" style={{color:'#dab77a'}}>A EDIÇÃO ILUSTRADA</p>
      <article><h2 style={{color:'#f9ebcf'}}>Uma nova experiência de leitura</h2>
        <p>Esta edição reúne o texto da obra com ilustrações preparadas para acompanhar a reflexão dos capítulos. A edição original, sem ilustrações, permanece como publicação gratuita e independente.</p>
      </article>
    </section>
  </main>
}
