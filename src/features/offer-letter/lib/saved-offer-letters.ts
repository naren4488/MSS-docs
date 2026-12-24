import type { ExperienceLetterRecord, OfferLetterData, OfferLetterRecord } from "../types/offer-letter";
import { createDefaultOfferLetterData } from "./offer-letter-defaults";

/**
 * Offer letters kept in code (the app has no storage — real-time only).
 * Each one starts from the "Direct Full-time" company standard and changes only
 * the per-person part.
 */
function savedLetter(
  id: string,
  name: string,
  savedOn: string,
  person: Partial<OfferLetterData>,
): OfferLetterRecord {
  const base = createDefaultOfferLetterData("direct-full-time");
  const content: OfferLetterData = { ...base, ...person, templateId: "direct-full-time" };
  const stamp = new Date(`${savedOn}T10:00:00+05:30`).toISOString();
  return { id, name, content, createdAt: stamp, updatedAt: stamp };
}

/** ₹10,00,000 a year CTC → ₹83,333 a month. */
const JAGANNATHAREDDY_ANNUAL_CTC = 1000000;

export const SAVED_OFFER_LETTERS: OfferLetterRecord[] = [
  savedLetter("jagannathareddy-p", "Jagannathareddy P — Software Engineer", "2026-12-20", {
    employeeName: "Jagannathareddy P",
    employeeId: "MSS0047",
    referenceNo: "",
    employeeAddress: "",
    role: "Software Engineer",
    location: "Remote (Work from Home), with office visits as required",
    issuanceDate: "2023-11-25",
    dateOfJoining: "2023-12-05",
    monthlySalary: Math.round(JAGANNATHAREDDY_ANNUAL_CTC / 12),
    salaryNotes: [
      "Annual CTC: ₹10,00,000 (Rupees Ten Lakh only), paid as ₹83,333 per month.",
      "Salary will be paid monthly to your bank account as per the Company's payroll cycle.",
    ],
    roleOverview: "In this role, you will work with the Company's tech team and be responsible for:",
    responsibilityPoints: [
      "Designing, developing, and maintaining the Company's admin software (web application, backend services, and database) along with the tech team",
      "End-to-end planning of new features and modules — understanding requirements from management and users, breaking them into tasks, estimating timelines, and delivering them",
      "Writing clean, tested, and well-documented code, and reviewing code written by other team members",
      "Testing features thoroughly before release, fixing bugs, and supporting users of the software",
      "Managing releases and deployments, and keeping the software, servers, and data secure, backed up, and running smoothly",
      "Keeping project documentation, status reports, and technical notes up to date",
      "Coordinating with operations, accounts, sales, and site teams to understand their needs and improve the software for them",
      "Any other technology-related work assigned by the Company from time to time",
    ],
  }),
];

/** Experience letters kept in code, each tied to a saved offer letter above. */
export const SAVED_EXPERIENCE_LETTERS: ExperienceLetterRecord[] = [
  {
    offerLetterId: "jagannathareddy-p",
    issueDate: "2026-10-20",
    lastWorkingDay: "2026-10-20",
    referenceNo: "",
    workSummary: "During this period, Jagannathareddy P worked with our tech team on the Company's admin software and was responsible for:",
    workPoints: [
      "Designing, developing, and maintaining the admin software — web application, backend services, and database",
      "End-to-end planning of new features and modules, from understanding requirements to delivery",
      "Writing, testing, and reviewing code, and fixing bugs",
      "Managing releases and deployments, and keeping the software and data secure and backed up",
      "Maintaining project documentation and status reports",
      "Coordinating with the operations, accounts, sales, and site teams to improve the software for their daily work",
    ],
  },
];

export function getSavedExperienceLetter(offerLetterId: string) {
  return SAVED_EXPERIENCE_LETTERS.find((letter) => letter.offerLetterId === offerLetterId) ?? null;
}

/** Extra employee details printed on salary slips (blank prints as "—"). */
export interface PayslipProfile {
  offerLetterId: string;
  employeeCode: string;
  department: string;
  gender: string;
  pan: string;
  paymentMode: string;
  bankName: string;
  bankAccount: string;
}

export const SAVED_PAYSLIP_PROFILES: PayslipProfile[] = [
  {
    offerLetterId: "jagannathareddy-p",
    employeeCode: "MSS0047",
    department: "Technology",
    gender: "Male",
    pan: "BZHPJ0657D",
    paymentMode: "Bank Transfer",
    bankName: "",
    bankAccount: "",
  },
];

export function getPayslipProfile(offerLetterId: string): PayslipProfile | null {
  return SAVED_PAYSLIP_PROFILES.find((profile) => profile.offerLetterId === offerLetterId) ?? null;
}
