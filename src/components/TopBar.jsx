import { useRef, useState, useEffect } from 'react'
import { Search, Sparkles, PanelLeft, X, Paintbrush, Check } from 'lucide-react'
import { BOARD_BACKGROUNDS, getBoardBackground } from '../data/backgrounds.js'

const ACCENT_DOTS = {
  indigo: 'bg-indigo-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  rose: 'bg-rose-500',
}

const PRIORITY_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'high', label: '🔴 High' },
  { value: 'overdue', label: '⏰ Overdue' },
]

function BackgroundSwatch({ bg, isActive, onClick }) {
  return (
    <button
      onClick={onClick}
      title={bg.label}
      className="relative w-12 h-9 rounded-lg overflow-hidden ring-2 transition-all hover:scale-105 focus:outline-none"
      style={{
        ...(isActive ? { ringColor: '#6366f1' } : { ringColor: 'transparent' }),
        boxShadow: isActive ? '0 0 0 2px #6366f1' : '0 0 0 2px transparent',
      }}
    >
      <div className="absolute inset-0" style={bg.style} />
      {isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
          <Check className="w-3.5 h-3.5 text-white drop-shadow" />
        </div>
      )}
    </button>
  )
}

export function TopBar({ board, onToggleSidebar, onAISummary, searchQuery, setSearchQuery, priorityFilter, setPriorityFilter, onChangeBackground }) {
  const inputRef = useRef(null)
  const [bgPickerOpen, setBgPickerOpen] = useState(false)
  const pickerRef = useRef(null)

  const bg = getBoardBackground(board?.background ?? 'slate')

  // Close picker on outside click
  useEffect(() => {
    if (!bgPickerOpen) return
    const handler = (e) => {
      if (!pickerRef.current?.contains(e.target)) setBgPickerOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [bgPickerOpen])

  return (
    <header
      className={`h-14 flex items-center px-4 gap-4 shrink-0 z-10 ${bg.topBar}`}
      style={bg.topBarStyle}
    >
      {/* Left: Toggle + Title */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={onToggleSidebar}
          className={`p-1.5 rounded-md transition-colors lg:hidden ${bg.dark ? 'hover:bg-white/20 text-white/70 hover:text-white' : 'hover:bg-black/10 text-slate-400 hover:text-slate-600'}`}
        >
          <PanelLeft className="w-4 h-4" />
        </button>
        {board ? (
          <div className="flex items-center gap-2 min-w-0">
            <div className={`w-3 h-3 rounded-full shrink-0 ${ACCENT_DOTS[board.accent] ?? 'bg-indigo-500'}`} />
            <h1 className={`text-sm font-semibold truncate ${bg.topBarText}`}>{board.title}</h1>
          </div>
        ) : (
          <h1 className={`text-sm font-semibold ${bg.topBarSubtext}`}>No board selected</h1>
        )}
      </div>

      {/* Center: Search + Filter */}
      <div className="flex-1 flex items-center gap-2 max-w-lg mx-auto">
        <div className="relative flex-1">
          <Search className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none ${bg.topBarSubtext}`} />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search cards…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-8 pr-8 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${bg.topBarInput}`}
            style={bg.topBarInputStyle}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className={`absolute right-2 top-1/2 -translate-y-1/2 ${bg.topBarSubtext}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <div className="flex gap-1">
          {PRIORITY_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setPriorityFilter(f.value)}
              style={priorityFilter !== f.value ? bg.topBarFilterIdleStyle : undefined}
              className={`text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                priorityFilter === f.value ? bg.topBarFilterActive : bg.topBarFilterIdle
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Background Picker + AI Summary */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Background picker */}
        {board && (
          <div className="relative" ref={pickerRef}>
            <button
              onClick={() => setBgPickerOpen((v) => !v)}
              title="Change board background"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                bg.dark
                  ? 'text-white/80 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              style={bg.dark ? { background: 'rgba(255,255,255,0.15)' } : { background: 'rgba(0,0,0,0.07)' }}
            >
              <Paintbrush className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Background</span>
            </button>
            {bgPickerOpen && (
              <div className="absolute top-9 right-0 z-50 bg-white rounded-xl shadow-xl border border-slate-200 p-3 w-64">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">Board Background</p>
                <div className="grid grid-cols-3 gap-2">
                  {BOARD_BACKGROUNDS.map((preset) => (
                    <div key={preset.id} className="flex flex-col items-center gap-1">
                      <BackgroundSwatch
                        bg={preset}
                        isActive={board.background === preset.id}
                        onClick={() => {
                          onChangeBackground(board.id, preset.id)
                          setBgPickerOpen(false)
                        }}
                      />
                      <span className="text-[10px] text-slate-500 font-medium leading-tight text-center">{preset.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* AI Summary */}
        <button
          onClick={onAISummary}
          disabled={!board}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span className="hidden sm:inline">AI Summary</span>
        </button>
      </div>
    </header>
  )
}
