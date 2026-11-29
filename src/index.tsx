import React from 'react'
import ReactDOM from 'react-dom'
import { HelmetProvider } from 'react-helmet-async'
import RoutesWeb from './Routes'
import AiChat from './components/AiChat'
import { ToastProvider } from './contexts/ToastContext'
import './style.css'
import './assets/styles/theme.css'
import './contexts/Toast.css'
import { ThemeProvider } from './components/ThemeProvider'
import Modal from 'react-modal';

const rootElement: HTMLElement | null = document.getElementById('root')
Modal.setAppElement('#root');

// eslint-disable-next-line react/no-deprecated
ReactDOM.render(
  <React.StrictMode>
    <HelmetProvider>
      <ThemeProvider>
        {/* ToastProvider envolve TODO o app, então qualquer página
            (RequestDevs, Survey, Doubts, Projects, etc.) consegue disparar
            notificações que aparecem no canto superior direito da tela,
            independente de qual parte da página o usuário esteja. */}
        <ToastProvider>
          <RoutesWeb />
          {/* Kawa Assistente: chat de IA flutuante, presente em todas as rotas.
              Montado fora do Router para preservar a conversa ao trocar de página. */}
          <AiChat />
        </ToastProvider>
      </ThemeProvider>
    </HelmetProvider>
  </React.StrictMode>,
  rootElement,
)
