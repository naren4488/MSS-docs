import { ArrowLeft, Printer } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Header, Page } from "../components/OfferLetterPreview";
import { filledValue, formatDate } from "../lib/offer-letter-formatters";
import { getOfferLetter } from "../lib/offer-letter-storage";
import { getSavedExperienceLetter } from "../lib/saved-offer-letters";
import { documentDownloadName } from "@/lib/document-filename";

const paragraphStyle = { margin: "0 0 12px", lineHeight: 1.6, textAlign: "justify" as const };

export function ExperienceLetterPage() {
  const { id = "" } = useParams();
  const record = getOfferLetter(id);
  const letter = getSavedExperienceLetter(id);

  if (!record || !letter) {
    return <Navigate replace to="/offer-letters" />;
  }

  const data = record.content;
  const name = filledValue(data.employeeName);
  const company = filledValue(data.company.name);
  const signatory = filledValue(data.signatoryName || data.company.founderName);
  const stillWorking = !letter.lastWorkingDay;
  const location = data.location.trim();
  const workMode = !location ? "" : /^remote/i.test(location) ? ", working remotely" : `, based at ${location}`;

  async function handleSaveAsPdf() {
    const previousTitle = document.title;
    document.title = documentDownloadName(data.employeeName, "Experience Letter");
    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener("afterprint", restoreTitle);
    };
    window.addEventListener("afterprint", restoreTitle);
    try {
      await document.fonts.ready;
      await new Promise((resolve) => window.setTimeout(resolve, 150));
      window.print();
    } catch {
      restoreTitle();
    }
  }

  return (
    <div className="page-shell page-shell--maker">
      <div className="no-print" style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <Link className="ghost-button toolbar-button" to="/offer-letters">
          <ArrowLeft size={16} />
          Back
        </Link>
        <button className="primary-button toolbar-button" type="button" onClick={() => void handleSaveAsPdf()}>
          <Printer size={16} />
          Save as PDF
        </button>
      </div>

      <div className="layout-grid preview-only-grid">
        <section className="content-card preview-shell">
          <div className="panel-header no-print">
            <div>
              <p className="eyebrow">Experience Letter</p>
              <h2>{name}</h2>
            </div>
            <p className="muted-text">Built from the saved offer letter — same letterhead, name, role and joining date.</p>
          </div>
          <div className="preview-a4-viewport">
            <div id="offer-letter-preview" style={{ display: "grid", gap: 28 }}>
              <Page data={{ ...data, showPageNumbers: false }} pageIndex={0} pageCount={1}>
                <div style={{ textAlign: "center", marginBottom: 18 }}>
                  <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>EXPERIENCE LETTER</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginTop: 10, color: "#374151" }}>
                    <span>{letter.referenceNo.trim() ? `Ref. No.: ${letter.referenceNo.trim()}` : ""}</span>
                    <span>Date: {formatDate(letter.issueDate)}</span>
                  </div>
                </div>

                <p style={{ margin: "0 0 12px", fontWeight: 700, letterSpacing: 1 }}>TO WHOM IT MAY CONCERN</p>

                <p style={paragraphStyle}>
                  This is to certify that <strong>{name}</strong>
                  {data.employeeId.trim() ? ` (Employee ID: ${data.employeeId.trim()})` : ""}{" "}
                  {stillWorking ? "has been working" : "worked"} with <strong>{company}</strong> as a{" "}
                  <strong>{filledValue(data.role)}</strong> on a full-time basis{workMode}, from{" "}
                  <strong>{formatDate(data.dateOfJoining)}</strong>
                  {stillWorking ? " till date." : <> to <strong>{formatDate(letter.lastWorkingDay)}</strong>.</>}
                </p>

                <p style={{ ...paragraphStyle, marginBottom: 8 }}>{letter.workSummary}</p>
                <ul style={{ margin: "0 0 12px", paddingLeft: 22, lineHeight: 1.55 }}>
                  {letter.workPoints.map((point) => (
                    <li key={point} style={{ marginBottom: 2 }}>
                      {point}
                    </li>
                  ))}
                </ul>

                <p style={paragraphStyle}>
                  During this tenure, {name}'s work was found to be sincere, dedicated, and professional, and conduct
                  throughout was good.
                  {stillWorking
                    ? ""
                    : ` ${name} has been relieved of all duties with effect from the close of working hours on ${formatDate(letter.lastWorkingDay)}, and all dues have been settled.`}
                </p>

                <p style={paragraphStyle}>
                  We thank {name} for the contributions made to the Company and wish all the very best in future
                  endeavours.
                </p>

                <div style={{ marginTop: 20 }}>
                  <p style={{ margin: "0 0 36px", lineHeight: 1.6 }}>For {company},</p>
                  <p style={{ margin: "0 0 4px", fontWeight: 700 }}>{signatory}</p>
                  {data.company.founderTitle ? <p style={{ margin: "0 0 4px" }}>{data.company.founderTitle}</p> : null}
                  <p style={{ margin: 0 }}>Authorised Signatory</p>
                </div>
              </Page>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
