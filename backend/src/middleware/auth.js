import jwt from "jsonwebtoken";
export function auth(req, res, next) {
  try {
    req.user = jwt.verify((req.headers.authorization || "").replace("Bearer ", ""), process.env.JWT_SECRET);
    next();
  } catch { res.status(401).json({ message: "Please log in again." }); }
}
export const admin = (req, res, next) =>
  req.user.role === "admin" ? next() : res.status(403).json({ message: "Admins only." });
