import { MSS_LOGO_URL } from "@/features/company-profile/lib/company-profile-defaults";
import type { OfferLetterData, OfferLetterTerm, OfferLetterTemplate } from "../types/offer-letter";

export const OFFER_LETTER_TEMPLATES: { id: OfferLetterTemplate; label: string; description: string }[] = [
  {
    id: "direct-full-time",
    label: "Direct Full-time",
    description: "Hired directly as full-time. No probation clause; includes a salary review schedule.",
  },
  {
    id: "fresh",
    label: "Fresh Employment",
    description: "New hire with a probation period. Probation terms and post-probation salary revision are included.",
  },
  {
    id: "full-time-conversion",
    label: "Full-time Conversion",
    description: "Confirming full-time after probation. No probation clause; includes a salary review schedule.",
  },
];

function createTerm(title: string, content: string): OfferLetterTerm {
  return {
    id: crypto.randomUUID(),
    title,
    content,
  };
}

function parseLegacyResponsibilities(responsibilities?: string) {
  if (!responsibilities?.trim()) {
    return null;
  }

  const lines = responsibilities.split("\n").map((line) => line.trimEnd());
  const bullets = lines.filter((line) => line.startsWith("- ")).map((line) => line.replace(/^- /, ""));
  const paragraphs = lines.filter((line) => line.trim() && !line.match(/^\s*- /));

  return {
    roleOverview: paragraphs[0] ?? "In this role, you will be responsible for:",
    responsibilityPoints: bullets,
  };
}

export function buildLegacyResponsibilities(data: Pick<
  OfferLetterData,
  "roleOverview" | "responsibilityPoints"
>) {
  return [
    data.roleOverview,
    "",
    ...data.responsibilityPoints.map((item) => `- ${item}`),
  ]
    .filter((line, index, arr) => !(line === "" && arr[index - 1] === ""))
    .join("\n");
}

export function normalizeOfferLetterData(input?: Partial<OfferLetterData> | null): OfferLetterData {
  const defaults = createDefaultOfferLetterData(input?.templateId ?? "direct-full-time");
  const legacy = parseLegacyResponsibilities(input?.responsibilities);
  const normalized: OfferLetterData = {
    ...defaults,
    ...input,
    templateId: input?.templateId ?? defaults.templateId,
    company: {
      ...defaults.company,
      ...input?.company,
    },
    issuanceDate: input?.issuanceDate ?? defaults.issuanceDate,
    employmentType: input?.employmentType ?? defaults.employmentType,
    workingHours: input?.workingHours ?? defaults.workingHours,
    salaryNotes: input?.salaryNotes ?? defaults.salaryNotes,
    roleOverview: input?.roleOverview ?? legacy?.roleOverview ?? defaults.roleOverview,
    responsibilityPoints: input?.responsibilityPoints ?? legacy?.responsibilityPoints ?? defaults.responsibilityPoints,
    employeeId: input?.employeeId ?? "",
    referenceNo: input?.referenceNo ?? "",
    standardLeave: input?.standardLeave ?? defaults.standardLeave,
  };
  // Insurance was removed from the letter (owner, Dec 2026); drop it from older drafts.
  delete (normalized as unknown as Record<string, unknown>).insuranceCoverage;
  delete (normalized as unknown as Record<string, unknown>).insuranceMinTenure;

  // Drop legacy duplicate insurance term if still present on older drafts.
  normalized.terms = (normalized.terms ?? defaults.terms).filter(
    (term) => term.title !== "Employee Insurance Policy",
  );

  normalized.responsibilities = buildLegacyResponsibilities(normalized);
  return normalized;
}

