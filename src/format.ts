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
