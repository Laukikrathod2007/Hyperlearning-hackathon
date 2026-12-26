import React from 'react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('TalentForge TalentIQ ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#04080f] text-white font-sans">
          <div className="max-w-lg w-full p-8 rounded-2xl border border-red-500/30 bg-[#0d1117] text-center space-y-4 shadow-2xl">
            <div className="h-14 w-14 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto text-2xl font-bold">
              ⚠️
            </div>
            <h2 className="text-xl font-extrabold text-white">Module Execution Exception</h2>
            <p className="text-xs text-slate-300">
              A temporary runtime error occurred in this view.
            </p>
            {this.state.error && (
              <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/10 text-red-300 text-left font-mono text-[11px] overflow-x-auto max-h-32">
                {this.state.error.toString()}
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  this.setState({ hasError: false, error: null })
                }}
                className="flex-1 py-3 text-xs font-extrabold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg transition-all"
              >
                Try Re-rendering View
              </button>
              <button
                onClick={() => {
                  window.location.href = '/'
                }}
                className="px-5 py-3 text-xs font-extrabold rounded-xl border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10"
              >
                Reset App
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
export default ErrorBoundary
