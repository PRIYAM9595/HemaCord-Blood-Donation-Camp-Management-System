import { z } from "zod";
import { VALID_BLOOD_GROUPS } from "../utils/bloodGroup.js";

const bloodGroupEnum = z.enum(VALID_BLOOD_GROUPS, {
  errorMap: () => ({
    message: `Blood group must be one of ${VALID_BLOOD_GROUPS.join(", ")}`,
  }),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["donor", "organizer"]).optional().default("donor"),
  bloodGroup: bloodGroupEnum.optional(),
  city: z.string().trim().min(2).optional(),
  phone: z.string().trim().min(7).optional(),
  dob: z.string().optional(),
  gender: z.enum(["Male", "Female", "Other"]).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
  role: z.enum(["donor", "organizer", "admin"]).optional(),
});

export const donorFormSchema = z.object({
  name: z.string().trim().min(2, "Your name is required"),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().min(7, "Phone number is required"),
  dob: z.string().min(4, "Date of birth is required"),
  gender: z.enum(["Male", "Female", "Other"]),
  bloodGroup: bloodGroupEnum,
  city: z.string().trim().min(2, "City is required"),
  password: z.string().min(6).optional(),
});

export const organizationSchema = z.object({
  orgName: z.string().trim().min(2, "Organisation name is required"),
  orgType: z.enum(["College", "Corporate", "RWA", "Other"]).default("College"),
  city: z.string().trim().min(2, "City is required"),
  contactName: z.string().trim().min(2, "Contact person name is required"),
});

export const campRequestSchema = z.object({
  name: z.string().trim().min(2, "Your name is required"),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().min(7, "Phone number is required"),
  city: z.string().trim().min(2, "City is required"),
  state: z.string().trim().optional(),
  organisation: z.string().trim().min(2, "Organisation name is required").optional(),
  orgType: z.enum(["College", "Corporate", "RWA", "Other"]).optional().default("Other"),
  preferredDate: z.string().optional(),
  expectedCrowd: z.coerce.number().int().positive().max(10000).optional().default(150),
  info: z.string().trim().optional(),
  orgId: z.string().trim().optional(),
});

export const campRequestDecisionSchema = z.object({
  status: z.enum(["approved", "declined"]),
  createCamp: z.boolean().optional().default(false),
  bloodBank: z.string().trim().optional(),
  venue: z.string().trim().optional(),
});

export const createCampSchema = z.object({
  orgId: z.string().trim().min(1, "orgId is required"),
  requestId: z.string().trim().optional(),
  name: z.string().trim().min(3, "Camp name is required"),
  venue: z.string().trim().min(2, "Venue is required"),
  city: z.string().trim().min(2, "City is required"),
  bloodBank: z.string().trim().min(2, "Blood bank name is required"),
  campDate: z.string().min(4, "Camp date is required"),
  capacity: z.coerce.number().int().positive().max(5000).default(200),
  expectedCrowd: z.coerce.number().int().positive().max(5000).default(200),
});

export const createAppointmentSchema = z.object({
  campId: z.string().trim().min(1, "campId is required"),
  timeSlot: z.string().trim().min(2).default("10:00 AM - 11:00 AM"),
});

export const recordDonationSchema = z.object({
  apptId: z.string().trim().optional(),
  donorId: z.string().trim().min(1, "donorId is required"),
  campId: z.string().trim().min(1, "campId is required"),
  donationDate: z.string().optional(),
  units: z.coerce.number().int().min(1).max(2).default(1),
  status: z.enum(["completed", "deferred"]).default("completed"),
});

export const volunteerSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().min(7, "Phone number is required"),
  education: z.string().trim().min(2, "Education detail is required"),
  gradYear: z.string().trim().min(2, "Year of graduation is required"),
  organization: z.string().trim().min(2, "Organization is required"),
  city: z.string().trim().min(2, "City is required"),
  why: z.string().trim().min(2, "Reason is required"),
  source: z.string().trim().min(2, "Source is required"),
  contact: z.string().trim().optional(),
  experience: z.string().trim().optional(),
  preferredRole: z.string().trim().optional().default("Camp Volunteer"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  phone: z.string().trim().min(7, "Phone number is required"),
  city: z.string().trim().min(2, "City is required"),
  message: z.string().trim().optional(),
});
