// The gateway checks the session and sets x-user-id. See docs/gateway.md.
export const userFrom = (req) => (req.headers["x-user-id"] ? { id: Number(req.headers["x-user-id"]) } : null);
