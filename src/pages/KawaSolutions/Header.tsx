import React from 'react'

const Header = () => {
  return (
    <section className='hero-section'>
      <div className='hero-copy'>
        <span className='hero-badge'>Kawa Solutions</span>
        <h1>Sites, lojas e sistemas feitos para converter.</h1>
        <p>
          Da ideia ao lançamento: planejamento, design, desenvolvimento e suporte
          contínuo — com proposta clara para o seu contexto.
        </p>
        <div className='hero-actions'>
          <a href='#request' className='cta-button'>
            Solicitar atendimento
          </a>
          <a href='#services-solutions' className='secondary-button'>
            Ver serviços
          </a>
        </div>
        <div className='hero-metrics'>
          <div className='metric-card'>
            <strong>+20</strong>
            <span>projetos entregues</span>
          </div>
          <div className='metric-card'>
            <strong>Sob medida</strong>
            <span>proposta personalizada</span>
          </div>
          <div className='metric-card'>
            <strong>24/7</strong>
            <span>suporte e evolução</span>
          </div>
        </div>
      </div>

      <div className='hero-visual'>
        <div className='visual-card'>
          <div className='visual-ring' />
          <div className='visual-content'>
            <p className='visual-label'>Como começamos</p>
            <h3>Um processo direto, sem enrolação.</h3>
            <ul>
              <li>Entendemos o objetivo e o público</li>
              <li>Montamos o escopo e a proposta</li>
              <li>Entregamos, lançamos e acompanhamos</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Header
