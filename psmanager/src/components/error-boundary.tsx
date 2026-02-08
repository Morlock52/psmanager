"use client";

import { Component, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex items-center justify-center h-full bg-[#0a0a0f] p-8">
          <div className="max-w-md text-center">
            <div className="text-[#ff00ff] text-sm font-mono mb-4">
              {"// SYSTEM_ERROR"}
            </div>
            <pre className="text-xs text-[#ff00ff]/60 bg-[#050510] border border-[#ff00ff]/20 rounded p-4 mb-4 text-left overflow-auto max-h-40">
              {this.state.error?.message || "Unknown error"}
            </pre>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-4 py-2 border border-[#00ff41]/40 text-[#00ff41] text-sm rounded hover:bg-[#00ff41]/10 transition-all"
            >
              {">"} RETRY
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
