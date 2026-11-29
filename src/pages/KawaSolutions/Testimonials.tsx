import React from 'react'

const testimonials = [
  {
    name: 'Marina',
    role: 'Loja virtual',
    text: 'Saímos de um site que não convertia para uma loja clara, rápida e fácil de atualizar. O processo foi objetivo do começo ao fim.'
  },
  {
    name: 'Rafael',
    role: 'Clínica',
    text: 'Precisávamos de uma presença profissional e de um fluxo simples para o paciente. A Kawa entregou visual, formulário e suporte sem complicar.'
  },
  {
    name: 'Camila',
    role: 'Consultoria',
    text: 'O sistema sob medida organizou o que a gente fazia em planilha. Menos retrabalho, mais controle — e alguém para evoluir depois do lançamento.'
  }
]

const Testimonials = () => {
  return (
    <section className='about-section solutions-testimonials' aria-label='O que clientes destacam'>
      <div className='section-heading'>
        <span className='pill'>Confiança</span>
        <h2>O que costuma mudar depois de trabalhar com a Kawa.</h2>
      </div>
      <div className='about-grid'>
        {testimonials.map(item => (
          <article key={item.name} className='about-card'>
            <p className='solutions-quote'>{item.text}</p>
            <p className='solutions-quote__author'>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default Testimonials
