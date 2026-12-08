const TO_PRISMA = {
  "A+": "A_POS",
  "A-": "A_NEG",
  "B+": "B_POS",
  "B-": "B_NEG",
  "AB+": "AB_POS",
  "AB-": "AB_NEG",
  "O+": "O_POS",
  "O-": "O_NEG",
};

const FROM_PRISMA = Object.fromEntries(
  Object.entries(TO_PRISMA).map(([label, enumVal]) => [enumVal, label]),
);

export const VALID_BLOOD_GROUPS = Object.keys(TO_PRISMA);

export function toPrismaBloodGroup(label) {
  return TO_PRISMA[label] || null;
}

export function fromPrismaBloodGroup(enumVal) {
  return FROM_PRISMA[enumVal] || enumVal;
}
