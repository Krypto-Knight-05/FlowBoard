import { useState, useEffect } from 'react'
import { X, Sparkles, RotateCcw, AlertTriangle, CheckCircle, AlertCircle, TrendingUp, ChevronRight } from 'lucide-react'
import { fetchAISummary, buildBoardSnapshot } from '../services/aiService.js'
import { isOverdue } from '../utils/dateUtils.js'

const HEALTH_CONFIG = {
  'On Track': {
    cls: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    icon: CheckCircle,
    dot: 'bg-emerald-500',
  },
  'At Risk': {
    cls: 'bg-amber-50 text-amber-700 border border-amber-200',
    icon: AlertTriangle,
    dot: 'bg-amber-500',
  },
  'Blocked': {
    cls: 'bg-rose-50 text-rose-700 border border-rose-200',
    icon: AlertCircle,
    dot: 'bg-rose-500',
  },
}

function SkeletonLine({ width = 'w-full', height = 'h-3' }) {
  return <div className={`${width} ${height} bg-slate-200 rounded animate-pulse`} />
}

function BoardMetrics({ board }) {
  let total = 0, highPriority = 0, overdue = 0, done = 0
  board.lists.forEach((list) => {
    list.cards.forEach((card) => {
      total++
      if (card.priority === 'high') highPriority++
      if (isOverdue(card.dueDate) && list.title !== 'Done') overdue++
      if (list.title === 'Done') done++
    })
  })
  const completion = total > 0 ? Math.round((done / total) * 100) : 0

  return (
    <div className="grid grid-cols-4 gap-2 mb-4">
      {[
        { label: 'Total', value: total, cls: 'text-slate-700' },
        { label: 'High Pri.', value: highPriority, cls: 'text-rose-600' },
        { label: 'Overdue', value: overdue, cls: 'text-amber-600' },
        { label: 'Done %', value: `${completion}%`, cls: 'text-emerald-600' },
      ].map((m) => (
        <div key={m.label} className="text-center bg-slate-50 rounded-xl p-2.5 border border-slate-100">
          <p className={`text-lg font-bold tabular-nums ${m.cls}`}>{m.value}</p>
          <p className="text-xs text-slate-500 mt-0.5">{m.label}</p>
        </div>
      ))}
    </div>
  )
}

export function AISummaryDrawer({ board, isOpen, onClose }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  useEffect(() => {
    if (isOpen && !result && !loading) {
      fetchSummary()
    }
  }, [isOpen])

  const fetchSummary = async () => {
    if (!board) return
    setLoading(true)
    setError(null)
    try {
      const snapshot = buildBoardSnapshot(board)
      const data = await fetchAISummary(snapshot)
      setResult(data)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err.message || 'Failed to load AI summary. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const healthCfg = result ? (HEALTH_CONFIG[result.healthStatus] ?? HEALTH_CONFIG['At Risk']) : null

  if (!isOpen) return null

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-30 bg-slate-900/20 backdrop-blur-[1px]"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 right-0 z-40 w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">AI Board Summary</h2>
              {lastUpdated && (
                <p className="text-xs text-slate-400 tabular-nums">
                  {lastUpdated.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchSummary}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 px-2.5 py-1.5 rounded-lg transition-colors disabled:opacity-40"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Client-computed metrics — always shown */}
          {board && <BoardMetrics board={board} />}

          {/* Loading skeleton */}
          {loading && (
            <div className="space-y-5">
              <div className="space-y-2">
                <SkeletonLine width="w-24" height="h-6" />
                <SkeletonLine width="w-full" />
                <SkeletonLine width="w-5/6" />
                <SkeletonLine width="w-4/6" />
              </div>
              <div className="space-y-2">
                <SkeletonLine width="w-28" />
                <SkeletonLine />
                <SkeletonLine width="w-5/6" />
              </div>
              <div className="space-y-2">
                <SkeletonLine width="w-32" />
                <SkeletonLine />
                <SkeletonLine width="w-3/4" />
              </div>
            </div>
          )}

          {/* Error state */}
          {error && !loading && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-sm text-rose-700">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="font-medium mb-1">Couldn't load AI summary</p>
                  <p className="text-xs text-rose-600">{error}</p>
                  <button
                    onClick={fetchSummary}
                    className="mt-2 text-xs font-medium text-rose-700 underline hover:no-underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {result && !loading && (
            <>
              {/* Health Status */}
              {healthCfg && (
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${healthCfg.cls}`}>
                  <div className={`w-2 h-2 rounded-full ${healthCfg.dot}`} />
                  {result.healthStatus}
                </div>
              )}

              {/* Executive Summary */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Executive Summary</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{result.executiveSummary}</p>
              </div>

              {/* Bottlenecks */}
              {result.bottlenecks?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    Bottlenecks & Risks
                  </h3>
                  <ul className="space-y-2">
                    {result.bottlenecks.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <ChevronRight className="w-3.5 h-3.5 mt-0.5 text-amber-500 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Next Steps */}
              {result.nextSteps?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                    Recommended Next Steps
                  </h3>
                  <ul className="space-y-2">
                    {result.nextSteps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className="text-xs font-bold text-indigo-500 mt-0.5 w-4 shrink-0 tabular-nums">{i + 1}.</span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Flagged Cards */}
              {result.flaggedCards?.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Flagged Cards</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {result.flaggedCards.map((card, i) => (
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full font-medium"
                      >
                        {card}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
