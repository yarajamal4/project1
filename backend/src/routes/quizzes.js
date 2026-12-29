import { Router } from "express";
import * as c from "../controllers/quizzes.js";
import { auth, admin } from "../middleware/auth.js";
const r = Router();
r.use(auth);
r.get("/", c.list).get("/:id", c.one).post("/:id/submit", c.submit);
r.post("/", admin, c.save).put("/:id", admin, c.save).delete("/:id", admin, c.remove);
export default r;
