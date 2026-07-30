import React, { Component, ErrorInfo, ReactNode } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public props: Props;
  constructor(props: Props) {
    super(props);
  }

  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught SOC Dashboard Error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-900 border border-rose-500/40 rounded-3xl p-8 text-center space-y-4 shadow-2xl">
            <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto animate-bounce" />
            <h2 className="text-lg font-bold font-mono text-rose-400">SOC System Boundary Error</h2>
            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              An unexpected unexpected runtime exception occurred in the Security Operations workbench module.
            </p>
            <div className="bg-slate-950 p-3 rounded-xl text-[11px] font-mono text-slate-400 text-left overflow-x-auto border border-slate-800">
              {this.state.error?.message || 'Unknown Exception'}
            </div>
            <button
              onClick={() => window.location.reload()}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-semibold transition-all shadow-lg shadow-cyan-900/40"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload SentinelSOC Dashboard</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