function createTermsForTemplate(template: OfferLetterTemplate): OfferLetterTerm[] {
  const probationTerm = createTerm(
    "Probation",
    "You will be on probation for an initial period of 2 months from your date of joining.\n\n- The probation period may be extended at the sole discretion of the Company based on performance, attendance, conduct, or business requirements.\n- Your employment will be confirmed only upon written communication from the Company.\n- During probation, your performance and suitability for the role will be reviewed on an ongoing basis.\n- Upon successful completion of the probation period, your salary may be revised and increased based on your performance during the probation phase.",
  );

  const compensationReviewTerm = createTerm(
    "Compensation Review",
    "Your compensation will be reviewed periodically based on performance and Company policy.\n\n- After 6 months of continuous service in this role, you may be eligible for a salary increment of up to 10%, subject to performance review.\n- Further revisions, if any, will follow the Company's standard review cycle.\n- Any revision is at the sole discretion of the Company and is not an automatic entitlement.",
  );

  const term = (title: string, content: string) => createTerm(title, content);

  /** Company-standard terms, same for every employee (owner review, Dec 2026). */
  const postingTerms = [
    term(
      "Place of Posting & Transfer",
      "Your initial place of work is stated in this letter.\n\n- Given the nature of the solar business, you may be posted, deputed, or transferred to any office, project site, or customer location of the Company, mainly within Rajasthan, as per business needs.\n- Reasonable notice will be given for any long-term transfer, wherever practicable.",
    ),
    term(
      "Working Hours",
      "Unless otherwise communicated in writing, the standard working arrangement is as follows:\n\n- Six (6) working days per week.\n- Regular working hours: 9:00 AM to 5:00 PM.\n- Site requirements, travel, or operational needs may require reasonable variation, with prior communication from management where practicable.",
    ),
    term(
      "Attendance & Company App",
      "Attendance, leave requests, and work updates are recorded through the Company's app or system.\n\n- You must mark your attendance daily as instructed, which may include location and/or a photo at the time of marking.\n- You consent to the Company recording this information for attendance, payroll, and safety purposes.\n- Leave must be applied for and approved in advance through the app, except in genuine emergencies.",
    ),
    term(
      "Overtime & Holiday Work",
      "Work beyond regular hours, or on a weekly off or holiday, will be done only when asked for or approved by your reporting manager.\n\n- Such work will be compensated as per Company policy and applicable law.\n- Unapproved extra hours will not be treated as overtime.",
    ),
  ];

  const conductTerms = [
    term(
      "Conduct, POSH & Workplace Respect",
      "You are required to comply with the Company's Code of Conduct and all applicable workplace policies at all times.\n\n- You must maintain professional conduct and ethical standards in all interactions.\n- The Company has a zero-tolerance policy toward workplace harassment, sexual harassment, bullying, discrimination, or any form of child abuse.\n- You acknowledge and agree to comply with the Company's policies under the Prevention of Sexual Harassment (POSH) Act, 2013.\n- Any suspected violation must be reported promptly to the HR Department or the Internal Complaints Committee (ICC).\n- Violation may result in disciplinary action, including suspension, termination, and/or legal proceedings as permitted by law.",
    ),
    term(
      "Grievance Redressal",
      "The Company provides a grievance redressal mechanism for reporting policy violations, misconduct, or workplace concerns.\n\n- Complaints may be reported to the HR Department or to management at the contact details stated in this letter.\n- Complaints will be treated with confidentiality and investigated impartially, to the extent practicable.\n- The Company assures zero retaliation for good-faith complaints.",
    ),
    term(
      "Site, Height & Electrical Safety",
      "Solar installation work involves rooftops, heights, heavy material, and electrical systems. Your safety and the safety of others is the first priority.\n\n- Wearing the safety equipment provided (helmet, safety harness, gloves, safety shoes, etc.) is mandatory at every site.\n- You must not work at height without proper fall protection, or on any live electrical system unless authorised and trained to do so.\n- Reporting to work or being at any site under the influence of alcohol or drugs is strictly prohibited and will lead to disciplinary action, including termination.\n- Any accident, injury, near-miss, or unsafe condition must be reported to your reporting manager immediately.\n- You agree to follow all safety instructions given by the Company and by the customer at their premises.",
    ),
    term(
      "Customer Payments & Cash Handling",
      "All payments from customers must be made only to the Company's official bank account or through the Company's authorised payment methods.\n\n- You must not collect cash, cheques, or online payments from any customer in your personal name or account.\n- Where the Company specifically authorises you to collect a payment, you must hand it over and record it the same day, with a receipt issued by the Company.\n- Any breach will be treated as serious misconduct and may lead to termination and legal action.",
    ),
    term(
      "Gifts, Commissions & Bribery",
      "You must not ask for or accept any gift, commission, cash, or favour from any customer, vendor, contractor, or other business contact in connection with your work.\n\n- You must not offer any bribe or improper payment on behalf of the Company to anyone, including government officials.\n- Any such offer made to you must be reported to management.",
    ),
    term(
      "Company Property & Assets",
      "Company property issued to you, such as a mobile phone, SIM card, laptop, tools, equipment, vehicle, uniform, or documents, will be recorded against your name.\n\n- You must use it only for Company work and keep it in good condition.\n- All Company property must be returned on or before your last working day.\n- Loss or damage caused by negligence or misuse may be recovered from you, to the extent permitted by law.",
    ),
    term(
      "Vehicle Use & Driving",
      "If your role involves driving a Company or personal vehicle for work:\n\n- You must hold a valid driving licence and follow all traffic laws.\n- Traffic fines or penalties incurred because of your own fault while on duty are your personal responsibility.\n- Company vehicles must not be used for personal purposes without permission.",
    ),
    term(
      "Salary Advances & Expense Claims",
      "Any salary advance or loan given by the Company will be recovered from your salary as agreed at the time it is given.\n\n- Work expenses (travel, lodging, food, material, etc.) are reimbursed only when approved by your reporting manager and claimed through the Company's app or process with bills, as per Company norms.\n- Any amount outstanding at the time you leave will be adjusted in your final settlement.",
    ),
  ];

  const informationTerms = [
    term(
      "Confidentiality & Non-Disclosure",
      "You shall maintain strict confidentiality regarding all proprietary and confidential information of the Company.\n\n- This includes business plans, pricing, customer data, client lists, bank-related documents, internal processes, vendor information, financial records, and any non-public operational details.\n- You shall not disclose, copy, circulate, publish, remove, or use such information except for official Company purposes, or share it with any third party without written permission from the Company.\n- You may not use such information for personal gain.\n- This obligation continues during and after your employment.\n- All documents, files, and records created or handled during employment remain the property of the Company.",
    ),
    term(
      "Personal Data & Consent",
      "To manage your employment, the Company will collect and keep your personal information, such as identity and address proofs, PAN, Aadhaar, bank details, photographs, attendance records, and contact details.\n\n- You consent to the Company using this information for HR, payroll, statutory compliance, safety, and business purposes.\n- The Company will take reasonable care to keep it secure and will share it only where needed for these purposes or as required by law.",
    ),
    term(
      "Intellectual Property & Work Product",
      "All work product created by you in the course of employment belongs to the Company.\n\n- This includes documents, designs, drawings, photographs, site reports, customer data, process improvements, software, presentations, and any other materials created for Company work.\n- You assign to the Company all rights, title, and interest in such work product to the extent permitted by law.\n- Upon separation, you shall return all Company property and materials and shall not retain copies except where required by law.",
    ),
    term(
      "Social Media & Company Brand",
      "You must not post or share photos, videos, customer details, site locations, prices, or any internal information of the Company on social media or elsewhere without permission.\n\n- You must not make any statement on behalf of the Company unless authorised.\n- You must not post anything that harms the reputation of the Company, its customers, or its employees.",
    ),
    term(
      "Conflict of Interest & Dual Employment",
      "You are expected to avoid any situation that creates a conflict between your personal interests and the interests of the Company.\n\n- You must promptly disclose any existing or potential conflict of interest to management.\n- During employment, you shall not engage in any other employment, consultancy, business, or paid assignment without prior written approval from the Company.\n- You may not engage in any activity that compromises your ability to perform your duties honestly and in the best interests of the Company.",
    ),
    term(
      "Non-Competition During Employment",
      "During your employment, you shall not directly or indirectly engage in any business or assignment that competes with the Company.\n\n- You may not work for, advise, or support any competing entity without written approval.\n- You may not solicit the Company's clients, vendors, or employees for any competing purpose while employed with the Company.",
    ),
    term(
      "Non-Solicitation After Employment",
      "For twelve (12) months after you leave the Company, you shall not directly or indirectly:\n\n- Persuade or try to persuade any employee of the Company to leave the Company.\n- Approach any customer or prospective customer you dealt with while employed, to take their business away from the Company.",
    ),
  ];

  const separationTerms = [
    term(
      "Notice Period",
      "Either party may terminate employment by giving one (1) month prior written notice, or payment in lieu of notice, as applicable.\n\n- If you leave without serving the required notice period, the Company may recover amounts to the extent permitted by applicable law and Company policy.\n- Final release and settlement will be subject to proper handover of work, documents, and Company assets, and completion of exit formalities.",
    ),
    term(
      "Unauthorised Absence",
      "Remaining absent without approved leave or information is a breach of your employment terms.\n\n- If you remain absent without approval or information for seven (7) consecutive days, you will be treated as having left the services of the Company of your own accord.\n- The Company will try to contact you before taking this decision.",
    ),
    term(
      "Termination of Employment",
      "The Company may terminate employment in accordance with applicable law and Company policy.\n\n- Grounds may include lack of performance, misconduct, violation of Company policy, unauthorized absence, or any act prejudicial to the interests of the Company.\n- Depending on the circumstances, the Company may provide notice, payment in lieu of notice, or immediate separation where permitted by law.",
    ),
    term(
      "Full & Final Settlement",
      "On separation, your full and final settlement will be processed after handover of work and Company property and completion of exit formalities.\n\n- In a normal separation (resignation or separation not caused by misconduct), the settlement will be paid as per HR rules within 45 days of your last working day or in the next payroll cycle, whichever is earlier.\n- If your employment is terminated for misconduct, fraud, breach of these terms, or any act harmful to the Company, the settlement will be decided by the Company.\n- Any amount you owe the Company (advances, unreturned property, notice period shortfall, etc.) will be adjusted in the settlement.",
    ),
  ];

  const closingTerms = [
    term(
      "Document Preconditions",
      "This offer and your joining are subject to satisfactory completion of pre-employment formalities, including submission of the documents listed in Annexure A.\n\n- The Company may also conduct reference or background checks as it considers appropriate.\n- If any information provided by you is found to be false or misleading, the Company may withdraw this offer or terminate employment.",
    ),
    term(
      "Joining & Validity of Offer",
      "This offer will lapse automatically if you do not accept it within the validity period stated in this letter, or do not join on the date of joining, unless the Company agrees in writing to a later date.",
    ),
    term(
      "Company Policies",
      "This Offer Letter, together with applicable Company policies and procedures as updated from time to time, forms the basis of your employment.\n\n- You agree to abide by all policies, procedures, and standards set by the Company.\n- In case of conflict between a summary in this letter and a detailed Company policy, the Company policy will prevail unless otherwise stated in writing.",
    ),
    term(
      "General",
      "- This letter, together with Company policies, is the complete understanding between you and the Company about your employment and replaces any earlier discussions or offers.\n- Any change to these terms will be valid only if made in writing by the Company.\n- If any part of this letter is found invalid, the remaining parts will continue to apply.\n- Acceptance of this letter by signature, including an electronic or digital signature, is valid and binding.",
    ),
    term(
      "Governing Law & Jurisdiction",
      "This Offer Letter shall be governed by the laws of India.\n\n- Subject to applicable law, courts at Jaipur, Rajasthan shall have jurisdiction over disputes arising out of or in connection with this offer and employment.",
    ),
  ];

  const commonTerms = [...postingTerms, ...conductTerms, ...informationTerms, ...separationTerms, ...closingTerms];

  if (template === "fresh") {
    return [probationTerm, compensationReviewTerm, ...commonTerms];
  }

  if (template === "direct-full-time") {
    return [
      createTerm(
        "Nature of Employment",
        "You are appointed as a confirmed full-time employee with effect from your date of joining.\n\n- No probation period applies under this offer, unless otherwise agreed in writing.\n- This is regular full-time employment and is not a consultancy, contract-labour, or internship engagement.",
      ),
      compensationReviewTerm,
      ...commonTerms,
    ];
  }

  // full-time-conversion
  return [
    createTerm(
      "Nature of Employment",
      "This letter confirms your appointment as a full-time employee with effect from the date stated herein.\n\n- Any prior probation arrangement stands completed / superseded as applicable.\n- This is regular full-time employment going forward.",
      ),
      compensationReviewTerm,
      ...commonTerms,
    ];
}

