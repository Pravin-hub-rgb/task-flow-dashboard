import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-900">Something went wrong</h2>
          <p className="mt-2 text-slate-600">We encountered an unexpected error.</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 cursor-pointer rounded-md bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-800"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}