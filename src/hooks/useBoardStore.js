import { useReducer, useEffect, useCallback } from 'react'
import { storage } from '../services/storage.js'
import { generateId } from '../utils/dateUtils.js'

// ─── Reducer ────────────────────────────────────────────────────────────────

function boardReducer(state, action) {
  switch (action.type) {
    // ── Board Actions ──
    case 'SET_ACTIVE_BOARD':
      return { ...state, activeBoardId: action.boardId }

    case 'CREATE_BOARD': {
      const newBoard = {
        id: generateId('board'),
        title: action.title,
        accent: action.accent || 'indigo',
        background: 'slate',
        lists: [],
      }
      return {
        ...state,
        boards: [...state.boards, newBoard],
        activeBoardId: newBoard.id,
      }
    }

    case 'RENAME_BOARD':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId ? { ...b, title: action.title } : b
        ),
      }

    case 'UPDATE_BOARD_BACKGROUND':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId ? { ...b, background: action.background } : b
        ),
      }

    case 'DELETE_BOARD': {
      const remaining = state.boards.filter((b) => b.id !== action.boardId)
      const activeBoardId =
        state.activeBoardId === action.boardId
          ? (remaining[0]?.id ?? null)
          : state.activeBoardId
      return { ...state, boards: remaining, activeBoardId }
    }

    case 'RESET_DEMO': {
      const fresh = storage.reset()
      return fresh
    }

    // ── List Actions ──
    case 'CREATE_LIST':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId
            ? {
                ...b,
                lists: [
                  ...b.lists,
                  { id: generateId('list'), title: action.title, cards: [] },
                ],
              }
            : b
        ),
      }

    case 'RENAME_LIST':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId
            ? {
                ...b,
                lists: b.lists.map((l) =>
                  l.id === action.listId ? { ...l, title: action.title } : l
                ),
              }
            : b
        ),
      }

    case 'DELETE_LIST':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId
            ? { ...b, lists: b.lists.filter((l) => l.id !== action.listId) }
            : b
        ),
      }

    case 'REORDER_LIST': {
      const { boardId, sourceIndex, destIndex } = action
      return {
        ...state,
        boards: state.boards.map((b) => {
          if (b.id !== boardId) return b
          const lists = [...b.lists]
          const [moved] = lists.splice(sourceIndex, 1)
          lists.splice(destIndex, 0, moved)
          return { ...b, lists }
        }),
      }
    }

    // ── Card Actions ──
    case 'CREATE_CARD':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId
            ? {
                ...b,
                lists: b.lists.map((l) =>
                  l.id === action.listId
                    ? {
                        ...l,
                        cards: [
                          ...l.cards,
                          {
                            id: generateId('card'),
                            title: action.title,
                            description: '',
                            priority: 'medium',
                            dueDate: '',
                            labels: [],
                            createdAt: new Date().toISOString(),
                          },
                        ],
                      }
                    : l
                ),
              }
            : b
        ),
      }

    case 'UPDATE_CARD':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId
            ? {
                ...b,
                lists: b.lists.map((l) =>
                  l.id === action.listId
                    ? {
                        ...l,
                        cards: l.cards.map((c) =>
                          c.id === action.cardId
                            ? { ...c, ...action.updates }
                            : c
                        ),
                      }
                    : l
                ),
              }
            : b
        ),
      }

    case 'DELETE_CARD':
      return {
        ...state,
        boards: state.boards.map((b) =>
          b.id === action.boardId
            ? {
                ...b,
                lists: b.lists.map((l) =>
                  l.id === action.listId
                    ? {
                        ...l,
                        cards: l.cards.filter((c) => c.id !== action.cardId),
                      }
                    : l
                ),
              }
            : b
        ),
      }

    case 'MOVE_CARD': {
      const { boardId, sourceListId, destListId, sourceIndex, destIndex } = action
      return {
        ...state,
        boards: state.boards.map((b) => {
          if (b.id !== boardId) return b
          const lists = b.lists.map((l) => ({ ...l, cards: [...l.cards] }))
          const sourceList = lists.find((l) => l.id === sourceListId)
          const destList = lists.find((l) => l.id === destListId)
          if (!sourceList || !destList) return b
          const [card] = sourceList.cards.splice(sourceIndex, 1)
          destList.cards.splice(destIndex, 0, card)
          return { ...b, lists }
        }),
      }
    }

    default:
      return state
  }
}

// ─── Hook ───────────────────────────────────────────────────────────────────

export function useBoardStore() {
  const [state, dispatch] = useReducer(boardReducer, null, () => storage.load())

  // Persist on every state change
  useEffect(() => {
    storage.save(state)
  }, [state])

  const activeBoard = state.boards.find((b) => b.id === state.activeBoardId) ?? null

  // ── Board actions ──
  const setActiveBoard = useCallback((boardId) => dispatch({ type: 'SET_ACTIVE_BOARD', boardId }), [])
  const createBoard = useCallback((title, accent) => dispatch({ type: 'CREATE_BOARD', title, accent }), [])
  const renameBoard = useCallback((boardId, title) => dispatch({ type: 'RENAME_BOARD', boardId, title }), [])
  const deleteBoard = useCallback((boardId) => dispatch({ type: 'DELETE_BOARD', boardId }), [])
  const resetDemo = useCallback(() => dispatch({ type: 'RESET_DEMO' }), [])
  const updateBoardBackground = useCallback((boardId, background) => dispatch({ type: 'UPDATE_BOARD_BACKGROUND', boardId, background }), [])

  // ── List actions ──
  const createList = useCallback((boardId, title) => dispatch({ type: 'CREATE_LIST', boardId, title }), [])
  const renameList = useCallback((boardId, listId, title) => dispatch({ type: 'RENAME_LIST', boardId, listId, title }), [])
  const deleteList = useCallback((boardId, listId) => dispatch({ type: 'DELETE_LIST', boardId, listId }), [])
  const reorderList = useCallback((boardId, sourceIndex, destIndex) =>
    dispatch({ type: 'REORDER_LIST', boardId, sourceIndex, destIndex }), [])

  // ── Card actions ──
  const createCard = useCallback((boardId, listId, title) =>
    dispatch({ type: 'CREATE_CARD', boardId, listId, title }), [])
  const updateCard = useCallback((boardId, listId, cardId, updates) =>
    dispatch({ type: 'UPDATE_CARD', boardId, listId, cardId, updates }), [])
  const deleteCard = useCallback((boardId, listId, cardId) =>
    dispatch({ type: 'DELETE_CARD', boardId, listId, cardId }), [])
  const moveCard = useCallback((boardId, sourceListId, destListId, sourceIndex, destIndex) =>
    dispatch({ type: 'MOVE_CARD', boardId, sourceListId, destListId, sourceIndex, destIndex }), [])

  return {
    state,
    activeBoard,
    setActiveBoard,
    createBoard,
    renameBoard,
    deleteBoard,
    resetDemo,
    updateBoardBackground,
    createList,
    renameList,
    deleteList,
    reorderList,
    createCard,
    updateCard,
    deleteCard,
    moveCard,
  }
}
