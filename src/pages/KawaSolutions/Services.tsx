import React from 'react'
import { Link } from 'react-router-dom'
import '../../assets/styles/Services.css'

const services = [
  {
    title: 'Websites e landing pages',
    text: 'Presença institucional com visual forte, SEO e foco em conversão — da página única ao site completo.'
  },
  {
    title: 'Lojas virtuais',
    text: 'E-commerce com catálogo, pagamento, frete e usabilidade pensados para vender todos os dias.'
  },
  {
    title: 'Sistemas sob medida',
    text: 'Plataformas, painéis e fluxos internos feitos para o seu processo — não o contrário.'
  },
  {
    title: 'Integrações e APIs',
    text: 'Conectamos o que você já usa: pagamentos, ERPs, CRMs, redes sociais e automações.'
  },
  {
    title: 'Treinamento',
    text: 'Capacitação prática para o time operar, evoluir e tirar mais valor da solução entregue.'
  },
  {
    title: 'Suporte e manutenção',
    text: 'Atualizações, segurança, correções e evolução contínua depois do lançamento.'
  }
]

const steps = [
  { n: '01', title: 'Conversa inicial', text: 'Você conta o problema, o prazo e o que precisa resolver.' },
  { n: '02', title: 'Proposta', text: 'Escopo, caminho técnico e valores alinhados ao seu contexto.' },
  { n: '03', title: 'Execução', text: 'Design e desenvolvimento com acompanhamento próximo.' },
  { n: '04', title: 'Lançamento', text: 'Publicação, ajustes e suporte para o projeto seguir evoluindo.' }
]

const ServicesSection = () => {
  return (
    <>
      <section id='services-solutions' className='highlights-section'>
        <div className='section-panel'>
          <div className='section-heading'>
            <span className='pill'>O que oferecemos</span>
            <h2>Soluções completas para crescer com tecnologia.</h2>
            <p className='solutions-lead'>
              Da estratégia ao suporte, cada entrega combina velocidade, clareza e experiência de uso.
            </p>
          </div>

          <div className='feature-grid solutions-services-grid'>
            {services.map(service => (
              <article key={service.title} className='feature-card'>
                <h3>{service.title}</h3>
                <p>{service.text}</p>
              </article>
            ))}
          </div>

          <Link to='/solutions/tips' className='services-solutions-link'>
            Ver dicas e boas práticas
          </Link>
        </div>
      </section>

      <section className='highlights-section' aria-label='Como funciona'>
        <div className='section-panel'>
          <div className='section-heading'>
            <span className='pill'>Processo</span>
            <h2>Quatro etapas, do primeiro contato ao ar.</h2>
          </div>
          <div className='solutions-steps'>
            {steps.map(step => (
              <article key={step.n} className='feature-card solutions-step'>
                <span className='solutions-step__n'>{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export default ServicesSection
