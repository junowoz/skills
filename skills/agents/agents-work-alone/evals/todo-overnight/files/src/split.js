export const split = (cents, people) => Array.from({ length: people }, () => Math.round(cents / people));
export const parseAmount = (text) => Math.round(parseFloat(text) * 100);
export const format = (cents) => "$" + cents / 100;
// my note, not finished
