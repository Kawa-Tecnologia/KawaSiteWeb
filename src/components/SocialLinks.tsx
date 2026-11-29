import React from 'react'
import { FaEnvelope, FaInstagram, FaWhatsapp } from 'react-icons/fa'
import '../assets/styles/SocialLinks.css'

const WHATSAPP = process.env.REACT_APP_WHATSAPP_NUMBER || '5511914287025'
const MAIL = process.env.REACT_APP_MAIL || 'admin@kawatecnologia.com.br'
const INSTAGRAM =
  process.env.REACT_APP_INSTAGRAM_URL || 'https://www.instagram.com/kawatecnologia/'

const SocialLinks: React.FC = () => {
  const openWhatsApp = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
    const link = isMobile
      ? `whatsapp://send?phone=${WHATSAPP}`
      : `https://wa.me/${WHATSAPP}`
    window.open(link, isMobile ? '_self' : '_blank')
  }

  return (
    <div className='nav-social'>
      <a
        href={`https://wa.me/${WHATSAPP}`}
        className='nav-social-link whatsapp'
        aria-label='WhatsApp'
        title='WhatsApp'
        onClick={openWhatsApp}
      >
        <FaWhatsapp />
      </a>
      <a
        href={INSTAGRAM}
        className='nav-social-link instagram'
        aria-label='Instagram'
        title='Instagram'
        target='_blank'
        rel='noopener noreferrer'
      >
        <FaInstagram />
      </a>
      <a
        href={`mailto:${MAIL}`}
        className='nav-social-link email'
        aria-label='E-mail'
        title='E-mail'
      >
        <FaEnvelope />
      </a>
    </div>
  )
}

export default SocialLinks
