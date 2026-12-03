import React from 'react'
import book from './desejo-esperanca.json'
import { formatCommercialPrice } from './lib/commercial-catalog-api.js'

const cover = '/assets/desejo-esperanca/capa-frontal-edicao-ilustrada.jpg'

export default function DesejoEsperancaIlustrada({ onBack, onHome, product, onBuy }) {
  const active = Boolean(product?.isActive)
  const price = product?.amountCents != null ? formatCommercialPrice(product.amountCents, product.currency) : 'R$ 24,90'

  return <main className="dashboard">
    <header className="dash-header">
      <div><strong>BÍBLIA + CHIMARRÃO</strong><small>Obra de Romulo Schutz</small></div>
      <div className="header-actions"><button className="logout" onClick={onBack}>← Livros</button><button className="logout" onClick={onHome}>⌂ Início</button></div>
    </header>
    <section className="author-work-detail">
      <div className="author-work-detail-cover"><img src={cover} alt="Capa oficial da edição ilustrada de Entre o Desejo e a Esperança" /></div>
      <div className="author-work-detail-copy"><span className="author-work-status">{active ? 'EDIÇÃO DISPONÍVEL' : 'EDIÇÃO ILUSTRADA · EM PREPARAÇÃO'}</span><h1 style={{color:'#f9ebcf'}}>Entre o Desejo e a Esperança</h1><h2>Edição Ilustrada</h2><p>Romulo Schutz · 18 capítulos</p><div className="book-actions">{active ? <button onClick={onBuy}>Comprar edição ilustrada · {price} →</button> : <p className="book-license-note"><strong>Preço previsto: {price}.</strong> A compra ainda não está liberada. A edição original, com capa verde, continua gratuita.</p>}<small className="book-license-note">Preço definido no catálogo comercial do aplicativo.</small></div></div>
    </section>
    <section className="author-work-editorial">
      <p className="eyebrow" style={{color:'#dab77a'}}>APRESENTAÇÃO DA OBRA</p>
      <article><h2 style={{color:'#f9ebcf'}}>Síntese da obra</h2><h3 style={{color:'#dab77a'}}>Onde repousa a nossa esperança?</h3><p>{book.synopsis}</p><p>Em dezoito capítulos, a obra convida o leitor a examinar os desejos que orientam suas escolhas, as respostas do coração diante dos limites da realidade e as transformações que surgem desse percurso.</p></article>
      <article><h2 style={{color:'#f9ebcf'}}>O sentido da capa oficial</h2><p>{book.meaning}</p><figure className="edition-infographic" style={{margin:'22px 0',padding:0}}><img style={{display:'block',width:'100%',height:'auto',borderRadius:16}} src="/assets/desejo-esperanca/sentido-da-capa.svg" alt="Infográfico que explica os elementos simbólicos da capa oficial" loading="lazy"/><figcaption style={{marginTop:8,color:'#d9c7a5'}}>A capa original permanece preservada; esta leitura visual apresenta seus elementos simbólicos.</figcaption></figure></article>
      <article className="author-work-special"><h2 style={{color:'#f9ebcf'}}>Dois mapas para compreender a obra</h2><p>O primeiro apresenta o caminho de esperança que a obra propõe. O segundo mostra a realidade que pode surgir quando desejamos sem reconhecer os limites.</p><h3 style={{color:'#dab77a'}}>Mapa mental enviado pelo autor</h3><figure className="edition-infographic" style={{margin:'18px 0 30px',padding:0}}><img style={{display:'block',width:'100%',height:'auto',borderRadius:16}} src="/assets/desejo-esperanca/mapa-mental-apresentacao.jpg" alt="Apresentação visual do livro com a capa e o mapa mental sobre os dois movimentos do coração" loading="lazy"/></figure><h3 style={{color:'#dab77a'}}>1. O caminho da esperança</h3><figure className="edition-infographic" style={{margin:'18px 0 30px',padding:0}}><img style={{display:'block',width:'100%',height:'auto',borderRadius:16}} src="/assets/desejo-esperanca/mapa-mental.svg" alt="Mapa conceitual: ação, reação e transformação como caminho da esperança" loading="lazy"/><figcaption style={{marginTop:8,color:'#d9c7a5'}}>O desejo impulsiona boas escolhas; a reação reconhece limites; a transformação amadurece a vida.</figcaption></figure><h3 style={{color:'#dab77a'}}>2. A realidade do coração humano</h3><figure className="edition-infographic" style={{margin:'18px 0',padding:0}}><img style={{display:'block',width:'100%',height:'auto',borderRadius:16}} src="/assets/desejo-esperanca/mapa-realidade.svg" alt="Mapa conceitual: ação, reação e transformação no ciclo dos desejos sem limite" loading="lazy"/><figcaption style={{marginTop:8,color:'#d9c7a5'}}>O desejo sem limites pode gerar expectativas excessivas, frustração e sofrimento emocional.</figcaption></figure></article>
    </section>
    <section className="author-work-editorial edition-spread-section"><p className="eyebrow" style={{color:'#dab77a'}}>CAPA ABERTA ATUALIZADA</p><article><h2 style={{color:'#f9ebcf'}}>Conheça a edição por inteiro</h2><a className="edition-spread-link" href="/assets/desejo-esperanca/capa-aberta-atualizada.svg" target="_blank" rel="noreferrer"><img className="edition-spread-image" src="/assets/desejo-esperanca/capa-aberta-atualizada.svg" alt="Capa aberta atualizada de Entre o Desejo e a Esperança, com capa, contracapa, lombada e orelhas" loading="lazy"/><span>Clique para ampliar a capa aberta</span></a></article></section>
    <section className="author-work-editorial edition-spread-section"><p className="eyebrow" style={{color:'#dab77a'}}>A EDIÇÃO ILUSTRADA</p><article><h2 style={{color:'#f9ebcf'}}>Uma nova experiência de leitura</h2><p>Esta edição reúne o texto da obra com ilustrações preparadas para acompanhar a reflexão dos capítulos. A edição original, com capa verde e sem ilustrações, permanece como publicação gratuita e independente.</p></article></section>
  </main>
}
