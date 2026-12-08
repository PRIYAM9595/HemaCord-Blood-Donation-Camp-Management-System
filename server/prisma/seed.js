import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/db.js";

async function main() {
  const [donorHash, orgHash, adminHash] = await Promise.all([
    bcrypt.hash("donor123", 10),
    bcrypt.hash("camp123", 10),
    bcrypt.hash("admin123", 10),
  ]);

  const org1 = await prisma.organization.upsert({
    where: { id: "o1" },
    update: {},
    create: {
      id: "o1",
      orgName: "State University",
      orgType: "College",
      city: "Delhi NCR",
      contactName: "Hitanshu Verma",
    },
  });

  await prisma.organization.upsert({
    where: { id: "o2" },
    update: {},
    create: {
      id: "o2",
      orgName: "Infra Realty Group",
      orgType: "Corporate",
      city: "Lucknow",
      contactName: "Meera Kapoor",
    },
  });

  const donorUser = await prisma.user.upsert({
    where: { email: "donor@hemacord.org" },
    update: {},
    create: {
      fullName: "Riya Sharma",
      email: "donor@hemacord.org",
      passwordHash: donorHash,
      role: "donor",
      donorProfile: {
        create: {
          bloodGroup: "B_POS",
          city: "Lucknow",
          phone: "+91 98765 43210",
          gender: "Female",
        },
      },
    },
    include: { donorProfile: true },
  });

  await prisma.user.upsert({
    where: { email: "organizer@hemacord.org" },
    update: {},
    create: {
      fullName: "Hitanshu Verma",
      email: "organizer@hemacord.org",
      passwordHash: orgHash,
      role: "organizer",
      organizationMembers: {
        create: {
          orgId: org1.id,
          role: "organizer",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: "admin@hemacord.org" },
    update: {},
    create: {
      fullName: "HemaCord Admin",
      email: "admin@hemacord.org",
      passwordHash: adminHash,
      role: "admin",
    },
  });

  const completedCamp = await prisma.camp.upsert({
    where: { id: "c7" },
    update: {},
    create: {
      id: "c7",
      orgId: "o2",
      name: "Republic Day Seva Camp",
      venue: "Infra Realty Campus",
      city: "Lucknow",
      bloodBank: "District Blood Bank",
      campDate: new Date("2026-01-26"),
      capacity: 250,
      expectedCrowd: 210,
      actualCrowd: 190,
      unitsCollected: 110,
      deferredCount: 29,
      firstTimeDonors: 47,
      status: "Completed",
    },
  });

  await prisma.camp.upsert({
    where: { id: "c11" },
    update: {},
    create: {
      id: "c11",
      orgId: "o2",
      name: "Winter Seva Camp",
      venue: "Gomti Nagar Community Hall",
      city: "Lucknow",
      bloodBank: "District Blood Bank",
      campDate: new Date("2026-12-20"),
      capacity: 200,
      expectedCrowd: 200,
      status: "Upcoming",
    },
  });

  await prisma.camp.upsert({
    where: { id: "c5" },
    update: {},
    create: {
      id: "c5",
      orgId: "o1",
      name: "Annual Fest Camp",
      venue: "State University Main Ground",
      city: "Delhi NCR",
      bloodBank: "City Blood Bank",
      campDate: new Date("2026-12-28"),
      capacity: 300,
      expectedCrowd: 300,
      status: "Upcoming",
    },
  });

  const existingDonation = await prisma.donation.findFirst({
    where: { donorId: donorUser.donorProfile.id, campId: completedCamp.id },
  });

  if (!existingDonation) {
    await prisma.donation.create({
      data: {
        donorId: donorUser.donorProfile.id,
        campId: completedCamp.id,
        donationDate: new Date("2026-01-26"),
        units: 1,
        status: "completed",
      },
    });
  }

  console.log("[HemaCord Seed] Demo users, organizations, camps, and donations seeded.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
