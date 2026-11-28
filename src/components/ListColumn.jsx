import { useState, useRef, useEffect } from 'react'
import { Draggable, Droppable } from '@hello-pangea/dnd'
import { Plus, MoreHorizontal, Pencil, Trash2, GripVertical } from 'lucide-react'
import { TaskCard } from './TaskCard.jsx'
import { isOverdue } from '../utils/dateUtils.js'

export function ListColumn({
  list,
  index,
  boardId,
  onAddCard,
  onDeleteList,
  onRenameList,
  onCardClick,
  filterActive,
  filteredCardIds,
  bg,
}) {
  const [addingCard, setAddingCard] = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')
  const [renaming, setRenaming] = useState(false)
  const [listTitle, setListTitle] = useState(list.title)
  const [menuOpen, setMenuOpen] = useState(false)
  const textareaRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    setListTitle(list.title)
  }, [list.title])

  useEffect(() => {
    if (addingCard && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [addingCard])

  // Close menu on outside click
  useEffect(() => {
    if (!menuOpen) return
    const handler = (e) => {
      if (!menuRef.current?.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [menuOpen])

  const handleAddCard = (e) => {
    e.preventDefault()
    if (!newCardTitle.trim()) return
    onAddCard(boardId, list.id, newCardTitle.trim())
    setNewCardTitle('')
    setAddingCard(false)
  }

  const handleRename = () => {
    if (listTitle.trim() && listTitle.trim() !== list.title) {
      onRenameList(boardId, list.id, listTitle.trim())
    } else {
      setListTitle(list.title)
    }
    setRenaming(false)
  }

  const colCls = bg?.column ?? 'bg-slate-100/90 border border-slate-200/80'
  const textCls = bg?.columnText ?? 'text-slate-700'
  const subtextCls = bg?.columnSubtext ?? 'text-slate-400'
  const dark = bg?.dark ?? false

  const visibleCards = filterActive
    ? list.cards.filter((c) => filteredCardIds.has(c.id))
    : list.cards

  return (
    <Draggable draggableId={list.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`shrink-0 w-[300px] flex flex-col rounded-xl max-h-[calc(100vh-7rem)] ${colCls}`}
          style={{ ...(provided.draggableProps.style ?? {}), ...(bg?.columnStyle ?? {}) }}
        >
          {/* Column Header */}
          <div
            {...provided.dragHandleProps}
            className="flex items-center gap-2 px-3 pt-3 pb-2 cursor-grab active:cursor-grabbing"
          >
            <GripVertical className={`w-4 h-4 shrink-0 ${subtextCls}`} />
            {renaming ? (
              <input
                autoFocus
                value={listTitle}
                onChange={(e) => setListTitle(e.target.value)}
                onBlur={handleRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRename()
                  if (e.key === 'Escape') { setListTitle(list.title); setRenaming(false) }
                }}
                className="flex-1 text-sm font-semibold bg-white text-slate-700 border border-indigo-400 rounded px-1.5 py-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            ) : (
              <button
                className={`flex-1 text-left text-sm font-semibold transition-colors ${textCls}`}
                onClick={() => setRenaming(true)}
              >
                {list.title}
              </button>
            )}
            <span className={`text-xs tabular-nums font-medium px-1.5 py-0.5 rounded-full ${
              dark ? 'bg-white/20 text-white/70' : 'bg-slate-200 text-slate-400'
            }`}>
              {visibleCards.length}
            </span>
            {/* Menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className={`p-1 rounded transition-colors ${
                  dark ? 'hover:bg-white/20 text-white/60 hover:text-white' : 'hover:bg-slate-200 text-slate-400 hover:text-slate-600'
                }`}
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {menuOpen && (
                <div className="absolute top-6 right-0 z-30 bg-white border border-slate-200 rounded-lg shadow-lg py-1 min-w-[140px]">
                  <button
                    onClick={() => { setRenaming(true); setMenuOpen(false) }}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Rename
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); if (confirm(`Delete "${list.title}" and all its cards?`)) onDeleteList(boardId, list.id) }}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete list
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Cards Drop Zone */}
          <Droppable droppableId={list.id} type="CARD">
            {(dropProvided, dropSnapshot) => (
              <div
                ref={dropProvided.innerRef}
                {...dropProvided.droppableProps}
                className={`flex-1 overflow-y-auto px-3 pb-2 flex flex-col gap-2 min-h-[48px] transition-colors rounded-b-lg ${
                  dropSnapshot.isDraggingOver
                    ? 'bg-indigo-50/60 ring-1 ring-indigo-300 ring-inset'
                    : ''
                }`}
              >
                {visibleCards.length === 0 && !dropSnapshot.isDraggingOver && (
                  <div className="border-2 border-dashed border-slate-300 rounded-lg py-6 flex items-center justify-center">
                    <span className="text-xs text-slate-400">Drop a card here</span>
                  </div>
                )}
                {visibleCards.map((card, cardIndex) => {
                  // Find real index in list.cards for drag purposes
                  const realIndex = list.cards.findIndex((c) => c.id === card.id)
                  return (
                    <Draggable
                      key={card.id}
                      draggableId={card.id}
                      index={filterActive ? realIndex : cardIndex}
                      isDragDisabled={filterActive}
                    >
                      {(cardProvided, cardSnapshot) => (
                        <div
                          ref={cardProvided.innerRef}
                          {...cardProvided.draggableProps}
                          {...cardProvided.dragHandleProps}
                        >
                          <TaskCard
                            card={card}
                            listTitle={list.title}
                            onClick={() => onCardClick(card, list.id)}
                            isDragging={cardSnapshot.isDragging}
                          />
                        </div>
                      )}
                    </Draggable>
                  )
                })}
                {dropProvided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Add Card */}
          <div className="px-3 pb-3 pt-1">
            {addingCard ? (
              <form onSubmit={handleAddCard}>
                <textarea
                  ref={textareaRef}
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddCard(e) }
                    if (e.key === 'Escape') { setAddingCard(false); setNewCardTitle('') }
                  }}
                  placeholder="Card title…"
                  rows={2}
                  className="w-full text-sm border border-slate-300 rounded-lg px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-2"
                />
                <div className="flex gap-1.5">
                  <button
                    type="submit"
                    className="flex-1 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded-md transition-colors"
                  >
                    Add card
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAddingCard(false); setNewCardTitle('') }}
                    className="flex-1 text-xs font-medium border border-slate-200 hover:bg-slate-200 text-slate-600 py-1.5 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setAddingCard(true)}
                className={`w-full flex items-center gap-1.5 text-xs font-medium py-1.5 px-2 rounded-lg transition-colors ${
                  dark ? 'text-white/70 hover:text-white' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/70'
                }`}
                style={dark ? { background: 'rgba(255,255,255,0.08)' } : undefined}
              >
                <Plus className="w-3.5 h-3.5" />
                Add a card
              </button>
            )}
          </div>
        </div>
      )}
    </Draggable>
  )
}
