import { Router } from "express";
import {
  createDonor,
  getMyDonorProfile,
  listDonors,
} from "../controllers/donor.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { donorFormSchema } from "../validators/schemas.js";

const router = Router();

router.post("/", validate(donorFormSchema), createDonor);
router.get("/me", authenticate, authorize("donor"), getMyDonorProfile);
router.get("/", authenticate, authorize("admin"), listDonors);

export default router;
