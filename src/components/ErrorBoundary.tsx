import { Component, ErrorInfo, ReactNode } from 'react';
import { WarningCircle } from '@phosphor-icons/react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-m3-background flex items-center justify-center p-4">
          <div className="bg-m3-surface-container rounded-2xl p-8 max-w-md w-full text-center space-y-4 shadow-lg border border-m3-error/20">
            <WarningCircle size={48} className="mx-auto text-m3-error" weight="duotone" />
            <h1 className="text-2xl font-bold text-m3-on-background tracking-tight">Opa, algo deu errado</h1>
            <p className="text-m3-on-surface-variant">
              Tivemos um problema inesperado. Tente recarregar a página.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-m3-primary text-m3-on-primary font-bold rounded-xl shadow-sm w-full hover:opacity-90 active:scale-95 transition-all"
            >
              Recarregar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
