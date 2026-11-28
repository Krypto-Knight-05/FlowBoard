import { useState } from 'react'
import {
  Plus,
  RotateCcw,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Circle,
} from 'lucide-react'

const ACCENT_COLORS = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
}

const ACCENT_OPTIONS = [
  { value: 'indigo', label: 'Indigo', cls: 'bg-indigo-500' },
  { value: 'emerald', label: 'Emerald', cls: 'bg-emerald-500' },
  { value: 'amber', label: 'Amber', cls: 'bg-amber-500' },
  { value: 'rose', label: 'Rose', cls: 'bg-rose-500' },
]

export function Sidebar({ boards, activeBoardId, onSelectBoard, onCreateBoard, onDeleteBoard, onResetDemo, collapsed, onToggle }) {
  const [creating, setCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newAccent, setNewAccent] = useState('indigo')

  const handleCreate = (e) => {
    e.preventDefault()
    if (!newTitle.trim()) return
    onCreateBoard(newTitle.trim(), newAccent)
    setNewTitle('')
    setNewAccent('indigo')
    setCreating(false)
  }

  if (collapsed) {
    return (
      <div className="flex flex-col items-center w-12 h-full border-r border-slate-200 bg-white py-4 gap-4">
        <button
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
          title="Expand sidebar"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        {boards.map((b) => (
          <button
            key={b.id}
            onClick={() => onSelectBoard(b.id)}
            className={`w-7 h-7 rounded-lg ${ACCENT_COLORS[b.accent] ?? 'bg-indigo-500'} transition-transform hover:scale-110 ${b.id === activeBoardId ? 'ring-2 ring-offset-1 ring-indigo-500' : ''}`}
            title={b.title}
          />
        ))}
      </div>
    )
  }

  return (
    <aside className="flex flex-col w-60 h-full border-r border-slate-200 bg-white shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <img
            src="/logo.png"
            alt="FlowBoard logo"
            className="w-7 h-7 rounded-md object-cover shrink-0"
          />
          <span className="font-semibold text-sm text-slate-900">FlowBoard</span>
        </div>
        <button
          onClick={onToggle}
          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
          title="Collapse sidebar"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Board List */}
      <div className="flex-1 overflow-y-auto py-3 px-2">
        <p className="px-2 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Boards</p>
        {boards.map((board) => (
          <div
            key={board.id}
            className={`group flex items-center gap-2.5 px-2 py-2 rounded-lg cursor-pointer transition-colors mb-0.5 ${
              board.id === activeBoardId
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
            onClick={() => onSelectBoard(board.id)}
          >
            <div className={`w-3 h-3 rounded-full shrink-0 ${ACCENT_COLORS[board.accent] ?? 'bg-indigo-500'}`} />
            <span className="text-sm font-medium flex-1 truncate">{board.title}</span>
            {board.id === activeBoardId && boards.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm(`Delete "${board.title}"?`)) onDeleteBoard(board.id)
                }}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-100 hover:text-rose-600 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}

        {/* New Board Form */}
        {creating ? (
          <form onSubmit={handleCreate} className="mt-2 px-2">
            <input
              autoFocus
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Board name…"
              className="w-full text-sm border border-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2"
            />
            <div className="flex gap-1.5 mb-2">
              {ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setNewAccent(opt.value)}
                  className={`w-5 h-5 rounded-full ${opt.cls} transition-transform hover:scale-110 ${newAccent === opt.value ? 'ring-2 ring-offset-1 ring-slate-500' : ''}`}
                  title={opt.label}
                />
              ))}
            </div>
            <div className="flex gap-1.5">
              <button
                type="submit"
                className="flex-1 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded-md transition-colors"
              >
                Create
              </button>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="flex-1 text-xs font-medium border border-slate-200 hover:bg-slate-100 text-slate-600 py-1.5 rounded-md transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setCreating(true)}
            className="w-full flex items-center gap-2 px-2 py-2 text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors mt-1"
          >
            <Plus className="w-4 h-4" />
            New board
          </button>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 p-3">
        <button
          onClick={() => { if (confirm('Reset all boards to demo data?')) onResetDemo() }}
          className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      </div>
    </aside>
  )
}
