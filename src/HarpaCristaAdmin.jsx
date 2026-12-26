import React from 'react'

/**
 * Área preparatória da Harpa Cristã.
 * Não inclui letras, partituras, gravações ou transcrições.
 * A exibição de conteúdo depende de autorização específica da CPAD.
 */
export default function HarpaCristaAdmin({ isAdmin = false, onBack }) {
  if (!isAdmin) {
    return (
      <main className="dashboard" style={{maxWidth:760,margin:'0 auto',padding:24}}>
        <button className="logout" onClick={onBack}>← Voltar</button>
        <section className="support-page" style={{marginTop:24}}>
          <p className="eyebrow">HARPA CRISTÃ</p>
          <h1>Acesso reservado</h1>
          <p>Esta área está em preparação e ainda não disponibiliza conteúdo da Harpa Cristã.</p>
        </section>
      </main>
    )
  }

  return (
    <main className="dashboard" style={{maxWidth:900,margin:'0 auto',padding:24}}>
      <header className="dash-header">
        <div><strong>BÍBLIA + CHIMARRÃO</strong><small>Administração · Harpa Cristã</small></div>
        <button className="logout" onClick={onBack}>← Voltar</button>
      </header>
      <section className="support-page" style={{marginTop:24}}>
        <p className="eyebrow">MÓDULO ADMINISTRATIVO</p>
        <h1>Harpa Cristã</h1>
        <p>Estrutura administrativa preparada. O catálogo de hinos, letras, partituras e gravações permanece indisponível até a concessão de autorização pela CPAD.</p>
        <div role="status" style={{border:'1px solid #b78a43',borderRadius:12,padding:16,margin:'20px 0'}}>
          <strong>Publicação bloqueada — aguardando autorização</strong>
          <p style={{marginBottom:0}}>Não inserir nem disponibilizar conteúdo protegido antes de confirmar o escopo da licença, incluindo reprodução digital e armazenamento na plataforma.</p>
        </div>
        <h2>Checklist para liberação</h2>
        <ul>
          <li>Receber autorização formal da CPAD.</li>
          <li>Confirmar quais materiais estão licenciados: letras, partituras e/ou gravações.</li>
          <li>Confirmar canais permitidos: site e PWA, acesso público e modo offline.</li>
          <li>Registrar prazo, território, atribuição e eventuais limites de uso.</li>
          <li>Somente então habilitar o catálogo para todos os usuários.</li>
        </ul>
      </section>
    </main>
  )
}
