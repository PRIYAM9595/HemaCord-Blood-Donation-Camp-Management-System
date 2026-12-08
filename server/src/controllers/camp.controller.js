import { prisma } from "../config/db.js";
import { AppError, asyncHandler } from "../utils/errors.js";

const VALID_CAMP_STATUSES = ["Upcoming", "Completed", "Cancelled"];

export const listCamps = asyncHandler(async (req, res) => {
  const { status, city, orgId, q } = req.query;

  if (status && !VALID_CAMP_STATUSES.includes(status)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      `Invalid camp status. Must be one of: ${VALID_CAMP_STATUSES.join(", ")}.`,
    );
  }

  const where = {
    ...(status ? { status } : {}),
    ...(city && city !== "All" ? { city } : {}),
    ...(orgId ? { orgId } : {}),
  };

  const camps = await prisma.camp.findMany({
    where,
    include: {
      organization: true,
      _count: {
        select: {
          appointments: { where: { bookingStatus: "booked" } },
        },
      },
    },
    orderBy: { campDate: "asc" },
  });

  const search = (q || "").toString().trim().toLowerCase();
  const formatted = camps
    .map((c) => ({
      id: c.id,
      orgId: c.orgId,
      org: c.organization.orgName,
      name: c.name,
      venue: c.venue,
      city: c.city,
      date: c.campDate.toISOString().slice(0, 10),
      bank: c.bloodBank,
      capacity: c.capacity,
      registered: c._count.appointments,
      expected: c.expectedCrowd,
      crowd: c.actualCrowd,
      units: c.unitsCollected,
      deferred: c.deferredCount,
      first: c.firstTimeDonors,
      status: c.status,
    }))
    .filter((c) => !search || `${c.name} ${c.org} ${c.city}`.toLowerCase().includes(search));

  res.json({ success: true, data: formatted });
});

export const createCamp = asyncHandler(async (req, res) => {
  const { orgId, requestId, name, venue, city, bloodBank, campDate, capacity, expectedCrowd } =
    req.body;

  const camp = await prisma.camp.create({
    data: {
      orgId,
      requestId: requestId || null,
      name,
      venue,
      city,
      bloodBank,
      campDate: new Date(campDate),
      capacity,
      expectedCrowd,
      status: "Upcoming",
    },
    include: { organization: true },
  });

  res.status(201).json({
    success: true,
    data: {
      id: camp.id,
      orgId: camp.orgId,
      org: camp.organization.orgName,
      name: camp.name,
      venue: camp.venue,
      city: camp.city,
      date: camp.campDate.toISOString().slice(0, 10),
      bank: camp.bloodBank,
      capacity: camp.capacity,
      expected: camp.expectedCrowd,
      status: camp.status,
    },
  });
});
