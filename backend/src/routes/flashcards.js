import { Router } from "express";
import * as c from "../controllers/flashcards.js";
import { auth, admin } from "../middleware/auth.js";
const r = Router();
r.use(auth);
r.get("/", c.list).post("/", admin, c.create).put("/:id", admin, c.update).delete("/:id", admin, c.remove);
export default r;
