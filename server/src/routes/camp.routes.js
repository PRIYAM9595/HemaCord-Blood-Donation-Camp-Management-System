import { Router } from "express";
import { createCamp, listCamps } from "../controllers/camp.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createCampSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", listCamps);
router.post("/", authenticate, authorize("admin"), validate(createCampSchema), createCamp);

export default router;
