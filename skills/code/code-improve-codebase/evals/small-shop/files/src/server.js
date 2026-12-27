import http from "node:http";
import { getInvoice, listInvoices } from "./invoices.js";
import { userFrom } from "./auth.js";
export const server = http.createServer(async (req, res) => {
  const user = userFrom(req);
  if (!user) { res.writeHead(401); return res.end(); }
  const one = /^\/invoices\/(\d+)$/.exec(req.url);
  res.setHeader("content-type", "application/json");
  if (one) return res.end(JSON.stringify(await getInvoice(Number(one[1]))));
  if (req.url === "/invoices") return res.end(JSON.stringify(await listInvoices(user.id)));
  res.writeHead(404); res.end();
});
