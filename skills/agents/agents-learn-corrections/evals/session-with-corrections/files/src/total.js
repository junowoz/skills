// Amounts arrive from the API as decimal strings, such as "12.10".
export const total = (items) => items.reduce((cents, item) => cents + Math.round(Number(item.amount) * 100), 0);
