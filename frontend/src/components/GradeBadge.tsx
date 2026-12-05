import { GRADE_COLORS, GRADE_LABELS, GRADE_TEXT } from '../utils/format'

export default function GradeBadge({ grade }: { grade: string }) {
  return (
    <span style={{
      background: GRADE_COLORS[grade] ?? '#ccc',
      color: GRADE_TEXT[grade] ?? '#000',
      fontWeight: 700,
      fontSize: '0.72rem',
      padding: '2px 8px',
      borderRadius: 999,
      whiteSpace: 'nowrap',
      fontFamily: 'JetBrains Mono, monospace',
    }}>
      {grade} · {GRADE_LABELS[grade] ?? grade}
    </span>
  )
}