export function createDefaultOfferLetterData(template: OfferLetterTemplate = "direct-full-time"): OfferLetterData {
  const today = new Date().toISOString().slice(0, 10);

  return {
    templateId: template,
    company: {
      name: "Mahi Solar Solution Private Limited",
      logoUrl: MSS_LOGO_URL,
      address: "Plot No. 44, Jai Bhawani Vihar Vistar, Radha Vihar, Govindpura, Jaipur, Rajasthan – 302012",
      phone: "+91 9928413501",
      email: "mahisolarsolution@gmail.com",
      website: "mahisolarsolution.com",
      cin: "",
      gst: "08AAUCM4104G1ZD",
      founderName: "Mahendra Kumawat",
      founderTitle: "Director",
    },
    employeeName: "Yogesh Poonia",
    employeeId: "",
    referenceNo: "",
    employeeAddress: "Sikar, Rajasthan",
    role: "Site Supervisor",
    issuanceDate: today,
    dateOfJoining: "2026-05-01",
    employmentType:
      template === "direct-full-time"
        ? "Full-time confirmed employment (no probation)"
        : template === "full-time-conversion"
          ? "Full-time confirmed employment"
          : "Full-time employment (with probation)",
    location: "Jaipur, Rajasthan",
    monthlySalary: 18000,
    salaryNotes: [
      "The monthly salary stated above is the fixed in-hand amount payable for this role.",
      "Salary will be paid monthly to your bank account as per the Company's payroll cycle.",
    ],
    workingHours: "6 working days a week · Regular hours 9:00 AM to 5:00 PM",
    reportingTo: "Mahendra Kumawat (Director)",
    offerValidityDays: 15,
    roleOverview: "In this role, you will be responsible for:",
    responsibilityPoints: [
      "Monitoring and supervising solar installation sites to ensure work is progressing as per schedule and quality standards",
      "Coordinating with project managers, engineers, and site teams to facilitate smooth operations and timely completion of projects",
      "Ensuring compliance with safety protocols and company policies at all times",
      "Maintaining accurate documentation related to site activities, progress reports, and any incidents or issues that arise",
      "Assisting in procurement and inventory management of materials required for site operations",
      "Facilitating communication between on-site teams and management to address any challenges or requirements promptly",
      "Conducting regular site visits to monitor work quality, identify potential issues, and ensure adherence to project specifications",
      "Providing support in coordinating with clients, vendors, and other stakeholders as needed to ensure successful project execution",
    ],
    leavePolicy: [
      "1 paid leave per month, as per Company leave policy.",
      "1 holiday per month on Amavasya or Sunday, as scheduled by the Company.",
      "Optional Fun Day / team activity day each month — at Company discretion, this may be observed as a leave day or as an entertainment / team activity day.",
      "Major festival holidays as per the Company holiday calendar.",
      "Leave, Fun Days, and holidays are at the sole discretion of the Company and may be changed with notice. Where a Fun Day or holiday is cancelled, the Company may provide alternate leave or other compensation at its discretion.",
    ],
    standardLeave: false,
    otherBenefits: [
      "Festival / Diwali gifts, at the sole discretion of the Company.",
      "Travel, lodging, and food expenses for approved out-of-city site assignments — payable only with prior approval and against bills / as per Company norms.",
    ],
    terms: createTermsForTemplate(template),
    showAcceptance: true,
    showSeal: false,
    showSignature: false,
    sealUrl: "",
    signatureUrl: "",
    signatoryName: "Mahendra Kumawat",
    showPageNumbers: true,
  };
}

