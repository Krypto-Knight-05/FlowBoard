import { Calendar, AlertCircle } from 'lucide-react'
import { isOverdue, formatDueDate } from '../utils/dateUtils.js'

const PRIORITY_STYLES = {
  high: 'bg-rose-50 text-rose-700 border border-rose-200',
  medium: 'bg-amber-50 text-amber-700 border border-amber-200',
  low: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
}

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export function TaskCard({ card, listTitle, onClick, dragHandleProps, isDragging }) {
  const overdue = isOverdue(card.dueDate) && listTitle !== 'Done'
  const formattedDate = formatDueDate(card.dueDate)

  return (
    <div
      onClick={onClick}
      className={`bg-white border rounded-lg p-3 cursor-pointer select-none transition-all group
        ${isDragging
          ? 'shadow-lg ring-2 ring-indigo-500/40 rotate-1 border-slate-300'
          : 'border-slate-200 shadow-xs hover:border-slate-300 hover:shadow-sm'
        }
        ${overdue ? 'border-l-2 border-l-rose-400' : ''}
      `}
    >
      {/* Labels */}
      {card.labels && card.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {card.labels.map((label) => (
            <span
              key={label}
              className="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-medium"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <p className="text-sm font-medium text-slate-800 leading-snug mb-2">{card.title}</p>

      {/* Footer */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Priority badge */}
          {card.priority && (
            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${PRIORITY_STYLES[card.priority] ?? ''}`}>
              {PRIORITY_LABELS[card.priority]}
            </span>
          )}
        </div>

        {/* Due date */}
        {formattedDate && (
          <div className={`flex items-center gap-1 text-xs tabular-nums shrink-0 ${
            overdue ? 'text-rose-600 font-medium' : 'text-slate-400'
          }`}>
            {overdue ? (
              <AlertCircle className="w-3.5 h-3.5" />
            ) : (
              <Calendar className="w-3.5 h-3.5" />
            )}
            {formattedDate}
          </div>
        )}
      </div>
    </div>
  )
}
