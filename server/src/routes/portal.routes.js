import { Router } from "express";
import {
  createCampRequest,
  createOrganization,
  decideCampRequest,
  getAdminOverview,
  listCampRequests,
  listOrganizations,
  recordDonation,
  submitContactMessage,
  submitVolunteerApplication,
} from "../controllers/portal.controller.js";
import { authenticate, authorize, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  campRequestDecisionSchema,
  campRequestSchema,
  contactSchema,
  organizationSchema,
  recordDonationSchema,
  volunteerSchema,
} from "../validators/schemas.js";

const router = Router();

router.get("/organizations", authenticate, authorize("admin"), listOrganizations);
router.post(
  "/organizations",
  authenticate,
  authorize("admin", "organizer"),
  validate(organizationSchema),
  createOrganization,
);

router.post("/camp-requests", validate(campRequestSchema), createCampRequest);
router.get("/camp-requests", authenticate, authorize("admin"), listCampRequests);
router.patch(
  "/camp-requests/:id",
  authenticate,
  authorize("admin"),
  validate(campRequestDecisionSchema),
  decideCampRequest,
);

router.post(
  "/donations",
  authenticate,
  authorize("admin", "organizer"),
  validate(recordDonationSchema),
  recordDonation,
);

router.post("/volunteers", optionalAuth, validate(volunteerSchema), submitVolunteerApplication);
router.post("/contact", validate(contactSchema), submitContactMessage);

router.get("/admin/overview", authenticate, authorize("admin"), getAdminOverview);

export default router;
