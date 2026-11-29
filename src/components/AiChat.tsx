import React, { useCallback, useEffect, useRef, useState } from 'react'
import './AiChat.css'

type Message = {
  role: 'user' | 'assistant'
  content: string
}

const QUICK_SUGGESTIONS = [
  'Quais serviços vocês oferecem?',
  'Quanto custa um site?',
  'Como funciona o processo?'
]

const WHATSAPP_NUMBER =
  process.env.REACT_APP_WHATSAPP_NUMBER || '5511914287025'

type ApiReply = { reply?: string; error?: string }

/** Ícones em SVG inline para não adicionar dependências ao bundle. */
const ChatIcon = () => (
  <svg viewBox='0 0 24 24' width='26' height='26' fill='currentColor' aria-hidden='true'>
    <path d='M12 3C6.9 3 3 6.6 3 11c0 2.2 1 4.2 2.6 5.6-.1 1-.5 2.3-1.5 3.4 1.8-.2 3.3-.9 4.3-1.7 1.1.4 2.3.7 3.6.7 5.1 0 9-3.6 9-8S17.1 3 12 3Z' />
  </svg>
)

const CloseIcon = () => (
  <svg viewBox='0 0 24 24' width='20' height='20' fill='none' stroke='currentColor' strokeWidth='2.2' strokeLinecap='round' aria-hidden='true'>
    <path d='M6 6l12 12M18 6L6 18' />
  </svg>
)

const SendIcon = () => (
  <svg viewBox='0 0 24 24' width='20' height='20' fill='currentColor' aria-hidden='true'>
    <path d='M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z' />
  </svg>
)

const WhatsAppIcon = () => (
  <svg viewBox='0 0 24 24' width='20' height='20' fill='currentColor' aria-hidden='true'>
    <path d='M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm5.5 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.7-.1-.4-.1-1-.3-1.7-.6-2.9-1.3-4.8-4.2-5-4.4-.1-.2-1.2-1.6-1.2-3s.8-2.1 1-2.4c.3-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5.2.6.8 2 .8 2.2.1.1.1.3 0 .5-.3.6-.7.9-.5 1.2.7 1.2 1.6 2 2.8 2.6.3.2.5.1.7-.1.2-.2.8-.9 1-1.2.2-.3.4-.2.7-.1.2.1 1.6.7 1.8.9.3.1.4.2.5.3.1.3.1.8-.1 1.3Z' />
  </svg>
)

/** Transforma URLs do texto em links clicáveis com rótulo curto. */
const URL_REGEX = /(https?:\/\/[^\s]+)/g

function renderWithLinks(text: string) {
  return text.split(URL_REGEX).map((part, index) => {
    if (/^https?:\/\//i.test(part)) {
      let label = part.replace(/^https?:\/\/(www\.)?/i, '')
      if (label.length > 32) label = `${label.slice(0, 30)}…`
      return (
        <a key={index} href={part} target='_blank' rel='noopener noreferrer'>
          {label}
        </a>
      )
    }
    return part
  })
}

const AiChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)

  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const historyRef = useRef<Message[]>([])

  historyRef.current = messages

  const scrollToBottom = useCallback(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ block: 'end' })
    }
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading, isOpen, scrollToBottom])

  useEffect(() => {
    if (isOpen) inputRef.current?.focus()
  }, [isOpen])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    const onResize = () => scrollToBottom()
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [scrollToBottom])

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim()
      if (!trimmed || isLoading) return

      const userMessage: Message = { role: 'user', content: trimmed }
      const nextHistory = [...historyRef.current, userMessage]
      setMessages(nextHistory)
      setInput('')
      setShowSuggestions(false)
      setIsLoading(true)

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: nextHistory.slice(-12).map(m => ({
              role: m.role === 'user' ? 'user' : 'assistant',
              content: m.content
            }))
          })
        })
        const data: ApiReply = await response.json()
        if (!response.ok || !data.reply) {
          throw new Error(data.error || 'Sem resposta do servidor')
        }
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: data.reply as string }
        ])
      } catch {
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content:
              'Ops, tive um problema de conexão agora. Tente novamente em alguns segundos — ou fale direto com a equipe: WhatsApp (11) 91428-7025.'
          }
        ])
      } finally {
        setIsLoading(false)
        setShowSuggestions(true)
      }
    },
    [isLoading]
  )

  const toggleChat = () => {
    setIsOpen(prev => !prev)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      sendMessage(input)
    }
  }

  const askedQuestions = messages
    .filter(message => message.role === 'user')
    .map(message => message.content)
  const remainingSuggestions = QUICK_SUGGESTIONS.filter(
    suggestion => !askedQuestions.includes(suggestion)
  )
  const suggestionsToShow =
    remainingSuggestions.length > 0 ? remainingSuggestions : QUICK_SUGGESTIONS

  return (
    <div className='ai-chat'>
      {isOpen && (
        <div className='ai-chat__panel' role='dialog' aria-label='Chat do Kawa Assistente'>
          <div className='ai-chat__header'>
            <div className='ai-chat__brand'>
              <span className='ai-chat__avatar'>K</span>
              <div className='ai-chat__identity'>
                <strong>Kawa Assistente</strong>
                <span className='ai-chat__status'>
                  <i className='ai-chat__status-dot' /> online
                </span>
              </div>
            </div>
            <button
              type='button'
              className='ai-chat__close'
              onClick={toggleChat}
              aria-label='Fechar chat'
            >
              <CloseIcon />
            </button>
          </div>

          <div className='ai-chat__messages'>
            {messages.length === 0 && (
              <div className='ai-chat__empty'>
                <p>Olá! Sou o Kawa Assistente.</p>
                <p>
                  Posso responder dúvidas sobre nossos serviços — sites, lojas
                  virtuais e sistemas sob medida.
                </p>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={index}
                className={`ai-chat__bubble ai-chat__bubble--${message.role === 'user' ? 'user' : 'bot'}`}
              >
                {renderWithLinks(message.content)}
              </div>
            ))}

            {isLoading && (
              <div
                className='ai-chat__bubble ai-chat__bubble--bot ai-chat__bubble--typing'
                aria-label='Assistente digitando'
              >
                <span />
                <span />
                <span />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {!isLoading && showSuggestions && (
            <div className='ai-chat__suggestions'>
              {suggestionsToShow.map(suggestion => (
                <button
                  key={suggestion}
                  type='button'
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
              {messages.length === 0 && (
                <a
                  className='ai-chat__human'
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  <WhatsAppIcon /> Falar com a equipe
                </a>
              )}
            </div>
          )}

          {!isLoading && !showSuggestions && messages.length > 0 && (
            <button
              type='button'
              className='ai-chat__show-script'
              onClick={() => setShowSuggestions(true)}
            >
              Ver perguntas
            </button>
          )}

          <div className='ai-chat__inputbar'>
            <input
              ref={inputRef}
              type='text'
              value={input}
              onChange={event => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='Digite sua dúvida...'
              aria-label='Sua mensagem'
              maxLength={1000}
            />
            <a
              className='ai-chat__wa'
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target='_blank'
              rel='noopener noreferrer'
              aria-label='Falar com a equipe no WhatsApp'
              title='Falar com a equipe no WhatsApp'
            >
              <WhatsAppIcon />
            </a>
            <button
              type='button'
              className='ai-chat__send'
              onClick={() => sendMessage(input)}
              disabled={isLoading || input.trim() === ''}
              aria-label='Enviar mensagem'
            >
              <SendIcon />
            </button>
          </div>
        </div>
      )}

      <button
        type='button'
        className='ai-chat__fab'
        onClick={toggleChat}
        aria-label={isOpen ? 'Fechar chat' : 'Abrir chat com o Kawa Assistente'}
      >
        {isOpen ? <CloseIcon /> : <ChatIcon />}
      </button>
    </div>
  )
}

export default AiChat
