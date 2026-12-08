import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "../config/db.js";
import { computeEligibility } from "../services/eligibility.service.js";
import { fromPrismaBloodGroup, toPrismaBloodGroup } from "../utils/bloodGroup.js";
import { AppError, asyncHandler } from "../utils/errors.js";

export const createDonor = asyncHandler(async (req, res) => {
  const { name, email, phone, dob, gender, bloodGroup, city, password } = req.body;
  const prismaGroup = toPrismaBloodGroup(bloodGroup);

  const existingUser = await prisma.user.findUnique({
    where: { email },
    include: { donorProfile: true },
  });

  if (existingUser?.donorProfile) {
    throw new AppError(409, "DONOR_EXISTS", "A donor profile with this email already exists.");
  }

  const tempPassword = password || crypto.randomBytes(16).toString("hex");
  const passwordHash = await bcrypt.hash(tempPassword, 10);

  const donor = await prisma.$transaction(async (tx) => {
    const user = existingUser
      ? existingUser
      : await tx.user.create({
          data: {
            fullName: name,
            email,
            passwordHash,
            role: "donor",
          },
        });

    return tx.donorProfile.create({
      data: {
        userId: user.id,
        bloodGroup: prismaGroup,
        city,
        phone,
        dob: new Date(dob),
        gender,
      },
      include: { user: true },
    });
  });

  res.status(201).json({
    success: true,
    data: {
      id: donor.id,
      userId: donor.userId,
      name: donor.user.fullName,
      email: donor.user.email,
      group: fromPrismaBloodGroup(donor.bloodGroup),
      city: donor.city,
      phone: donor.phone,
      eligibilityStatus: donor.eligibilityStatus,
    },
  });
});

export const getMyDonorProfile = asyncHandler(async (req, res) => {
  const donor = await prisma.donorProfile.findUnique({
    where: { userId: req.user.userId },
    include: {
      user: true,
      donations: {
        include: { camp: true },
        orderBy: { donationDate: "asc" },
      },
    },
  });

  if (!donor) {
    throw new AppError(404, "DONOR_NOT_FOUND", "Donor profile not found.");
  }

  const eligibility = computeEligibility(donor.donations);
  const totalUnits = donor.donations
    .filter((d) => d.status === "completed")
    .reduce((sum, d) => sum + d.units, 0);

  res.json({
    success: true,
    data: {
      id: donor.id,
      name: donor.user.fullName,
      email: donor.user.email,
      phone: donor.phone,
      city: donor.city,
      group: fromPrismaBloodGroup(donor.bloodGroup),
      eligibility,
      totalUnits,
      history: donor.donations.map((d) => ({
        id: d.id,
        date: d.donationDate.toISOString().slice(0, 10),
        camp: d.camp.name,
        city: d.camp.city,
        bank: d.camp.bloodBank,
        units: d.units,
        status: d.status,
      })),
    },
  });
});

export const listDonors = asyncHandler(async (req, res) => {
  const q = (req.query.q || "").toString().trim().toLowerCase();

  const donors = await prisma.donorProfile.findMany({
    include: {
      user: true,
      donations: {
        where: { status: "completed" },
        orderBy: { donationDate: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = donors
    .map((d) => ({
      id: d.id,
      name: d.user.fullName,
      email: d.user.email,
      group: fromPrismaBloodGroup(d.bloodGroup),
      city: d.city,
      phone: d.phone,
      donations: d.donations.length,
      last: d.donations[0]?.donationDate.toISOString().slice(0, 10) || null,
    }))
    .filter(
      (d) =>
        !q ||
        `${d.name} ${d.city} ${d.group}`.toLowerCase().includes(q),
    );

  res.json({ success: true, data: formatted });
});
