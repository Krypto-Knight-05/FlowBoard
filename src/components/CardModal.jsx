import { useState, useEffect } from 'react'
import { X, Trash2, Calendar, Tag, Flag } from 'lucide-react'

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'medium', label: 'Medium', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  { value: 'high', label: 'High', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
]

export function CardModal({ card, listId, boardId, onClose, onUpdate, onDelete }) {
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description || '')
  const [priority, setPriority] = useState(card.priority || 'medium')
  const [dueDate, setDueDate] = useState(card.dueDate || '')
  const [labelsInput, setLabelsInput] = useState((card.labels || []).join(', '))
  const [dirty, setDirty] = useState(false)

  // Track changes
  useEffect(() => {
    setDirty(
      title !== card.title ||
      description !== (card.description || '') ||
      priority !== card.priority ||
      dueDate !== (card.dueDate || '') ||
      labelsInput !== (card.labels || []).join(', ')
    )
  }, [title, description, priority, dueDate, labelsInput, card])

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') handleClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [dirty, title, description, priority, dueDate, labelsInput])

  const handleClose = () => {
    if (dirty) handleSave()
    onClose()
  }

  const handleSave = () => {
    const labels = labelsInput
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean)
    onUpdate(boardId, listId, card.id, {
      title: title.trim() || card.title,
      description,
      priority,
      dueDate,
      labels,
    })
  }

  const handleDelete = () => {
    if (confirm('Delete this card?')) {
      onDelete(boardId, listId, card.id)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) handleClose() }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]" />

      {/* Modal */}
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-start gap-3 px-6 pt-5 pb-4 border-b border-slate-100">
          <div className="flex-1 min-w-0">
            <textarea
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              rows={2}
              className="w-full text-base font-semibold text-slate-900 resize-none focus:outline-none placeholder:text-slate-400 leading-snug"
              placeholder="Card title…"
            />
          </div>
          <button
            onClick={handleClose}
            className="shrink-0 p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors mt-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Add a more detailed description…"
              className="w-full text-sm text-slate-700 border border-slate-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none placeholder:text-slate-400 leading-relaxed"
            />
          </div>

          {/* Priority */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              <Flag className="w-3.5 h-3.5" /> Priority
            </label>
            <div className="flex gap-2">
              {PRIORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setPriority(opt.value)}
                  className={`flex-1 text-xs font-medium py-1.5 rounded-lg border transition-all ${
                    priority === opt.value
                      ? `${opt.cls} ring-2 ring-offset-1 ring-current`
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              <Calendar className="w-3.5 h-3.5" /> Due Date
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            />
          </div>

          {/* Labels */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              <Tag className="w-3.5 h-3.5" /> Labels
            </label>
            <input
              type="text"
              value={labelsInput}
              onChange={(e) => setLabelsInput(e.target.value)}
              placeholder="Backend, Auth, Frontend…"
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400"
            />
            <p className="text-xs text-slate-400 mt-1">Separate labels with commas</p>
            {/* Preview chips */}
            {labelsInput.trim() && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {labelsInput.split(',').map((l) => l.trim()).filter(Boolean).map((label) => (
                  <span key={label} className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                    {label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-slate-100">
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Delete card
          </button>
          <div className="flex gap-2">
            <button
              onClick={() => { handleClose() }}
              className="text-sm font-medium border border-slate-200 hover:bg-slate-100 text-slate-600 px-4 py-1.5 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => { handleSave(); onClose() }}
              className="text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg transition-colors"
            >
              Save changes
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
