export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));
  const sign = amount < 0 ? '-' : '';
  return `${sign}\u20BA${formatted}`;
}

export function formatCurrencyShort(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) {
    return `\u20BA${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(amount) >= 1_000) {
    const formatted = new Intl.NumberFormat('tr-TR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
    return `\u20BA${formatted}`;
  }
  return formatCurrency(amount);
}

export function formatSignedCurrency(amount: number): string {
  const prefix = amount >= 0 ? '+' : '';
  return `${prefix}${formatCurrency(amount)}`;
}

const TURKISH_MONTHS = [
  'Ocak', 'Subat', 'Mart', 'Nisan', 'Mayis', 'Haziran',
  'Temmuz', 'Agustos', 'Eylul', 'Ekim', 'Kasim', 'Aralik'
];

const TURKISH_DAYS = [
  'Pazar', 'Pazartesi', 'Sali', 'Carsamba', 'Persembe', 'Cuma', 'Cumartesi'
];

export function formatMonthYear(date: Date): string {
  return `${TURKISH_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatShortMonth(date: Date): string {
  return `${TURKISH_MONTHS[date.getMonth()].slice(0, 3)} '${String(date.getFullYear()).slice(2)}`;
}

export function formatFullDate(date: Date): string {
  return `${date.getDate()} ${TURKISH_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatDateWithDay(date: Date): string {
  return `${TURKISH_DAYS[date.getDay()]}, ${date.getDate()} ${TURKISH_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function getRelativeDateLabel(dateStr: string): string | null {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr + 'T00:00:00');
  const diff = Math.floor((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Bugun';
  if (diff === 1) return 'Dun';
  return null;
}

export function getMonthName(month: number): string {
  return TURKISH_MONTHS[month];
}
