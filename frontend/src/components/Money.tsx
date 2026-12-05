interface MoneyProps {
  amount: number
  className?: string
}

export function Money({ amount, className }: MoneyProps) {
  const formatted = amount.toLocaleString('vi-VN').replace(/\./g, '.') + ' ₫'
  return <span className={className} style={{ fontFamily: 'var(--font-mono)' }}>{formatted}</span>
}
