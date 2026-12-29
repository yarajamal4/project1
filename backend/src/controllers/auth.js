import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { q, fail } from "../config/db.js";
const session = (u) => ({
  token: jwt.sign({ id: u.id, role: u.role }, process.env.JWT_SECRET, { expiresIn: "2h" }),
  user: { id: u.id, firstName: u.first_name, email: u.email, role: u.role },
});
export async function register(req, res) {
  const { firstName, lastName, email, password } = req.body || {};
  if (!firstName?.trim() || !lastName?.trim() || !/^\S+@\S+\.\S+$/.test(email || "") || (password || "").length < 8)
    fail(400, "Enter your name, a valid email and a password of 8+ characters.");
  try {
    await q("INSERT INTO users (first_name,last_name,email,password_hash) VALUES (?,?,?,?)",
      [firstName.trim(), lastName.trim(), email.toLowerCase(), await bcrypt.hash(password, 10)]);
  } catch (e) { if (e.code === "ER_DUP_ENTRY") fail(409, "This email is already registered."); throw e; }
  res.status(201).json({ message: "Account created. You can log in now." });
}
export async function login(req, res) {
  const { email, password } = req.body || {};
  const [u] = await q("SELECT * FROM users WHERE email=?", [String(email || "").toLowerCase()]);
  if (!u || !(await bcrypt.compare(String(password || ""), u.password_hash))) fail(401, "Wrong email or password.");
  res.json(session(u));
}
