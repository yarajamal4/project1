import { Router } from "express";
import * as c from "../controllers/results.js";
import { auth, admin } from "../middleware/auth.js";
const r = Router();
r.use(auth);
r.get("/progress", c.progress).get("/:id", c.one);
export default r;
