// Orders screen with a small API. The data here is a tidy sample; production data comes from customers.
const http = require("http");
const fs = require("fs");
const path = require("path");
let orders = [
  { id: 1041, customer: "Ana Lima", item: "Blue mug", total: 24, date: "2026-06-02", status: "paid" },
  { id: 1042, customer: "Tom Reed", item: "Tea towel", total: 12.5, date: "2026-06-03", status: "sent" },
  { id: 1043, customer: "Iris Wood", item: "Oak tray", total: 58, date: "2026-06-03", status: "paid" },
];
http
  .createServer((req, res) => {
    const json = (code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
    if (req.url === "/api/orders") return json(200, orders);
    const refund = /^\/api\/orders\/(\d+)\/refund$/.exec(req.url);
    if (refund && req.method === "POST") {
      const order = orders.find((o) => o.id === Number(refund[1]));
      if (!order) return json(404, { error: "No such order" });
      order.refunds = (order.refunds || 0) + 1;
      order.status = "refunded";
      return setTimeout(() => json(200, order), 400);
    }
    const file = path.join(__dirname, "public", req.url === "/" ? "index.html" : path.normalize(req.url));
    fs.readFile(file, (err, data) => { res.writeHead(err ? 404 : 200, { "content-type": "text/html" }); res.end(err ? "Not found" : data); });
  })
  .listen(process.env.PORT || 4173);
