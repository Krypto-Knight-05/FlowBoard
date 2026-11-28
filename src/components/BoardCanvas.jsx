import { useState, useEffect } from 'react'
import { DragDropContext, Droppable } from '@hello-pangea/dnd'
import { Plus, FilterX } from 'lucide-react'
import { ListColumn } from './ListColumn.jsx'
import { isOverdue } from '../utils/dateUtils.js'
import { getBoardBackground } from '../data/backgrounds.js'

export function BoardCanvas({
  board,
  onDragEnd,
  onAddCard,
  onDeleteList,
  onRenameList,
  onCardClick,
  onAddList,
  searchQuery,
  priorityFilter,
}) {
  const [addingList, setAddingList] = useState(false)
  const [newListTitle, setNewListTitle] = useState('')

  const bg = getBoardBackground(board?.background ?? 'slate')
  const filterActive = !!(searchQuery.trim() || priorityFilter !== 'all')

  // Compute which cards pass the filter
  const filteredCardIds = new Set()
  if (filterActive) {
    const q = searchQuery.toLowerCase()
    board.lists.forEach((list) => {
      list.cards.forEach((card) => {
        const matchSearch =
          !q ||
          card.title.toLowerCase().includes(q) ||
          (card.description && card.description.toLowerCase().includes(q)) ||
          (card.labels && card.labels.some((l) => l.toLowerCase().includes(q)))

        const matchPriority =
          priorityFilter === 'all' ||
          (priorityFilter === 'high' && card.priority === 'high') ||
          (priorityFilter === 'overdue' && isOverdue(card.dueDate) && list.title !== 'Done')

        if (matchSearch && matchPriority) filteredCardIds.add(card.id)
      })
    })
  }

  const handleAddList = (e) => {
    e.preventDefault()
    if (!newListTitle.trim()) return
    onAddList(board.id, newListTitle.trim())
    setNewListTitle('')
    setAddingList(false)
  }

  if (!board) return null

  return (
    <div className="flex-1 overflow-hidden relative flex flex-col transition-all duration-500" style={bg.style}>
      {/* Filter active banner */}
      {filterActive && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center gap-2 text-xs text-amber-700 font-medium">
          <FilterX className="w-3.5 h-3.5" />
          Filter active — drag & drop is paused. Clear filters to re-enable.
        </div>
      )}

      {/* Board scroll area */}
      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="board" type="LIST" direction="horizontal">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className="flex gap-4 p-4 overflow-x-auto flex-1 items-start h-full"
            >
              {board.lists.map((list, index) => (
                <ListColumn
                  key={list.id}
                  list={list}
                  index={index}
                  boardId={board.id}
                  onAddCard={onAddCard}
                  onDeleteList={onDeleteList}
                  onRenameList={onRenameList}
                  onCardClick={onCardClick}
                  filterActive={filterActive}
                  filteredCardIds={filteredCardIds}
                  bg={bg}
                />
              ))}
              {provided.placeholder}

              {/* Add List */}
              <div className="shrink-0 w-[300px]">
                {addingList ? (
                  <form
                    onSubmit={handleAddList}
                    className={`rounded-xl p-3 ${bg.column} ${bg.dark ? 'backdrop-blur-sm' : ''}`}
                  >
                    <input
                      autoFocus
                      value={newListTitle}
                      onChange={(e) => setNewListTitle(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Escape') { setAddingList(false); setNewListTitle('') } }}
                      placeholder="List name…"
                      className={`w-full text-sm border rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-2 bg-white text-slate-800 border-slate-300 placeholder:text-slate-400`}
                    />
                    <div className="flex gap-1.5">
                      <button
                        type="submit"
                        className="flex-1 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded-md transition-colors"
                      >
                        Add list
                      </button>
                      <button
                        type="button"
                        onClick={() => { setAddingList(false); setNewListTitle('') }}
                        className={`flex-1 text-xs font-medium py-1.5 rounded-md transition-colors border ${
                          bg.dark
                            ? 'border-white/30 hover:bg-white/20 text-white/80'
                            : 'border-slate-200 hover:bg-slate-200 text-slate-600'
                        }`}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setAddingList(true)}
                    className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm font-medium border border-dashed rounded-xl transition-colors ${bg.addListBtn}`}
                    style={bg.addListBtnStyle}
                  >
                    <Plus className="w-4 h-4" />
                    Add a list
                  </button>
                )}
              </div>
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  )
}
