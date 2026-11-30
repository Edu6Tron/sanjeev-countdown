import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
  readonly message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || "An unexpected rendering error occurred.",
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="page-shell">
          <main className="page-container">
            <section className="error-fallback" role="alert">
              <h1 className="error-fallback__title">Something went wrong</h1>
              <p className="error-fallback__copy">{this.state.message}</p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={this.handleReload}
              >
                Reload page
              </button>
            </section>
          </main>
        </div>
      );
    }

    return this.props.children;
  }
}
