import axios from 'axios'
import React, { ChangeEvent, useState, useEffect, useRef } from 'react'
import Tooltip from '@mui/material/Tooltip'
import '../../assets/styles/Modal.css'
import InputMask from 'react-input-mask'
import SpeechRecognition, {
  useSpeechRecognition
} from 'react-speech-recognition'
import MicIcon from '@mui/icons-material/Mic'
import { useMediaQuery } from 'react-responsive'
import { useToast } from '../../contexts/ToastContext'
import TermUse from '../../contexts/TermUse'

type RequestDevsProps = {
  heading?: 'h1' | 'h2'
}

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001'
const TOKEN_DEV = process.env.REACT_APP_TOKEN_DEV || '1234'

const RequestDevs = ({ heading = 'h1' }: RequestDevsProps) => {
  const Title = heading
  const toast = useToast()
  const { transcript } = useSpeechRecognition()
  const [showTooltipModal, setShowTooltipModal] = useState(false)
  const [tooltipMessage, setTooltipMessage] = useState('')
  const [formStep, setFormStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState(() => {
    const cachedFormData = localStorage.getItem('formDataRequest')
    return cachedFormData
      ? JSON.parse(cachedFormData)
      : {
          name: '',
          email: '',
          phone: '',
          description: '',
          value: 0,
          term: 0,
          type: 'training',
          cep: '',
          local: 'online',
          agreeTerms: false,
          user_id_requested: 0
        }
  })

  const [showTerms, setShowTerms] = useState<boolean>(false)
  const termsBoxRef = useRef<HTMLDivElement>(null)
  const termsBodyRef = useRef<HTMLDivElement>(null)

  // Ao abrir (ou reabrir) a caixa, a leitura sempre começa do topo do conteúdo
  useEffect(() => {
    if (showTerms && termsBodyRef.current) {
      termsBodyRef.current.scrollTop = 0
    }
  }, [showTerms])

  // Quando a caixa abre, centraliza-a na tela para que apareça bem visível
  // (com a altura compacta, o link e o formulário continuam à vista)
  useEffect(() => {
    if (!showTerms) {
      return
    }
    const raf = requestAnimationFrame(() => {
      termsBoxRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
    })
    return () => cancelAnimationFrame(raf)
  }, [showTerms])

  // Clicar em "Ver Termos de Uso" alterna a caixa, sem alterar a URL (o link usa href="#")
  const handleButtonClick = (event: React.MouseEvent) => {
    event.preventDefault()
    setShowTerms(prev => !prev)
  }

  const closeTerms = () => {
    setShowTerms(false)
  }

  // "Li e aceito os termos": marca o checkbox do formulário e recolhe a caixa
  const acceptTerms = () => {
    setFormData({
      ...formData,
      agreeTerms: true
    })
    closeTerms()
  }

  useEffect(() => {
    setFormData((prevFormData: FormData) => ({
      ...prevFormData,
      description: transcript
    }))
  }, [transcript])

  const handleButtonClickSpeech = () => {
    SpeechRecognition.startListening({ continuous: true, language: 'pt-BR' })
  }
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name } = e.target
    const nextValue =
      e.target instanceof HTMLInputElement && e.target.type === 'checkbox'
        ? e.target.checked
        : e.target.value
    setFormData({
      ...formData,
      [name]: nextValue
    })

    resetTimer()
  }

  // handleChange puro (não precisa mais limpar state de erro/sucesso local,
  // porque o Toast global cuida da UI no canto superior direito)
  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    handleChange(e)
  }

  const showErrorMessage = (msg: string) => {
    toast.error(msg, 'Atenção')
  }

  const showSuccessMessage = (msg: string) => {
    toast.success(msg, 'Solicitação enviada!')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const requiredFields = {
      name: 'Nome',
      email: 'E-mail',
      description: 'Descrição',
      phone: 'Telefone',
      agreeTerms: 'Termos de uso'
    }

    for (const [field, fieldName] of Object.entries(requiredFields)) {
      if (!formData[field]) {
        showErrorMessage(`Preencha o campo ${fieldName}.`)
        const el = document.getElementById(field === 'agreeTerms' ? 'agreeTerms' : field)
        if (el instanceof HTMLElement) el.focus({ preventScroll: true })
        return
      }
    }

    const body = {
      ...formData,
      type: formData.type || 'training'
    }

    setIsSubmitting(true)
    try {
      await axios.post(`${API_URL}/api/request-devs`, body, {
        headers: {
          Authorization: `Bearer ${TOKEN_DEV}`
        }
      })
      setFormData({
        name: '',
        email: '',
        phone: '',
        description: '',
        value: 0,
        term: 0,
        type: 'training',
        cep: '',
        local: 'online',
        agreeTerms: false,
        user_id_requested: 0
      })
      localStorage.removeItem('formDataRequest')
      // Toast no canto superior direito (ToastProvider global)
      showSuccessMessage(
        'Solicitação criada com sucesso! Aguarde contato dos nossos desenvolvedores — respondemos em até 24h.'
      )
    } catch {
      showErrorMessage(
        'Não foi possível enviar a solicitação. Confira se o servidor está no ar e tente de novo em alguns instantes.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderCepField = () => {
    if (formData.local === 'in person') {
      return (
        <div>
          <label htmlFor='cep'>CEP:</label>
          <input
            type='text'
            id='cep'
            name='cep'
            value={formData.cep}
            onChange={handleChange}
            required
          />
        </div>
      )
    }
    return null
  }

  const resetTimer = () => {
    if (timer) {
      clearTimeout(timer)
    }

    if (
      window.location.pathname === '/request-devs' ||
      window.location.pathname === '/solutions'
    ) {
      setTimer(setTimeout(handleFormAbandoned, 60000))
    }
  }

  const handleFormAbandoned = async () => {
    const body = { ...formData }

    if (
      body.email.includes('.com') ||
      body.phone.replace(/\D/g, '').length === 11
    ) {
      try {
        body.type = 'Requester'
        await axios.post(`${API_URL}/api/abandoned-requests`, body, {
          headers: {
            Authorization: `Bearer ${TOKEN_DEV}`
          }
        })
      } catch {
        // Timer de abandono não pode travar a tela
      }
    }
  }

  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null)

  useEffect(() => {
    localStorage.setItem('formDataRequest', JSON.stringify(formData))
  }, [formData])

  useEffect(() => {
    resetTimer()
    return () => {
      if (timer) {
        clearTimeout(timer)
      }
    }
  }, [])
  const handleTooltipClick = (message: string) => () => {
    setTooltipMessage(message)

    setShowTooltipModal(true)
  }
  const goToNextStep = () => {
    setFormStep(prevStep => prevStep + 1)
  }

  const goToPreviousStep = () => {
    setFormStep(prevStep => prevStep - 1)
  }
  const isMobile = useMediaQuery({ maxWidth: 768 })

  // Caixa de Termos de Uso: expande na própria página, logo abaixo do link
  // "Ver Termos de Uso" (não é modal — o formulário e o scroll continuam livres
  // durante a leitura). O corpo da caixa rola até o fim do conteúdo.
  const termsBox = showTerms && (
    <div
      className='terms-inline'
      ref={termsBoxRef}
      role='region'
      aria-label='Termos de uso'
    >
      <div className='terms-inline__header'>
        <div className='terms-inline__heading'>
          <span className='terms-inline__eyebrow'>Política e condições</span>
          <h2>Termos de Uso</h2>
          <p>
            Ao utilizar a plataforma, você concorda com as condições abaixo
            para manter um processo transparente, seguro e profissional.
          </p>
        </div>
        <button
          type='button'
          className='terms-inline__close'
          aria-label='Fechar caixa de termos'
          onClick={closeTerms}
        >
          &times;
        </button>
      </div>
      <div
        ref={termsBodyRef}
        className='terms-inline__body'
        dangerouslySetInnerHTML={{ __html: TermUse() }}
      ></div>
      <div className='terms-inline__footer'>
        <button
          type='button'
          className='terms-inline__cancel'
          onClick={closeTerms}
        >
          Fechar
        </button>
        <button
          type='button'
          className='terms-inline__confirm'
          onClick={acceptTerms}
        >
          Li e aceito os termos
        </button>
      </div>
    </div>
  )

  return (
    <div className='container-request'>
      <section id='services' className='services-request-shell'>
        <div className='services-request-hero'>
          <div>
            <span className='services-request-badge'>Atendimento especializado</span>
            <Title>Solicite um serviço</Title>
            <p>
              Conte o que você precisa e conecte-se com especialistas da Kawa Tecnologia de forma rápida e segura.
            </p>
          </div>
          <div className='services-request-highlights'>
            <div>
              <strong>7 dias</strong>
              <span>suporte gratuito</span>
            </div>
            <div>
              <strong>Rápido</strong>
              <span>resposta prática</span>
            </div>
            <div>
              <strong>Seguro</strong>
              <span>processo transparente</span>
            </div>
          </div>
        </div>

        {isMobile && formStep === 1 && (
          <form
            onSubmit={handleSubmit}
            noValidate
            className='services-request-form services-request-form--stacked services-request-quick-form'
          >
            <div className='services-request-field'>
              <label htmlFor='name'>Nome:</label>
              <input
                type='text'
                id='name'
                name='name'
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className='services-request-field'>
              <label htmlFor='email'>Email:</label>
              <input
                type='email'
                id='email'
                name='email'
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className='services-request-field'>
              <label htmlFor='phone'>Telefone Celular:</label>
              <InputMask
                mask='(99)99999-9999'
                maskChar='-'
                type='tel'
                id='phone'
                name='phone'
                placeholder='(11) 99999-9999'
                value={formData.phone}
                onChange={handleInputChange}
                required
              />
            </div>
            <button type='button' onClick={goToNextStep} className='services-request-submit'>
              Continuar
            </button>
          </form>
        )}
        {isMobile && formStep === 2 && (
          <form onSubmit={handleSubmit} noValidate className='services-request-form services-request-form--stacked'>
            <div className='services-request-grid'>
              <div className='services-request-field'>
                <label htmlFor='type'>
                  Tipo de serviço
                  <Tooltip title='Selecione o tipo de serviço que você deseja solicitar.'>
                    <span
                      onClick={handleTooltipClick('Selecione o tipo de serviço que você deseja solicitar.')}
                      className='services-request-help'
                    >
                      ?
                    </span>
                  </Tooltip>
                </label>
                <select id='type' name='type' value={formData.type} onChange={handleInputChange} required>
                  <option value='training'>Treinamento</option>
                  <option value='implementation'>Implementação</option>
                  <option value='course'>Curso</option>
                  <option value='technical_support'>Suporte Técnico</option>
                  <option value='operational_support'>Suporte Operacional</option>
                  <option value='maintenance'>Manutenção</option>
                  <option value='other'>Outro</option>
                </select>
              </div>

              <div className='services-request-field'>
                <label htmlFor='value'>
                  Valor disponível
                  <Tooltip title='Valor aproximado que você está disposto a pagar pelo serviço.'>
                    <span
                      onClick={handleTooltipClick('Valor aproximado que você está disposto a pagar pelo serviço.')}
                      className='services-request-help'
                    >
                      ?
                    </span>
                  </Tooltip>
                </label>
                <select id='value' name='value' value={formData.value} onChange={handleInputChange} required>
                  <option value='0'>Selecione um valor</option>
                  <option value='50'>Até R$ 50,00</option>
                  <option value='100'>Até R$ 100,00</option>
                  <option value='150'>Até R$ 150,00</option>
                  <option value='200'>Até R$ 200,00</option>
                  <option value='0.0'>Não Definido</option>
                </select>
                <input
                  type='number'
                  id='value-customized'
                  name='value'
                  value={formData.value}
                  onChange={handleInputChange}
                  placeholder='Ou informe um valor personalizado'
                  required
                />
              </div>

              <div className='services-request-field services-request-field--full'>
                <label htmlFor='description'>
                  Descrição da solicitação
                  <button
                    type='button'
                    onClick={handleButtonClickSpeech}
                    className='services-request-mic'
                    aria-label='Iniciar reconhecimento de fala'
                  >
                    <MicIcon />
                  </button>
                </label>
                <textarea id='description' name='description' value={formData.description} onChange={handleInputChange} required rows={5} />
              </div>

              <div className='services-request-field'>
                <label htmlFor='term'>Prazo em dias</label>
                <input type='number' id='term' name='term' value={formData.term} onChange={handleInputChange} required />
              </div>

              <div className='services-request-field'>
                <label htmlFor='local'>Local</label>
                <select id='local' name='local' value={formData.local} onChange={handleInputChange} required>
                  <option value='online'>Remoto/Online</option>
                  <option value='in person'>Presencial</option>
                </select>
              </div>

              {renderCepField()}
            </div>

            <div className='services-request-terms'>
              <label>
                <input id='agreeTerms' type='checkbox' name='agreeTerms' checked={!!formData.agreeTerms} onChange={handleInputChange} required />
                <span>Concordo com os termos de uso</span>
              </label>
              <a href='#' onClick={handleButtonClick}>Ver Termos de Uso</a>
            </div>

            {termsBox}

            <div className='services-request-actions'>
              <button type='button' onClick={goToPreviousStep} className='services-request-secondary'>
                Voltar
              </button>
              <button type='submit' className='services-request-submit' disabled={isSubmitting}>
                {isSubmitting ? 'Enviando...' : 'Solicitar'}
              </button>
            </div>
            <div className='services-request-note'>
              * Serviço prestado pela plataforma tem 7 dias de suporte grátis.
            </div>
          </form>
        )}
        {!isMobile && (
          <form onSubmit={handleSubmit} noValidate className='services-request-form'>
            <div className='services-request-grid'>
              <div className='services-request-field'>
                <label htmlFor='name'>Nome</label>
                <input type='text' id='name' name='name' value={formData.name} onChange={handleInputChange} required placeholder='Seu nome completo' />
              </div>

              <div className='services-request-field'>
                <label htmlFor='email'>E-mail</label>
                <input type='email' id='email' name='email' value={formData.email} onChange={handleInputChange} required placeholder='seu@email.com' />
              </div>

              <div className='services-request-field'>
                <label htmlFor='phone'>Telefone</label>
                <InputMask mask='(99)99999-9999' maskChar='-' type='tel' id='phone' name='phone' placeholder='(11) 99999-9999' value={formData.phone} onChange={handleInputChange} required />
              </div>

              <div className='services-request-field'>
                <label htmlFor='type'>
                  Tipo de serviço
                  <Tooltip title='Selecione o tipo de serviço que você deseja solicitar.'>
                    <span onClick={handleTooltipClick('Selecione o tipo de serviço que você deseja solicitar.')} className='services-request-help'>?</span>
                  </Tooltip>
                </label>
                <select id='type' name='type' value={formData.type} onChange={handleInputChange} required>
                  <option value='training'>Treinamento</option>
                  <option value='implementation'>Implementação</option>
                  <option value='course'>Curso</option>
                  <option value='technical_support'>Suporte Técnico</option>
                  <option value='operational_support'>Suporte Operacional</option>
                  <option value='maintenance'>Manutenção</option>
                  <option value='other'>Outro</option>
                </select>
              </div>

              <div className='services-request-field'>
                <label htmlFor='value'>
                  Valor disponível
                  <Tooltip title='Valor aproximado que você está disposto a pagar pelo serviço.'>
                    <span onClick={handleTooltipClick('Valor aproximado que você está disposto a pagar pelo serviço.')} className='services-request-help'>?</span>
                  </Tooltip>
                </label>
                <select id='value' name='value' value={formData.value} onChange={handleInputChange} required>
                  <option value='0'>Selecione um valor</option>
                  <option value='50'>Até R$ 50,00</option>
                  <option value='100'>Até R$ 100,00</option>
                  <option value='150'>Até R$ 150,00</option>
                  <option value='200'>Até R$ 200,00</option>
                  <option value='0.0'>Não Definido</option>
                </select>
                <input type='number' id='value-customized' name='value' value={formData.value} onChange={handleInputChange} placeholder='Ou informe um valor personalizado' required />
              </div>

              <div className='services-request-field services-request-field--full'>
                <label htmlFor='description'>
                  Descrição da solicitação
                  <button type='button' onClick={handleButtonClickSpeech} className='services-request-mic' aria-label='Iniciar reconhecimento de fala'>
                    <MicIcon />
                  </button>
                </label>
                <textarea id='description' name='description' value={formData.description} onChange={handleInputChange} required rows={5} />
              </div>

              <div className='services-request-field'>
                <label htmlFor='term'>Prazo em dias</label>
                <input type='number' id='term' name='term' value={formData.term} onChange={handleInputChange} required />
              </div>

              <div className='services-request-field'>
                <label htmlFor='local'>Local</label>
                <select id='local' name='local' value={formData.local} onChange={handleInputChange} required>
                  <option value='online'>Remoto/Online</option>
                  <option value='in person'>Presencial</option>
                </select>
              </div>

              {renderCepField()}
            </div>

            <div className='services-request-terms'>
              <label>
                <input id='agreeTerms' type='checkbox' name='agreeTerms' checked={!!formData.agreeTerms} onChange={handleInputChange} required />
                <span>Concordo com os termos de uso</span>
              </label>
              <a href='#' onClick={handleButtonClick}>Ver Termos de Uso</a>
            </div>

            {termsBox}

            <div className='services-request-actions'>
              <button type='submit' className='services-request-submit' disabled={isSubmitting}>
                {isSubmitting ? 'Enviando...' : 'Solicitar'}
              </button>
            </div>
            <div className='services-request-note'>
              * Serviço prestado pela plataforma tem 7 dias de suporte grátis.
            </div>
          </form>
        )}

        <div
          id='myModal'
          className={`modal ${showTooltipModal ? 'show' : ''}`}
        >
          <div className='modal-content'>
            <span className='close' onClick={() => setShowTooltipModal(false)}>
              &times;
            </span>
            <p style={{ color: 'black' }}>{tooltipMessage}</p>
          </div>
        </div>
      </section>

      {/* As notificações (erro/sucesso) aparecem no canto superior direito
          da tela, em qualquer parte da página, via <ToastProvider> global.
          Não há mais renderização local de <ErrorNotification> — o hook
          useToast() dispara automaticamente. */}
    </div>
  )
}

export default RequestDevs
