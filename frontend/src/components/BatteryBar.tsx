interface BatteryBarProps {
  percent: number
}

function batteryColor(pct: number): string {
  if (pct >= 80) return '#06D6A0'
  if (pct >= 50) return '#FFC145'
  return '#EF476F'
}

export function BatteryBar({ percent }: BatteryBarProps) {
  const color = batteryColor(percent)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div
        style={{
          width: '80px',
          height: '10px',
          background: '#E0E0E0',
          borderRadius: '5px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: '100%',
            background: color,
            borderRadius: '5px',
            transition: 'width 0.3s',
          }}
        />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: '#073B4C' }}>
        {percent}%
      </span>
    </div>
  )
}
