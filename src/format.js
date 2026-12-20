export function money(value) {
  return value == null
    ? '—'
    : Number(value).toLocaleString('en-US', { style: 'currency', currency: 'USD' })
}
export function person(employee) {
  return (
    employee?.full_name ||
    [employee?.first_name, employee?.last_name].filter(Boolean).join(' ') ||
    '—'
  )
}
export function dateLabel(value, year = true) {
  if (!value) return '—'
  const date = new Date(value.split('T')[0] + 'T00:00:00')
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: year ? 'numeric' : undefined,
      })
}
