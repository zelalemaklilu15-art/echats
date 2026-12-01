import React, { Component, ErrorInfo, ReactNode } from "react";
import { reportAppError, recoverModuleError } from '@/lib/appErrorTelemetry';
import { Button } from '@/components/ui/button';

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
};

type ErrorBoundaryProps = {
  children: ReactNode;
};

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("[ErrorBoundary] Uncaught React error:", error, errorInfo);
    reportAppError(error, 'react');
    recoverModuleError(error);
    this.setState({ error, errorInfo });
  }

  private reloadApp = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
          <section className="w-full max-w-xl border border-border bg-card p-6 shadow-lg">
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-primary">Echat</p>
                <h1 className="mt-2 text-2xl font-bold">Something went wrong</h1>
              </div>

              <p className="text-sm text-muted-foreground">
                We couldn’t open this screen. Please try again.
              </p>

              <Button
                type="button"
                onClick={this.reloadApp}
              >
                Try again
              </Button>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;