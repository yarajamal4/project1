import { Router } from "express";
import * as c from "../controllers/subjects.js";
import { auth, admin } from "../middleware/auth.js";
const r = Router();
r.use(auth);
r.get("/", c.list).get("/:id", c.one).post("/", admin, c.create).put("/:id", admin, c.update).delete("/:id", admin, c.remove);
export default r;
