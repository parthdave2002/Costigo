const nf = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 });

export const inr = (n: number) => `₹${nf.format(Math.round(n))}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const roundTo = (n: number, step: number) => Math.round(n / step) * step;
