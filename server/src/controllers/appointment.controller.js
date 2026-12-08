import { prisma } from "../config/db.js";
import { bookAppointment, cancelAppointment } from "../services/appointment.service.js";
import { AppError, asyncHandler } from "../utils/errors.js";

export const createAppointment = asyncHandler(async (req, res) => {
  const { campId, timeSlot } = req.body;
  const appointment = await bookAppointment({
    userId: req.user.userId,
    campId,
    timeSlot,
  });

  res.status(201).json({
    success: true,
    data: {
      id: appointment.id,
      campId: appointment.campId,
      campName: appointment.camp.name,
      org: appointment.camp.organization.orgName,
      city: appointment.camp.city,
      date: appointment.camp.campDate.toISOString().slice(0, 10),
      timeSlot: appointment.timeSlot,
      bookingStatus: appointment.bookingStatus,
    },
  });
});

export const getMyAppointments = asyncHandler(async (req, res) => {
  const donor = await prisma.donorProfile.findUnique({
    where: { userId: req.user.userId },
  });
  if (!donor) {
    throw new AppError(404, "DONOR_NOT_FOUND", "Donor profile not found.");
  }

  const appointments = await prisma.appointment.findMany({
    where: { donorId: donor.id },
    include: {
      camp: { include: { organization: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  res.json({
    success: true,
    data: appointments.map((a) => ({
      id: a.id,
      campId: a.campId,
      campName: a.camp.name,
      org: a.camp.organization.orgName,
      city: a.camp.city,
      date: a.camp.campDate.toISOString().slice(0, 10),
      timeSlot: a.timeSlot,
      bookingStatus: a.bookingStatus,
    })),
  });
});

export const cancelMyAppointment = asyncHandler(async (req, res) => {
  const updated = await cancelAppointment({
    userId: req.user.userId,
    appointmentId: req.params.id,
  });

  res.json({
    success: true,
    data: {
      id: updated.id,
      bookingStatus: updated.bookingStatus,
    },
  });
});
