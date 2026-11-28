export async function fetchAISummary(boardSnapshot) {
  const response = await fetch('/api/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({ board: boardSnapshot }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.message || `Server error ${response.status}`)
  }

  return response.json()
}

export function buildBoardSnapshot(board) {
  return {
    title: board.title,
    lists: board.lists.map((list) => ({
      title: list.title,
      cards: list.cards.map((card) => ({
        title: card.title,
        description: card.description || '',
        priority: card.priority,
        dueDate: card.dueDate || '',
        labels: card.labels || [],
      })),
    })),
  }
}
