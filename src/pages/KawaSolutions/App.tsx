import React from 'react'
import HeaderPrincipal from '../../components/HeaderPrincipal'
import Header from './Header'
import ServicesSection from './Services'
import Testimonials from './Testimonials'
import Footer from '../../components/Footer'
import RequestDevs from './RequestDevs'
import Seo from '../../components/Seo'
import '../../assets/styles/App.css'
import '../../assets/styles/AppSolutions.css'
import '../../assets/styles/RequestDevs.css'

const AppSolutions = () => {
  return (
    <div className='page-shell solutions-shell'>
      <Seo
        title='Kawa Solutions | Sites, lojas e software sob medida'
        description='Peça sites, lojas virtuais, software e treinamentos. A Kawa une design, engenharia e estratégia, da ideia ao lançamento do seu projeto. Conte o seu projeto.'
        path='/solutions'
      />
      <HeaderPrincipal />
      <main className='page-main'>
        <Header />
        <ServicesSection />
        <Testimonials />
        <section id='request' className='panel solutions-request'>
          <RequestDevs heading='h2' />
        </section>
      </main>
      <Footer />
    </div>
  )
}

export default AppSolutions
