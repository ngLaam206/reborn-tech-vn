const GRADE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  A: { bg: '#06D6A0', text: '#073B4C', label: 'Grade A — Like new' },
  B: { bg: '#FFC145', text: '#073B4C', label: 'Grade B — Light wear' },
  C: { bg: '#F78C6B', text: '#073B4C', label: 'Grade C — Visible wear' },
  Parts: { bg: '#EF476F', text: '#ffffff', label: 'Parts — For parts only' },
}

interface GradeBadgeProps {
  grade: string
  showLabel?: boolean
}

export function GradeBadge({ grade, showLabel }: GradeBadgeProps) {
  const config = GRADE_COLORS[grade] ?? { bg: '#CDD8DB', text: '#073B4C', label: grade }
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: '999px',
        background: config.bg,
        color: config.text,
        fontSize: '0.78rem',
        fontWeight: 600,
        letterSpacing: '0.02em',
      }}
      title={config.label}
    >
      {showLabel ? config.label : `Grade ${grade}`}
    </span>
  )
}

export { GRADE_COLORS }
