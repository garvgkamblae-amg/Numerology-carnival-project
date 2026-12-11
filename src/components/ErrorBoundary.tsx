import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Something went wrong while loading this screen. Please reload and try again.';
    if (error?.message) {
      try {
        const parsed = JSON.parse(error.message);
        if (parsed?.operationType) {
          readable =
            'We could not complete this request right now. Please check your connection or staff sign-in and try again.';
        }
      } catch {
        // Keep generic message for unexpected runtime errors
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('App ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5EFE6] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#7D5A3C]/20 bg-[#FAF7F2] p-6 text-center">
            <h1 className="font-display text-3xl font-bold text-[#2F1758]">
              Guru Krupa
            </h1>
            <p className="mt-2 text-sm text-[#7D5A3C]">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2F1758] px-5 py-2.5 text-sm font-medium text-[#F5EFE6]"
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
