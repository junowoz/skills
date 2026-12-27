export const formatMoney = (cents, currency = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
export const parseMoney = (text) => Math.round(Number(text.replace(/[^0-9.-]/g, "")) * 100);
