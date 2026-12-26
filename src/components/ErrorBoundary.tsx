import React from 'react';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Deliberately avoid logging user text or stack traces to keep logs clean.
  }

  handleRecover = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.assign('/');
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#CBD5E1] rounded-[12px] p-8">
            <h1 className="text-2xl font-semibold text-[#0B1424] mb-3">
              Something went wrong on this page
            </h1>
            <p className="text-[#475569] mb-6">
              The interface hit an unexpected error. Your saved changes in this browser are still untouched unless storage is blocked.
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="min-h-[44px] px-5 py-2.5 rounded-[12px] bg-[#0F766E] text-white font-medium hover:bg-[#0D5E57] transition-colors cursor-pointer"
            >
              Return to home
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}
