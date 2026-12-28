export const formatNumber = (n: number) => n.toLocaleString('en-US');

export const formatMoney = (n: number, currency = 'USD') =>
  n.toLocaleString('en-US', { style: 'currency', currency, maximumFractionDigits: 0 });

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

// A moment in factory time, for example "27 Dec, 17:32".
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const percent = (part: number, whole: number) => (whole > 0 ? Math.min(100, Math.round((part / whole) * 100)) : 0);

// Today's date in the factory (Bangladesh), as YYYY-MM-DD for date inputs.
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });

const factoryDay = (at: Date) => at.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });

// "Today", "Yesterday" or the date, for a day written as YYYY-MM-DD.
export function dayName(day: string) {
  if (day === today()) return 'Today';
  return day === factoryDay(new Date(Date.now() - 24 * 60 * 60 * 1000)) ? 'Yesterday' : formatDate(day);
}

export const dayOf = (iso: string) => factoryDay(new Date(iso));

export const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit' });
