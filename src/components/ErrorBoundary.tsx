import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Global fail-secure React Error Boundary.
 * Masks internal stack traces from end users and provides an immediate recovery action.
 */
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error): void {
    // Intentionally suppress raw stack traces in UI to prevent information disclosure (CWE-209)
  }

  private handleReload = (): void => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] w-full bg-canvas-bg flex items-center justify-center p-4 safe-padding">
          <div className="max-w-md w-full bg-surface border border-border-subtle rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-danger/10 border border-danger/30 text-danger flex items-center justify-center mx-auto">
              <AlertTriangle size={24} aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="text-lg font-bold text-text-primary">
                Une interruption inattendue s&apos;est produite
              </h1>
              <p className="text-sm text-text-secondary leading-relaxed">
                Votre progression locale est conservée en sécurité sur votre appareil. Rechargez
                l&apos;application pour reprendre immédiatement votre entraînement.
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="w-full min-h-[48px] px-5 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Recharger l&apos;application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
