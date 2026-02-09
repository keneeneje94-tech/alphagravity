import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(_: Error): State {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="error-boundary">
                    <div className="error-icon">🪲</div>
                    <h1>Something went wrong.</h1>
                    <p>We've encountered an unexpected error. Please try refreshing.</p>
                    <button onClick={() => window.location.reload()}>Refresh Page</button>
                    <style>{`
            .error-boundary {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100vh;
              text-align: center;
              background: #0f172a;
              color: white;
              padding: 20px;
            }
            .error-icon { font-size: 4rem; margin-bottom: 20px; }
            .error-boundary h1 { font-size: 2rem; margin-bottom: 10px; }
            .error-boundary p { color: #94a3b8; margin-bottom: 20px; }
            .error-boundary button {
              background: #3b82f6;
              color: white;
              border: none;
              padding: 12px 24px;
              border-radius: 8px;
              cursor: pointer;
              font-weight: 600;
            }
          `}</style>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
