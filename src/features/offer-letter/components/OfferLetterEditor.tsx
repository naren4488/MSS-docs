import type { ReactNode } from "react";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { STANDARD_LEAVE_POLICY, STANDARD_WORKING_HOURS } from "../lib/offer-letter-defaults";
import type { OfferLetterData } from "../types/offer-letter";
import { BulletListEditor } from "./BulletListEditor";
import { ImageUploader } from "./ImageUploader";
import { TermsEditor } from "./TermsEditor";

interface OfferLetterEditorProps {
  data: OfferLetterData;
  onChange: (next: OfferLetterData) => void;
}

function AccordionSection({
  title,
  helper,
  children,
  defaultOpen = true,
}: {
  title: string;
  helper?: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="editor-section">
      <button className="accordion-trigger" type="button" onClick={() => setOpen((value) => !value)}>
        <span>{title}</span>
        <ChevronDown size={18} style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 0.2s ease" }} />
      </button>
      {open ? (
        <div className="accordion-content">
          {helper ? <p className="helper-text">{helper}</p> : null}
          {children}
        </div>
      ) : null}
    </section>
  );
}

export function OfferLetterEditor({ data, onChange }: OfferLetterEditorProps) {
  function update<K extends keyof OfferLetterData>(key: K, value: OfferLetterData[K]) {
    onChange({ ...data, [key]: value });
  }

  function updateCompany<K extends keyof OfferLetterData["company"]>(key: K, value: OfferLetterData["company"][K]) {
    onChange({
      ...data,
      company: {
        ...data.company,
        [key]: value,
      },
    });
  }

  return (
    <div className="stack">
      <p className="eyebrow">This employee — fill for every letter</p>

      <AccordionSection title="Employee & Offer Details">
        <div className="field-grid">
          <div className="field">
            <label>Employee Name *</label>
            <input value={data.employeeName} onChange={(event) => update("employeeName", event.target.value)} />
          </div>
          <div className="field">
            <label>Employee ID</label>
            <input value={data.employeeId} onChange={(event) => update("employeeId", event.target.value)} />
          </div>
          <div className="field">
            <label>Role / Position *</label>
            <input value={data.role} onChange={(event) => update("role", event.target.value)} />
          </div>
          <div className="field">
            <label>Reference No.</label>
            <input value={data.referenceNo} onChange={(event) => update("referenceNo", event.target.value)} />
          </div>
          <div className="field">
            <label>Date of Issuance</label>
            <input type="date" value={data.issuanceDate} onChange={(event) => update("issuanceDate", event.target.value)} />
          </div>
          <div className="field">
            <label>Date of Joining</label>
            <input type="date" value={data.dateOfJoining} onChange={(event) => update("dateOfJoining", event.target.value)} />
          </div>
          <div className="field">
            <label>Work Location</label>
            <input value={data.location} onChange={(event) => update("location", event.target.value)} />
          </div>
          <div className="field">
            <label>Reporting To</label>
            <input value={data.reportingTo} onChange={(event) => update("reportingTo", event.target.value)} />
          </div>
          <div className="field">
            <label>Monthly Salary (in-hand)</label>
            <input
              type="number"
              value={data.monthlySalary}
              onChange={(event) => update("monthlySalary", Number(event.target.value))}
            />
          </div>
          <div className="field">
            <label>Offer Validity in Days</label>
            <input
              type="number"
              value={data.offerValidityDays}
              onChange={(event) => update("offerValidityDays", Number(event.target.value))}
            />
          </div>
          <div className="field full-span">
            <label>Employee Address</label>
            <textarea rows={3} value={data.employeeAddress} onChange={(event) => update("employeeAddress", event.target.value)} />
          </div>
        </div>
      </AccordionSection>

      <AccordionSection
        title="Role & Responsibilities"
        helper="Role-specific — edit per hire. We can refine templates later by role."
      >
        <div className="stack">
          <div className="field">
            <label>Role Overview</label>
            <textarea rows={3} value={data.roleOverview} onChange={(event) => update("roleOverview", event.target.value)} />
          </div>
          <BulletListEditor
            label="Primary Responsibilities"
            items={data.responsibilityPoints}
            onChange={(next) => update("responsibilityPoints", next)}
          />
        </div>
      </AccordionSection>

      <p className="eyebrow" style={{ marginTop: 12 }}>Company standard — same for every employee</p>

      <AccordionSection title="Letterhead / Header" helper="This appears on page 1." defaultOpen={false}>
        <ImageUploader label="Company Logo" value={data.company.logoUrl} onChange={(value) => updateCompany("logoUrl", value)} />
        <div className="field-grid">
          <div className="field">
            <label>Company Name *</label>
            <input value={data.company.name} onChange={(event) => updateCompany("name", event.target.value)} />
          </div>
          <div className="field">
            <label>Phone</label>
            <input value={data.company.phone} onChange={(event) => updateCompany("phone", event.target.value)} />
          </div>
          <div className="field">
            <label>Email</label>
            <input value={data.company.email} onChange={(event) => updateCompany("email", event.target.value)} />
          </div>
          <div className="field">
            <label>Website</label>
            <input value={data.company.website} onChange={(event) => updateCompany("website", event.target.value)} />
          </div>
          <div className="field full-span">
            <label>Address</label>
            <textarea rows={3} value={data.company.address} onChange={(event) => updateCompany("address", event.target.value)} />
          </div>
          <div className="field">
            <label>CIN</label>
            <input value={data.company.cin} onChange={(event) => updateCompany("cin", event.target.value)} />
          </div>
          <div className="field">
            <label>GST Number</label>
            <input value={data.company.gst} onChange={(event) => updateCompany("gst", event.target.value)} />
          </div>
        </div>
      </AccordionSection>

      <AccordionSection title="Employment Terms" defaultOpen={false}>
        <div className="toggle-row">
          <span>Working hours &amp; leave as per standard (labour law)</span>
          <button
            className={`toggle ${data.standardLeave ? "on" : ""}`}
            type="button"
            onClick={() => update("standardLeave", !data.standardLeave)}
          >
            <span className="toggle-thumb" />
          </button>
        </div>
        <div className="field-grid">
          <div className="field full-span">
            <label>Employment Type</label>
            <input value={data.employmentType} onChange={(event) => update("employmentType", event.target.value)} />
          </div>
          <div className="field full-span">
            <label>Working Hours{data.standardLeave ? " (standard — printed as below)" : ""}</label>
            {data.standardLeave ? (
              <input value={STANDARD_WORKING_HOURS} readOnly disabled />
            ) : (
              <input value={data.workingHours} onChange={(event) => update("workingHours", event.target.value)} />
            )}
          </div>
        </div>
        <BulletListEditor
          label="Compensation notes"
          items={data.salaryNotes}
          onChange={(next) => update("salaryNotes", next)}
        />
      </AccordionSection>

      <AccordionSection
        title="Signatory"
        helper="Shown in the closing block and on the Company side of Acceptance."
        defaultOpen={false}
      >
        <div className="field-grid">
          <div className="field">
            <label>Signatory Name</label>
            <input
              value={data.signatoryName}
              placeholder={data.company.founderName}
              onChange={(event) => update("signatoryName", event.target.value)}
            />
          </div>
          <div className="field">
            <label>Title</label>
            <input value={data.company.founderTitle} onChange={(event) => updateCompany("founderTitle", event.target.value)} />
          </div>
          <div className="field full-span">
            <label>Founder Name (default fallback for signatory)</label>
            <input value={data.company.founderName} onChange={(event) => updateCompany("founderName", event.target.value)} />
          </div>
        </div>
      </AccordionSection>

      <AccordionSection title="Policies & Benefits" defaultOpen={false}>
        {data.standardLeave ? (
          <div className="field">
            <label>Leave Policy (standard — switch it in Employment Terms)</label>
            <ul className="helper-text" style={{ margin: 0, paddingLeft: 18 }}>
              {STANDARD_LEAVE_POLICY.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ) : (
          <BulletListEditor label="Leave Policy" items={data.leavePolicy} onChange={(next) => update("leavePolicy", next)} />
        )}
        <BulletListEditor label="Other Benefits" items={data.otherBenefits} onChange={(next) => update("otherBenefits", next)} />
      </AccordionSection>

      <AccordionSection title="Terms & Conditions" defaultOpen={false}>
        <TermsEditor terms={data.terms} onChange={(next) => update("terms", next)} />
      </AccordionSection>

      <AccordionSection title="Settings" defaultOpen={false}>
        <div className="toggle-grid">
          {[
            ["Show Acceptance Section", "showAcceptance"],
            ["Show Page Numbers", "showPageNumbers"],
          ].map(([label, key]) => {
            const typedKey = key as keyof OfferLetterData;
            const current = Boolean(data[typedKey]);

            return (
              <div className="toggle-row" key={key}>
                <span>{label}</span>
                <button className={`toggle ${current ? "on" : ""}`} type="button" onClick={() => update(typedKey, (!current) as never)}>
                  <span className="toggle-thumb" />
                </button>
              </div>
            );
          })}
        </div>
      </AccordionSection>
    </div>
  );
}
