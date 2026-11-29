import React from 'react'
import ReactDOM from 'react-dom'
import { HelmetProvider } from 'react-helmet-async'
import RoutesApp from './Routes'
import AiChat from './components/AiChat'
import './style.css'
import './assets/styles/theme.css'
import { ThemeProvider } from './components/ThemeProvider'
import Modal from 'react-modal';

const rootElement: HTMLElement | null = document.getElementById('root')
Modal.setAppElement('#root');

// eslint-disable-next-line react/no-deprecated
ReactDOM.render(
  <React.StrictMode>
    <HelmetProvider>
      <ThemeProvider>
        <div>
          <RoutesApp />
          {/* Kawa Assistente: chat de IA flutuante, presente em todas as rotas.
              Montado fora do Router para preservar a conversa ao trocar de página. */}
          <AiChat />
        </div>
      </ThemeProvider>
    </HelmetProvider>
  </React.StrictMode>,
  rootElement,
)
