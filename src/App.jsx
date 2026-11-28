import { useState, useCallback } from 'react'
import { useBoardStore } from './hooks/useBoardStore.js'
import { Sidebar } from './components/Sidebar.jsx'
import { TopBar } from './components/TopBar.jsx'
import { BoardCanvas } from './components/BoardCanvas.jsx'
import { CardModal } from './components/CardModal.jsx'
import { AISummaryDrawer } from './components/AISummaryDrawer.jsx'
import { Toast, useToast } from './components/Toast.jsx'

export default function App() {
  const store = useBoardStore()
  const { state, activeBoard } = store

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false)
  const [openCard, setOpenCard] = useState(null) // { card, listId }

  const { toasts, addToast, removeToast } = useToast()

  // ── Drag & Drop ──────────────────────────────────────────────────────────
  const handleDragEnd = useCallback(
    (result) => {
      const { destination, source, type } = result
      if (!destination) return
      if (destination.droppableId === source.droppableId && destination.index === source.index) return

      if (type === 'LIST') {
        store.reorderList(activeBoard.id, source.index, destination.index)
        return
      }

      if (type === 'CARD') {
        store.moveCard(
          activeBoard.id,
          source.droppableId,
          destination.droppableId,
          source.index,
          destination.index
        )
      }
    },
    [activeBoard, store]
  )

  // ── Card Modal ───────────────────────────────────────────────────────────
  const handleCardClick = useCallback((card, listId) => {
    setOpenCard({ card, listId })
  }, [])

  const handleCardUpdate = useCallback(
    (boardId, listId, cardId, updates) => {
      store.updateCard(boardId, listId, cardId, updates)
      addToast('Card updated', 'success')
    },
    [store, addToast]
  )

  const handleCardDelete = useCallback(
    (boardId, listId, cardId) => {
      store.deleteCard(boardId, listId, cardId)
      setOpenCard(null)
      addToast('Card deleted', 'info')
    },
    [store, addToast]
  )

  // ── Board Actions ────────────────────────────────────────────────────────
  const handleCreateBoard = useCallback(
    (title, accent) => {
      store.createBoard(title, accent)
      addToast(`Board "${title}" created`, 'success')
    },
    [store, addToast]
  )

  const handleDeleteBoard = useCallback(
    (boardId) => {
      store.deleteBoard(boardId)
      addToast('Board deleted', 'info')
    },
    [store, addToast]
  )

  const handleResetDemo = useCallback(() => {
    store.resetDemo()
    addToast('Demo data restored', 'success')
  }, [store, addToast])

  const handleChangeBackground = useCallback(
    (boardId, background) => {
      store.updateBoardBackground(boardId, background)
    },
    [store]
  )

  // ── List Actions ─────────────────────────────────────────────────────────
  const handleAddList = useCallback(
    (boardId, title) => {
      store.createList(boardId, title)
      addToast(`List "${title}" added`, 'success')
    },
    [store, addToast]
  )

  const handleAddCard = useCallback(
    (boardId, listId, title) => {
      store.createCard(boardId, listId, title)
    },
    [store]
  )

  // ── Render the refreshed card if modal is open ───────────────────────────
  const refreshedOpenCard = openCard && activeBoard
    ? (() => {
        for (const list of activeBoard.lists) {
          if (list.id === openCard.listId) {
            const card = list.cards.find((c) => c.id === openCard.card.id)
            if (card) return { card, listId: list.id }
          }
        }
        return null
      })()
    : null

  return (
    <div className="h-screen overflow-hidden flex bg-slate-900">
      {/* Sidebar */}
      <Sidebar
        boards={state.boards}
        activeBoardId={state.activeBoardId}
        onSelectBoard={store.setActiveBoard}
        onCreateBoard={handleCreateBoard}
        onDeleteBoard={handleDeleteBoard}
        onResetDemo={handleResetDemo}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar
          board={activeBoard}
          onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
          onAISummary={() => setAiDrawerOpen(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          onChangeBackground={handleChangeBackground}
        />

        {activeBoard ? (
          <BoardCanvas
            board={activeBoard}
            onDragEnd={handleDragEnd}
            onAddCard={handleAddCard}
            onDeleteList={(boardId, listId) => { store.deleteList(boardId, listId); addToast('List deleted', 'info') }}
            onRenameList={store.renameList}
            onCardClick={handleCardClick}
            onAddList={handleAddList}
            searchQuery={searchQuery}
            priorityFilter={priorityFilter}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-slate-400 text-sm">No board selected.</p>
              <p className="text-slate-400 text-xs mt-1">Create a board from the sidebar to get started.</p>
            </div>
          </div>
        )}
      </div>

      {/* Card Modal */}
      {refreshedOpenCard && (
        <CardModal
          card={refreshedOpenCard.card}
          listId={refreshedOpenCard.listId}
          boardId={activeBoard.id}
          onClose={() => setOpenCard(null)}
          onUpdate={handleCardUpdate}
          onDelete={handleCardDelete}
        />
      )}

      {/* AI Summary Drawer */}
      <AISummaryDrawer
        board={activeBoard}
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
      />

      {/* Toasts */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  )
}
