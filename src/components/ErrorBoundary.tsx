import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

declare global {
  interface Window {
    __peptrackHardReset?: () => void
    __peptrackMounted?: boolean
  }
}

/**
 * Captura erros de renderização e mostra uma tela recuperável (em vez de
 * uma tela branca). Exibe a mensagem real do erro para diagnóstico e oferece
 * recarregar ou limpar o cache (útil no PWA instalado no iOS).
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log para o console (aparece no Safari/Web Inspector se conectado).
    console.error('[PepTrack] erro de renderização:', error, info.componentStack)
  }

  hardReset = () => {
    if (typeof window.__peptrackHardReset === 'function') {
      window.__peptrackHardReset()
    } else {
      window.location.reload()
    }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="min-h-full flex items-center justify-center px-6 py-10">
        <div className="max-w-sm w-full text-center">
          <div className="eyebrow text-cyan mb-3">SYS.RECOVERY // ERRO</div>
          <h1 className="text-lg font-semibold text-ink mb-2">Algo deu errado</h1>
          <p className="text-sm text-muted mb-4 leading-relaxed">
            O app encontrou um erro. Você pode tentar recarregar. Se persistir,
            limpe o cache — seus dados salvos na sua conta não são afetados.
          </p>
          <pre className="text-left text-[11px] text-danger/90 bg-danger/[0.06] border border-danger/30 rounded-lg p-3 mb-5 overflow-x-auto whitespace-pre-wrap break-words">
            {error.message || String(error)}
          </pre>
          <button className="btn-primary mb-2" onClick={() => window.location.reload()}>
            Recarregar
          </button>
          <button className="btn-ghost w-full" onClick={this.hardReset}>
            Limpar cache e recarregar
          </button>
        </div>
      </div>
    )
  }
}
