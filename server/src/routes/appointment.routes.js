import { Router } from "express";
import {
  cancelMyAppointment,
  createAppointment,
  getMyAppointments,
} from "../controllers/appointment.controller.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createAppointmentSchema } from "../validators/schemas.js";

const router = Router();

router.use(authenticate, authorize("donor"));
router.post("/", validate(createAppointmentSchema), createAppointment);
router.get("/me", getMyAppointments);
router.patch("/:id/cancel", cancelMyAppointment);

export default router;
