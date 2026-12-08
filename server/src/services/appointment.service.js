import { prisma } from "../config/db.js";
import { AppError } from "../utils/errors.js";
import { computeEligibility } from "./eligibility.service.js";

/**
 * Books a camp appointment inside a database transaction:
 * 1. Ensures camp exists and is Upcoming
 * 2. Enforces 90-day donor eligibility interval
 * 3. Prevents duplicate active booking for the same donor + camp
 * 4. Enforces camp capacity
 */
export async function bookAppointment({ userId, campId, timeSlot }) {
  return prisma.$transaction(async (tx) => {
    const donor = await tx.donorProfile.findUnique({
      where: { userId },
      include: { donations: true },
    });

    if (!donor) {
      throw new AppError(404, "DONOR_NOT_FOUND", "Donor profile not found for this user.");
    }

    const camp = await tx.camp.findUnique({ where: { id: campId } });
    if (!camp) {
      throw new AppError(404, "CAMP_NOT_FOUND", "Blood donation camp not found.");
    }
    if (camp.status !== "Upcoming") {
      throw new AppError(400, "CAMP_CLOSED", "Appointments can only be booked for upcoming camps.");
    }

    const eligibility = computeEligibility(donor.donations);
    if (!eligibility.eligible) {
      throw new AppError(
        409,
        "NOT_ELIGIBLE",
        `You are in your 90-day recovery period. Next eligible date: ${eligibility.nextEligibleDate}.`,
      );
    }

    const existing = await tx.appointment.findFirst({
      where: {
        donorId: donor.id,
        campId,
        bookingStatus: { not: "cancelled" },
      },
    });
    if (existing) {
      throw new AppError(409, "DUPLICATE_BOOKING", "You already have an active booking for this camp.");
    }

    const activeCount = await tx.appointment.count({
      where: {
        campId,
        bookingStatus: "booked",
      },
    });
    if (activeCount >= camp.capacity) {
      throw new AppError(409, "CAMP_FULL", "This camp has reached its maximum booking capacity.");
    }

    return tx.appointment.create({
      data: {
        donorId: donor.id,
        campId,
        timeSlot,
        bookingStatus: "booked",
      },
      include: {
        camp: {
          include: { organization: true },
        },
      },
    });
  });
}

export async function cancelAppointment({ userId, appointmentId }) {
  const donor = await prisma.donorProfile.findUnique({ where: { userId } });
  if (!donor) {
    throw new AppError(404, "DONOR_NOT_FOUND", "Donor profile not found.");
  }

  const appt = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  if (!appt || appt.donorId !== donor.id) {
    throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Appointment not found.");
  }
  if (appt.bookingStatus === "completed") {
    throw new AppError(400, "ALREADY_COMPLETED", "Completed appointments cannot be cancelled.");
  }
  if (appt.bookingStatus === "cancelled") {
    return appt;
  }

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: { bookingStatus: "cancelled" },
  });
}
