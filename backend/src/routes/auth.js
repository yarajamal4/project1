import { Router } from "express";
import * as c from "../controllers/auth.js";
import { auth, admin } from "../middleware/auth.js";
const r = Router();
r.post("/register", c.register).post("/login", c.login);
export default r;
