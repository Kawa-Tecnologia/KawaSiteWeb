import React from 'react'
import { useToast } from '../contexts/ToastContext'
import type { ToastSeverity } from '../contexts/ToastContext'

/**
 * Componente retrocompatível: mantém a API antiga `<ErrorNotification ... />`
 * usada em várias partes do código, mas redireciona para o novo sistema
 * global de Toast (canto superior direito, sempre visível).
 *
 * É uma "ponte": o mesmo código que fazia
 *   {error && <ErrorNotification message={error} severity='error' />}
 * agora dispara um toast no canto superior direito.
 *
 * Para novo código, prefira usar o hook diretamente:
 *   const toast = useToast()
 *   toast.success('...')
 *   toast.error('...')
 */
interface ErrorNotificationProps {
  message: string
  severity?: ToastSeverity
  triggerKey?: number | string
}

const ErrorNotification: React.FC<ErrorNotificationProps> = ({
  message,
  severity = 'error',
  triggerKey
}) => {
  const toast = useToast()

  // Dispara sempre que a mensagem ou a chave externa (triggerKey) muda,
  // mesmo que o usuário tenha fechado a notificação anterior.
  //
  // Dependências: `message`, `severity` e `triggerKey` são strings/números
  // estáveis que só mudam quando o componente pai quer disparar uma nova
  // notificação. O `toast` (objeto do contexto) não está no array de deps
  // porque ele é estável por referência graças ao `useMemo` no Provider;
  // incluí-lo aqui faria o efeito disparar a cada render do Provider.
  React.useEffect(() => {
    if (message) {
      toast[severity](message)
    }
  }, [message, severity, triggerKey])

  // Não renderiza nada — o ToastProvider cuida da UI no canto superior direito.
  return null
}

export default ErrorNotification
