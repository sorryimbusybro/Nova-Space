import React from 'react';
import { RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Prevents sudden white-screen crashes anywhere in NovaSpace and gives users
 * a clean one-tap recovery option without losing saved apps.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Keep error handling quiet in production UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#1F2023] px-6 text-center text-[#E8EAED]">
          <div className="max-w-sm space-y-4 rounded-2xl border border-white/[0.08] bg-[#282A2E] p-6">
            <h1 className="font-display text-xl font-semibold text-white">
              Something went wrong
            </h1>
            <p className="text-sm text-[#9CA3AF]">
              Your saved apps are safe. Reload to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-5 text-sm font-semibold text-[#0B1610]"
            >
              <RotateCcw className="h-4 w-4" />
              Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
