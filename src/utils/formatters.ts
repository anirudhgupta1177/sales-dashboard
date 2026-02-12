export function formatCurrency(value: number): string {
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1).replace(/\.0$/, '')}k`
  }
  return `$${value.toLocaleString()}`
}

export function formatCurrencyFull(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value: number): string {
  return value.toLocaleString()
}

export function formatMonths(value: number): string {
  return `${value.toFixed(1)} months`
}
