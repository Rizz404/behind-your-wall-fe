import dayjs from 'dayjs'

const numberFormatter = new Intl.NumberFormat('id-ID')

export function formatNumber(value: number): string {
  return numberFormatter.format(value)
}

export function formatDateTime(value: string | Date): string {
  return dayjs(value).format('DD MMM YYYY HH:mm')
}
