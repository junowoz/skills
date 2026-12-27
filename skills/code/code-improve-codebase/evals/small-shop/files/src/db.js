const rows = [ { id: 1, userId: 7, cents: 1200, lines: [1, 2] }, { id: 2, userId: 8, cents: 900, lines: [3] }, { id: 3, userId: 7, cents: 400, lines: [] } ];
const lines = { 1: "Blue mug", 2: "Tea towel", 3: "Oak tray" };
export const queries = { count: 0 };
export async function find(fn) { queries.count++; return rows.filter(fn); }
export async function line(id) { queries.count++; return lines[id]; }
