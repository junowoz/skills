import React from 'react';
import { Button } from './ui';

export function Good({ n, price, locale }: { n: number; price: number; locale: string }) {
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(price);
  const noun = new Intl.PluralRules(locale).select(n);
  return (
    <form className="p-4 text-sm font-semibold w-full max-w-[480px]">
      <label htmlFor="name">Name</label>
      <input id="name" type="text" />
      <label>Email <input type="email" /></label>
      <input type="search" aria-label="Search tasks" />
      <Button aria-label="Close dialog"><svg width="16" height="16" /></Button>
      <button aria-label="Close dialog"><svg width="16" height="16" /></button>
      <button>Save draft</button>
      <img src="/a.png" alt="" />
      <p>No tasks yet. Create a task to start.</p>
      <p>{money} {noun}</p>
      {/* ui-check-ignore */}
      <p style={{ padding: 13 }}>kept</p>
    </form>
  );
}

export function Good2({ n, d, x, ok }: { n: number; d: Date; x: number; ok: () => void }) {
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const pt = `M${x.toFixed(1)},0`;
  return (
    <div role="button" tabIndex={0} onClick={ok} onKeyDown={ok} className="outline-none focus-visible:ring-2">
      <span aria-hidden>{key}{pt}</span>
      <span onClick={(e) => e.stopPropagation()}>{n}</span>
    </div>
  );
}
