export type OfferLetterTemplate = "fresh" | "full-time-conversion" | "direct-full-time";

export interface OfferLetterCompany {
  name: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  cin: string;
  gst: string;
  founderName: string;
  founderTitle: string;
}

export interface OfferLetterTerm {
  id: string;
  title: string;
  content: string;
}

export interface OfferLetterData {
  /** Which baseline template this letter was created from. */
  templateId?: OfferLetterTemplate;
  company: OfferLetterCompany;
  employeeName: string;
  /** Optional company employee ID, shown in the appointment summary. */
  employeeId: string;
  /** Optional letter reference number, shown under the title. */
  referenceNo: string;
  employeeAddress: string;
  role: string;
  /** Date this offer letter is issued. */
  issuanceDate: string;
  dateOfJoining: string;
  /** e.g. Full-time confirmed employment */
  employmentType: string;
  location: string;
  monthlySalary: number;
  /** Extra compensation notes (TDS, pay cycle, in-hand vs CTC, etc.). */
  salaryNotes: string[];
  /** e.g. 6 days a week, 9:00 AM – 5:00 PM */
  workingHours: string;
  reportingTo: string;
  offerValidityDays: number;
  responsibilities?: string;
  roleOverview: string;
  responsibilityPoints: string[];
  /** Owner's own leave list (used when standardLeave is off). */
  leavePolicy: string[];
  /** ON: print the labour-law standard leave text instead of leavePolicy. */
  standardLeave: boolean;
  otherBenefits: string[];
  terms: OfferLetterTerm[];
  showAcceptance: boolean;
  showSeal: boolean;
  showSignature: boolean;
  sealUrl: string;
  signatureUrl: string;
  signatoryName: string;
  showPageNumbers: boolean;
}

export interface OfferLetterRecord {
  id: string;
  name: string;
  content: OfferLetterData;
  createdAt: string;
  updatedAt: string;
}

/** Experience letter for an employee, built on top of their saved offer letter. */
export interface ExperienceLetterRecord {
  /** Saved offer letter this experience letter belongs to (name, role, joining date, company). */
  offerLetterId: string;
  issueDate: string;
  /** Empty when the employee is still working with the Company. */
  lastWorkingDay: string;
  referenceNo: string;
  workSummary: string;
  workPoints: string[];
}
