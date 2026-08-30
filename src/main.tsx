import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth/AuthProvider'
import { ErrorBoundary } from './components/ErrorBoundary'
import { ensureSeed } from './db/db'
import './index.css'

/**
 * Força o service worker a checar por nova versão quando o app volta ao
 * primeiro plano (essencial no PWA instalado no iOS, que não recarrega
 * sozinho). Com registerType 'autoUpdate', ao encontrar nova versão o app
 * recarrega automaticamente.
 */
function setupUpdateChecks() {
  if (!('serviceWorker' in navigator)) return
  const check = () =>
    navigator.serviceWorker
      .getRegistration()
      .then((r) => r?.update())
      .catch(() => {})
  window.setInterval(check, 30 * 60 * 1000)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check()
  })
  window.addEventListener('online', check)
}

function render() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '')
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ErrorBoundary>
        <BrowserRouter basename={basename}>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </React.StrictMode>
  )
  // Sinaliza ao watchdog do index.html que o app montou.
  window.__peptrackMounted = true
}

/** Tela de recuperação para falhas de boot (ex.: IndexedDB indisponível). */
function renderBootError(err: unknown) {
  window.__peptrackMounted = true
  const root = document.getElementById('root')
  if (!root) return
  const msg = err instanceof Error ? err.message : String(err)
  root.innerHTML =
    '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;color:#E8EEF6;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif">' +
    '<div style="max-width:340px;text-align:center">' +
    '<div style="font-family:ui-monospace,Menlo,monospace;font-size:11px;letter-spacing:.18em;color:#22D3EE;text-transform:uppercase;margin-bottom:12px">SYS.RECOVERY</div>' +
    '<div style="font-size:18px;font-weight:600;margin-bottom:8px">Não foi possível iniciar</div>' +
    '<p style="font-size:14px;color:#8A97A8;line-height:1.5;margin:0 0 16px">Tente limpar o cache e recarregar. Seus dados na nuvem não são afetados.</p>' +
    '<pre style="text-align:left;font-size:11px;color:#F43F5E;background:rgba(244,63,94,.06);border:1px solid rgba(244,63,94,.3);border-radius:8px;padding:12px;margin:0 0 16px;overflow-x:auto;white-space:pre-wrap;word-break:break-word">' +
    msg.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c] as string) +
    '</pre>' +
    '<button onclick="window.__peptrackHardReset ? window.__peptrackHardReset() : location.reload()" style="width:100%;padding:14px;border-radius:12px;border:none;background:#22D3EE;color:#05080F;font-weight:600;font-size:15px">Limpar cache e recarregar</button>' +
    '</div></div>'
}

async function bootstrap() {
  setupUpdateChecks()
  try {
    await ensureSeed()
    render()
  } catch (err) {
    console.error('[PepTrack] falha no boot:', err)
    renderBootError(err)
  }
}

bootstrap()
