import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatCurrency = (amount: number | string, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 2 }).format(Number(amount));

export const formatDate = (date: string | Date) =>
  new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(date));

export const formatDateShort = (date: string | Date) =>
  new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(date));

export const truncate = (str: string, n: number) => str.length > n ? str.substring(0, n) + '…' : str;

export const statusColor = (status: string) => ({
  completed: 'badge-green', confirmed: 'badge-green', active: 'badge-green',
  pending: 'badge-amber', processing: 'badge-blue', open: 'badge-blue',
  cancelled: 'badge-red', failed: 'badge-red', banned: 'badge-red', refunded: 'badge-gray',
  disputed: 'badge-amber', in_progress: 'badge-blue', resolved: 'badge-green', closed: 'badge-gray',
}[status] || 'badge-gray');
