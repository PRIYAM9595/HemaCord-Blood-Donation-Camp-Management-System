import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/db.js";
import { env } from "../config/env.js";
import { fromPrismaBloodGroup, toPrismaBloodGroup } from "../utils/bloodGroup.js";
import { AppError, asyncHandler } from "../utils/errors.js";

function signToken(user, orgMember) {
  return jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      orgId: orgMember?.orgId || null,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn },
  );
}

function formatUserResponse(user) {
  const orgMember = user.organizationMembers?.[0] || null;
  return {
    id: user.id,
    name: user.fullName,
    email: user.email,
    role: user.role,
    ...(user.donorProfile
      ? {
          donorId: user.donorProfile.id,
          group: fromPrismaBloodGroup(user.donorProfile.bloodGroup),
          city: user.donorProfile.city,
          phone: user.donorProfile.phone,
        }
      : {}),
    ...(orgMember
      ? {
          orgId: orgMember.orgId,
          org: orgMember.organization?.orgName,
          city: orgMember.organization?.city,
        }
      : {}),
  };
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, role, bloodGroup, city, phone, dob, gender } = req.body;

  if (role === "donor" && (!bloodGroup || !city || !phone)) {
    throw new AppError(
      400,
      "VALIDATION_ERROR",
      "Donor registration requires bloodGroup, city, and phone.",
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError(409, "EMAIL_EXISTS", "An account with this email already exists.");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      role,
      ...(role === "donor"
        ? {
            donorProfile: {
              create: {
                bloodGroup: toPrismaBloodGroup(bloodGroup),
                city,
                phone,
                dob: dob ? new Date(dob) : null,
                gender: gender || null,
              },
            },
          }
        : {}),
    },
    include: {
      donorProfile: true,
      organizationMembers: { include: { organization: true } },
    },
  });

  const token = signToken(user, user.organizationMembers[0]);

  res.status(201).json({
    success: true,
    data: {
      token,
      user: formatUserResponse(user),
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;

  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      donorProfile: true,
      organizationMembers: { include: { organization: true } },
    },
  });

  if (!user || (role && user.role !== role)) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Incorrect email, password, or role.");
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Incorrect email, password, or role.");
  }

  const token = signToken(user, user.organizationMembers[0]);

  res.json({
    success: true,
    data: {
      token,
      user: formatUserResponse(user),
    },
  });
});
