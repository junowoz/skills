import { find, line } from "./db.js";
import { formatMoney } from "./utils/format.js";
export async function getInvoice(id) {
  const [invoice] = await find((r) => r.id === id);
  if (!invoice) return null;
  return { ...invoice, total: formatMoney(invoice.cents), lines: await Promise.all(invoice.lines.map(line)) };
}
export async function listInvoices(userId) {
  const mine = await find((r) => r.userId === userId);
  const out = [];
  for (const r of mine) { const l = []; for (const id of r.lines) l.push(await line(id)); out.push({ ...r, total: "$" + (r.cents / 100).toFixed(2), lines: l }); }
  return out;
}
