import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-[#EBE0D2] p-6">
          <div className="paper-card max-w-md rounded-[24px] p-7 text-center">
            <h1 className="text-lg font-bold text-[#4F423B]">
              Something went wrong · დაფიქსირდა შეცდომა
            </h1>
            <p className="mt-2 text-sm text-[#6B5A51]">
              Please reload the page to restore the invitation card.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#EBB2A1] px-6 py-2 text-sm font-bold text-[#3F312A] transition-colors hover:bg-[#E39F8C]"
            >
              Reload · განახლება
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
