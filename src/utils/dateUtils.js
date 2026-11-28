// Date utility helpers for FlowBoard

export function isOverdue(dueDate) {
  if (!dueDate) return false
  const due = new Date(dueDate)
  due.setHours(23, 59, 59, 999)
  return due < new Date()
}

export function isDueSoon(dueDate, days = 2) {
  if (!dueDate) return false
  const due = new Date(dueDate)
  due.setHours(23, 59, 59, 999)
  const now = new Date()
  const diff = due - now
  return diff > 0 && diff <= days * 24 * 60 * 60 * 1000
}

export function formatDueDate(dueDate) {
  if (!dueDate) return ''
  const date = new Date(dueDate)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