/** Working hours printed when "Working hours & leave as per standard" is ON. */
export const STANDARD_WORKING_HOURS =
  "6 working days a week (Monday to Saturday), 9:00 AM to 5:00 PM · Sunday weekly off · not more than 48 hours a week, as per applicable law";

/** Leave text printed when "Working hours & leave as per standard" is ON (labour-law baseline). */
export const STANDARD_LEAVE_POLICY: string[] = [
  "Weekly off: one paid weekly off (Sunday) as per the Company schedule.",
  "Earned leave: one (1) day of paid leave for every twenty (20) days of work, once you have worked for 180 days in a calendar year, as per the Occupational Safety, Health and Working Conditions Code, 2020.",
  "Unused earned leave may be carried forward or encashed as per applicable law and Company policy.",
  "Holidays: as per the Company holiday calendar.",
  "Leave must be applied for and approved in advance through the Company's app, except in genuine emergencies.",
];

/** Annexure A — documents to submit before joining (same for every employee). */
export const JOINING_DOCUMENTS: string[] = [
  "Aadhaar card (copy)",
  "PAN card (copy)",
  "Bank account details: cancelled cheque or first page of passbook",
  "Two recent passport-size photographs",
  "Educational certificates / mark sheets (copies)",
  "Experience and relieving letters from previous employers, if any",
  "Driving licence (copy), if your role involves driving",
  "Emergency contact name and phone number",
];
