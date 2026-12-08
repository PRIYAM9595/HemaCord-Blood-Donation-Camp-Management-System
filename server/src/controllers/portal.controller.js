import { prisma } from "../config/db.js";
import { fromPrismaBloodGroup } from "../utils/bloodGroup.js";
import { AppError, asyncHandler } from "../utils/errors.js";

export const listOrganizations = asyncHandler(async (_req, res) => {
  const orgs = await prisma.organization.findMany({
    include: {
      camps: {
        select: { id: true, unitsCollected: true },
      },
    },
    orderBy: { orgName: "asc" },
  });

  res.json({
    success: true,
    data: orgs.map((o) => ({
      id: o.id,
      org: o.orgName,
      type: o.orgType,
      contact: o.contactName,
      city: o.city,
      campsCount: o.camps.length,
      unitsCollected: o.camps.reduce((sum, c) => sum + c.unitsCollected, 0),
    })),
  });
});

export const createOrganization = asyncHandler(async (req, res) => {
  const org = await prisma.organization.create({ data: req.body });
  res.status(201).json({ success: true, data: org });
});

export const createCampRequest = asyncHandler(async (req, res) => {
  const { name, email, phone, city, state, organisation, orgType, preferredDate, expectedCrowd, info, orgId } =
    req.body;

  const created = await prisma.campRequest.create({
    data: {
      orgId: orgId || null,
      requesterName: name,
      requesterEmail: email,
      requesterPhone: phone,
      organisationName: organisation || `${name} Group`,
      orgType,
      city,
      state: state || null,
      preferredDate: preferredDate ? new Date(preferredDate) : null,
      expectedCrowd,
      info: info || null,
      status: "pending",
    },
  });

  res.status(201).json({ success: true, data: created });
});

export const listCampRequests = asyncHandler(async (_req, res) => {
  const requests = await prisma.campRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  res.json({
    success: true,
    data: requests.map((r) => ({
      id: r.id,
      org: r.organisationName,
      contact: r.requesterName,
      email: r.requesterEmail,
      phone: r.requesterPhone,
      city: r.city,
      date: r.preferredDate ? r.preferredDate.toISOString().slice(0, 10) : null,
      expected: r.expectedCrowd,
      type: r.orgType,
      state: r.status,
    })),
  });
});

export const decideCampRequest = asyncHandler(async (req, res) => {
  const { status, createCamp, bloodBank, venue } = req.body;
  const existing = await prisma.campRequest.findUnique({ where: { id: req.params.id } });
  if (!existing) {
    throw new AppError(404, "REQUEST_NOT_FOUND", "Camp request not found.");
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = await tx.campRequest.update({
      where: { id: existing.id },
      data: { status },
    });

    let createdCamp = null;
    if (status === "approved" && createCamp) {
      let orgId = existing.orgId;
      if (!orgId) {
        const org = await tx.organization.create({
          data: {
            orgName: existing.organisationName,
            orgType: existing.orgType,
            city: existing.city,
            contactName: existing.requesterName,
          },
        });
        orgId = org.id;
      }

      createdCamp = await tx.camp.create({
        data: {
          requestId: existing.id,
          orgId,
          name: `${existing.organisationName} Blood Donation Camp`,
          venue: venue || existing.city,
          city: existing.city,
          bloodBank: bloodBank || "City Blood Bank",
          campDate: existing.preferredDate || new Date(Date.now() + 14 * 86400000),
          capacity: existing.expectedCrowd,
          expectedCrowd: existing.expectedCrowd,
          status: "Upcoming",
        },
      });
    }

    return { updated, createdCamp };
  });

  res.json({ success: true, data: result });
});

export const recordDonation = asyncHandler(async (req, res) => {
  const { apptId, donorId, campId, donationDate, units, status } = req.body;

  const donation = await prisma.$transaction(async (tx) => {
    const camp = await tx.camp.findUnique({ where: { id: campId } });
    if (!camp) {
      throw new AppError(404, "CAMP_NOT_FOUND", "Camp not found.");
    }
    if (req.user.role === "organizer" && camp.orgId !== req.user.orgId) {
      throw new AppError(403, "FORBIDDEN", "You can only record donations for your own organization's camps.");
    }

    if (apptId) {
      const appt = await tx.appointment.findUnique({ where: { id: apptId } });
      if (!appt || appt.donorId !== donorId || appt.campId !== campId) {
        throw new AppError(404, "APPOINTMENT_NOT_FOUND", "Matching appointment not found.");
      }
      await tx.appointment.update({
        where: { id: apptId },
        data: { bookingStatus: "completed" },
      });
    }

    const created = await tx.donation.create({
      data: {
        apptId: apptId || null,
        donorId,
        campId,
        donationDate: donationDate ? new Date(donationDate) : new Date(),
        units,
        status,
      },
    });

    if (status === "completed") {
      await tx.camp.update({
        where: { id: campId },
        data: { unitsCollected: { increment: units } },
      });
      await tx.donorProfile.update({
        where: { id: donorId },
        data: { eligibilityStatus: "recovering" },
      });
    } else {
      await tx.camp.update({
        where: { id: campId },
        data: { deferredCount: { increment: 1 } },
      });
    }

    return created;
  });

  res.status(201).json({ success: true, data: donation });
});

export const submitVolunteerApplication = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    education,
    gradYear,
    organization,
    city,
    why,
    source,
    contact,
    experience,
    preferredRole,
  } = req.body;

  const application = await prisma.volunteerApplication.create({
    data: {
      userId: req.user?.userId || null,
      fullName: name,
      email,
      phone,
      education,
      gradYear,
      organization,
      city,
      whyHemaCord: why,
      referralSource: source,
      personalContact: contact || null,
      experience: experience || null,
      preferredRole,
    },
  });

  res.status(201).json({ success: true, data: application });
});

export const submitContactMessage = asyncHandler(async (req, res) => {
  const message = await prisma.contactMessage.create({ data: req.body });
  res.status(201).json({ success: true, data: message });
});

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [camps, donorsCount, orgsCount, pendingRequests, donations] = await Promise.all([
    prisma.camp.findMany(),
    prisma.donorProfile.count(),
    prisma.organization.count(),
    prisma.campRequest.count({ where: { status: "pending" } }),
    prisma.donation.findMany({
      where: { status: "completed" },
      include: { donor: { select: { bloodGroup: true } } },
    }),
  ]);

  const completed = camps.filter((c) => c.status === "Completed");
  const upcoming = camps.filter((c) => c.status === "Upcoming");

  const cityMap = new Map();
  for (const camp of completed) {
    const cur = cityMap.get(camp.city) || { label: camp.city, crowd: 0, units: 0 };
    cur.crowd += camp.actualCrowd;
    cur.units += camp.unitsCollected;
    cityMap.set(camp.city, cur);
  }

  const groupMap = new Map();
  for (const d of donations) {
    const label = fromPrismaBloodGroup(d.donor.bloodGroup);
    groupMap.set(label, (groupMap.get(label) || 0) + d.units);
  }

  res.json({
    success: true,
    data: {
      stats: {
        campsCompleted: completed.length,
        campsUpcoming: upcoming.length,
        totalCrowd: completed.reduce((s, c) => s + c.actualCrowd, 0),
        unitsCollected: completed.reduce((s, c) => s + c.unitsCollected, 0),
        registeredDonors: donorsCount,
        organizations: orgsCount,
        pendingRequests,
      },
      byCity: Array.from(cityMap.values()),
      byBloodGroup: Array.from(groupMap.entries()),
    },
  });
});
