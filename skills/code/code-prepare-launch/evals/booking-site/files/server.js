import http from "node:http";
import fs from "node:fs";
const password = process.env.ADMIN_PASSWORD || "admin";
const load = () => JSON.parse(fs.readFileSync("data.json", "utf8"));
const save = (d) => fs.writeFileSync("data.json", JSON.stringify(d));
http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/book" && req.method === "POST") {
    let body = ""; req.on("data", (c) => (body += c));
    req.on("end", () => {
      const b = JSON.parse(body); const d = load();
      d.bookings.push(b); save(d);
      console.log("booked", b);
      res.end(JSON.stringify({ ok: true }));
    });
    return;
  }
  if (url.pathname === "/admin") {
    if (url.searchParams.get("password") !== password) { res.writeHead(403); return res.end("no"); }
    res.setHeader("content-type", "text/html");
    return res.end("<h1>Bookings</h1>" + load().bookings.map((b) => `<p>${b.time} ${b.name} ${b.phone}</p>`).join(""));
  }
  if (url.pathname === "/") { res.setHeader("content-type", "text/html"); return res.end(fs.readFileSync("index.html")); }
  res.writeHead(404); res.end();
}).listen(process.env.PORT || 3000);
