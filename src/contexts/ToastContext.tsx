import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react'
import { createPortal } from 'react-dom'
import './Toast.css'

export type ToastSeverity = 'success' | 'error' | 'warning' | 'info'

export interface ToastItem {
  id: number
  severity: ToastSeverity
  message: string
  title?: string
}

interface ToastContextValue {
  success: (message: string, title?: string) => void
  error: (message: string, title?: string) => void
  warning: (message: string, title?: string) => void
  info: (message: string, title?: string) => void
  dismiss: (id: number) => void
  toasts: ToastItem[]
}

const ToastContext = createContext<ToastContextValue | null>(null)

const DEFAULT_AUTOHIDE: Record<ToastSeverity, number | null> = {
  success: 6000,
  error: null, // erro não some sozinho — usuário precisa fechar
  warning: 8000,
  info: 8000
}

const MAX_TOASTS = 3

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const idRef = useRef(0)

  const dismiss = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const push = useCallback(
    (severity: ToastSeverity, message: string, title?: string) => {
      const id = ++idRef.current
      const item: ToastItem = { id, severity, message, title }
      setToasts(prev => {
        const next = [...prev, item]
        // Mantém no máximo MAX_TOASTS notificações visíveis (mais recentes no topo)
        return next.slice(-MAX_TOASTS).reverse()
      })
      const autoMs = DEFAULT_AUTOHIDE[severity]
      if (autoMs) {
        window.setTimeout(() => dismiss(id), autoMs)
      }
    },
    [dismiss]
  )

  // api é memoizado para que consumers (ex.: Error.tsx, RequestDevs.tsx) não
  // re-renderizem a cada mudança de estado interno do Provider. As funções
  // success/error/warning/info usam `push` (que é useCallback estável);
  // dismiss também é estável. `toasts` muda quando uma notificação é
  // adicionada/removida — mas componentes que SÓ usam as funções (não `toasts`)
  // não serão notificados dessa mudança (otimização correta).
  const api: ToastContextValue = useMemo(
    () => ({
      success: (m, t) => push('success', m, t),
      error: (m, t) => push('error', m, t),
      warning: (m, t) => push('warning', m, t),
      info: (m, t) => push('info', m, t),
      dismiss,
      toasts
    }),
    [push, dismiss, toasts]
  )

  // ToastContainer — renderizado via portal no document.body,
  // fixo no canto superior direito, sempre visível independente do scroll.
  const container = (
    <div
      className='toast-container'
      role='region'
      aria-label='Notificações'
      aria-live='polite'
    >
      {toasts.map(t => (
        <ToastCard key={t.id} item={t} onClose={() => dismiss(t.id)} />
      ))}
    </div>
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      {typeof document !== 'undefined' &&
        createPortal(container, document.body)}
    </ToastContext.Provider>
  )
}

interface ToastCardProps {
  item: ToastItem
  onClose: () => void
}

const ToastCard: React.FC<ToastCardProps> = ({ item, onClose }) => {
  const [closing, setClosing] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleClose = () => {
    setClosing(true)
    timerRef.current = window.setTimeout(onClose, 220)
  }

  const icon = {
    success: '✓',
    error: '⚠',
    warning: '!',
    info: 'i'
  }[item.severity]

  const defaultTitle = {
    success: 'Sucesso',
    error: 'Atenção',
    warning: 'Aviso',
    info: 'Informação'
  }[item.severity]

  return (
    <div
      className={`toast toast--${item.severity} ${closing ? 'toast--closing' : ''}`}
      role={item.severity === 'error' ? 'alert' : 'status'}
      aria-live={item.severity === 'error' ? 'assertive' : 'polite'}
    >
      <span className='toast__icon' aria-hidden='true'>
        {icon}
      </span>
      <div className='toast__body'>
        <strong className='toast__title'>{item.title || defaultTitle}</strong>
        <span className='toast__message'>{item.message}</span>
      </div>
      <button
        type='button'
        className='toast__close'
        aria-label='Fechar notificação'
        onClick={handleClose}
      >
        ×
      </button>
      <span className='toast__progress' aria-hidden='true'>
        <span className={`toast__progress-bar toast__progress-bar--${item.severity}`} />
      </span>
    </div>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast deve ser usado dentro de <ToastProvider>')
  }
  return ctx
}

export default ToastProvider
