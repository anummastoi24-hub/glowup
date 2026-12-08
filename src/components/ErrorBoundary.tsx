import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FDF7F8] flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-[28px] p-7 shadow-[0_12px_36px_-12px_rgba(255,84,112,0.16)] border border-[#F8DCE2] text-center">
            <h1 className="text-xl font-bold text-[#1E1926]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#6E6778] leading-relaxed">
              We ran into a temporary issue syncing your tasks. Please reload and try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 w-full h-12 rounded-full bg-[#FF5470] text-white font-semibold text-sm hover:bg-[#F23F5E] transition-colors"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
