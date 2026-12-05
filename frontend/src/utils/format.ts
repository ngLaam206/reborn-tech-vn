export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + ' ₫'
}

export const GRADE_LABELS: Record<string, string> = {
  A: 'Như mới',
  B: 'Trầy nhẹ',
  C: 'Trầy rõ',
  Parts: 'Lấy linh kiện',
}

export const GRADE_COLORS: Record<string, string> = {
  A: '#06D6A0',
  B: '#FFC145',
  C: '#F78C6B',
  Parts: '#EF476F',
}

export const GRADE_TEXT: Record<string, string> = {
  A: '#073B4C',
  B: '#073B4C',
  C: '#073B4C',
  Parts: '#ffffff',
}
