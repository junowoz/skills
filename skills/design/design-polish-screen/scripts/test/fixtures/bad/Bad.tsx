import React from 'react';

export function Bad({ count, price, d }: { count: number; price: number; d: Date }) {
  return (
    <div className="p-5 text-lg font-bold rounded-[7px] w-[480px] transition-all" style={{ padding: 13, fontSize: 15, background: '#ff0000' }}>
      <button onClick={() => {}}><svg width="16" height="16" /></button>
      <input type="text" placeholder="Name" />
      <img src="/a.png" />
      <button>Submit</button>
      <p>Something went wrong</p>
      <p>Are you sure?</p>
      <p>{price.toFixed(2)} and ${price}</p>
      <p>{d.getMonth() + 1}/{d.getFullYear()}</p>
      <p>{count} item{count === 1 ? '' : 's'}</p>
      <p>{`$${price}`}</p>
    </div>
  );
}

export function Bad2({ n, d, x }: { n: number; d: Date; x: number }) {
  const ok = window.confirm('Delete?');
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const pt = `M${x.toFixed(1)},0`;
  return (
    <div onClick={() => ok && alert(key + pt)} className="outline-none">
      {n} file{n === 1 ? '' : 's'}
    </div>
  );
}
