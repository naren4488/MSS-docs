import { ArrowLeft, Printer } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { CompanyLogo } from "@/components/CompanyLogo";
import { PAGE_HEIGHT, PAGE_WIDTH } from "../constants/sheet-layout";
import { filledValue, formatDate } from "../lib/offer-letter-formatters";
import { getOfferLetter } from "../lib/offer-letter-storage";
import { getPayslipProfile, getSavedExperienceLetter } from "../lib/saved-offer-letters";
import { amountInWords } from "@/features/receipt/lib/receipt-defaults";
import { documentDownloadName } from "@/lib/document-filename";

const INK = "#111827";
const LINE = "1px solid #111827";
const SOFT_LINE = "1px solid #9ca3af";
const BAND = "#d9d9d9";
const fmt = (value: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
const num: CSSProperties = { textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };
const cellPad = "3px 6px";

function dmy(value: string) {
  if (!value) return "";
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

/** Paid days and pay for one month, given joining and leaving dates. */
function monthPay(key: string, joining: string, leaving: string, monthly: number) {
  const parsed = parseMonth(key);
  if (!parsed) return { days: 0, paidDays: 0, earned: 0 };
  const days = new Date(parsed.year, parsed.month, 0).getDate();
  const start = new Date(parsed.year, parsed.month - 1, 1);
  const end = new Date(parsed.year, parsed.month - 1, days);
  const join = joining ? localDate(joining) : start;
  const leave = leaving ? localDate(leaving) : end;
  const from = join > start ? join : start;
  const to = leave < end ? leave : end;
  const paidDays = Math.max(0, Math.round((to.getTime() - from.getTime()) / 86_400_000) + 1);
  return { days, paidDays, earned: Math.round((monthly * paidDays) / days) };
}

/** Indian financial year (April–March) that a month belongs to. */
function financialYear(key: string) {
  const parsed = parseMonth(key);
  if (!parsed) return { label: "", start: "" };
  const startYear = parsed.month >= 4 ? parsed.year : parsed.year - 1;
  return { label: `April ${startYear} - March ${startYear + 1}`, start: `${startYear}-04` };
}

function KV({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "110px 1fr", fontSize: 11, lineHeight: 1.65 }}>
      <span style={{ fontWeight: 700 }}>{label}</span>
      <span>{value || "—"}</span>
    </div>
  );
}

/** "2026-02" → { year, month (1-12) } */
function parseMonth(value: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  return match ? { year: Number(match[1]), month: Number(match[2]) } : null;
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string) {
  const parsed = parseMonth(key);
  if (!parsed) return key;
  return new Date(parsed.year, parsed.month - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function localDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Every month from joining to the last working day (or this month). */
function monthsWorked(joining: string, lastDay: string) {
  if (!joining) return [];
  const end = lastDay ? localDate(lastDay) : new Date();
  const cursor = localDate(joining);
  cursor.setDate(1);
  const months: string[] = [];
  while (cursor <= end) {
    months.push(monthKey(cursor));
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return months;
}

export function SalarySlipPage() {
  const { id = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const record = getOfferLetter(id);

  if (!record) {
    return <Navigate replace to="/offer-letters" />;
  }

  const data = record.content;
  const profile = getPayslipProfile(id);
  const lastWorkingDay = getSavedExperienceLetter(id)?.lastWorkingDay ?? "";
  const months = monthsWorked(data.dateOfJoining, lastWorkingDay);
  const requested = searchParams.get("month") ?? "";
  const selected = months.includes(requested) ? requested : months[months.length - 1] ?? "";
  const pay = monthPay(selected, data.dateOfJoining, lastWorkingDay, data.monthlySalary);
  const deductionRows: [string, number][] = [];
  const grossDeduction = deductionRows.reduce((sum, [, amount]) => sum + amount, 0);
  const netPay = pay.earned - grossDeduction;
  const period = selected ? monthLabel(selected) : "___________";
  const location = data.location.trim();
  const workLocation = location ? (/^remote/i.test(location) ? "Remote (Work from Home)" : location) : "";
  const leftThisMonth = lastWorkingDay && lastWorkingDay.startsWith(selected);

  // Financial-year summary: every month of this FY up to the selected one.
  const fy = financialYear(selected);
  const fyMonths = months.filter((key) => key >= fy.start && key <= selected);
  const fyRows = fyMonths.map((key) => ({ key, ...monthPay(key, data.dateOfJoining, lastWorkingDay, data.monthlySalary) }));
  const fyTotal = fyRows.reduce((sum, row) => sum + row.earned, 0);

  async function handleSaveAsPdf() {
    const previousTitle = document.title;
    document.title = documentDownloadName(data.employeeName, `Payslip ${period}`);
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

  const earningRows = [{ label: "Fixed Salary", rate: data.monthlySalary, monthly: pay.earned, arrear: 0 }];
  const fillerRows = 8;

  return (
    <div className="page-shell page-shell--maker">
      <div className="no-print" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
        <Link className="ghost-button toolbar-button" to="/offer-letters">
          <ArrowLeft size={16} />
          Back
        </Link>
        <label style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 600 }}>
          Month
          <select value={selected} onChange={(event) => setSearchParams({ month: event.target.value }, { replace: true })}>
            {months.map((key) => (
              <option key={key} value={key}>
                {monthLabel(key)}
              </option>
            ))}
          </select>
        </label>
        <button className="primary-button toolbar-button" type="button" onClick={() => void handleSaveAsPdf()}>
          <Printer size={16} />
          Save as PDF
        </button>
      </div>

      <div className="layout-grid preview-only-grid">
        <section className="content-card preview-shell">
          <div className="panel-header no-print">
            <div>
              <p className="eyebrow">Payslip</p>
              <h2>
                {filledValue(data.employeeName)} — {period}
              </h2>
            </div>
            <p className="muted-text">Built from the saved offer letter — salary, role and joining date.</p>
          </div>
          <div className="preview-a4-viewport">
            <div id="offer-letter-preview" style={{ display: "grid", gap: 28 }}>
              <div
                data-export-page="true"
                className="preview-a4-page"
                style={{
                  width: PAGE_WIDTH,
                  height: PAGE_HEIGHT,
                  boxSizing: "border-box",
                  background: "#ffffff",
                  color: INK,
                  fontFamily: "Lexend, sans-serif",
                  boxShadow: "0 24px 60px rgba(15, 23, 42, 0.14)",
                  overflow: "hidden",
                  padding: "34px 40px",
                }}
              >
                {/* Company header */}
                <div style={{ display: "grid", gridTemplateColumns: "150px 1fr", alignItems: "center", gap: 16 }}>
                  <div style={{ height: 64, display: "flex", alignItems: "center" }}>
                    {data.company.logoUrl ? <CompanyLogo alt="Company logo" src={data.company.logoUrl} /> : null}
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ background: BAND, fontSize: 17, fontWeight: 800, letterSpacing: 0.6, padding: "3px 8px", textTransform: "uppercase" }}>
                      {filledValue(data.company.name)}
                    </div>
                    <div style={{ fontSize: 9.5, fontWeight: 600, marginTop: 5 }}>{data.company.address}</div>
                    <div style={{ fontSize: 9, marginTop: 2, color: "#374151" }}>
                      {[data.company.gst ? `GSTIN: ${data.company.gst}` : "", data.company.phone, data.company.email].filter(Boolean).join(" | ")}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: "center", fontSize: 13, fontWeight: 800, margin: "12px 0 4px", textDecoration: "underline" }}>
                  Payslip for the month of {period}
                </div>

                <div style={{ border: LINE }}>
                  {/* Employee details */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderBottom: LINE }}>
                    <div style={{ padding: "6px 8px", borderRight: LINE }}>
                      <KV label="Emp. Code" value={profile?.employeeCode} />
                      <KV label="Name" value={data.employeeName} />
                      <KV label="Designation" value={data.role} />
                      <KV label="Department" value={profile?.department} />
                      <KV label="DOJ" value={dmy(data.dateOfJoining)} />
                      <KV label="Gender" value={profile?.gender} />
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <KV label="DOL" value={leftThisMonth ? dmy(lastWorkingDay) : ""} />
                        <span style={{ fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>
                          Payable Days&nbsp;&nbsp;<span style={{ fontWeight: 400 }}>{pay.paidDays.toFixed(1)}</span>
                        </span>
                      </div>
                    </div>
                    <div style={{ padding: "6px 8px" }}>
                      <KV label="Location" value={workLocation} />
                      <KV label="Payment Mode" value={profile?.paymentMode} />
                      <KV label="Bank" value={profile?.bankName} />
                      <KV label="Bank A/c No." value={profile?.bankAccount} />
                      <KV label="PAN" value={profile?.pan} />
                      <KV label="Days in Month" value={String(pay.days)} />
                      <KV label="Pay Period" value={`${dmy(`${selected}-01`)} – ${dmy(`${selected}-${String(pay.days).padStart(2, "0")}`)}`} />
                    </div>
                  </div>

                  {/* Earnings | Deductions */}
                  <div style={{ display: "grid", gridTemplateColumns: "63% 37%" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", borderRight: LINE, fontSize: 11 }}>
                      <thead>
                        <tr>
                          <th colSpan={5} style={{ borderBottom: LINE, padding: cellPad, fontSize: 12 }}>
                            Earnings
                          </th>
                        </tr>
                        <tr>
                          {["Description", "Rate", "Monthly", "Arrear", "Total"].map((h, i) => (
                            <th key={h} style={{ borderBottom: LINE, borderLeft: i ? LINE : "none", padding: cellPad, textAlign: i ? "right" : "left" }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {earningRows.map((row) => (
                          <tr key={row.label}>
                            <td style={{ padding: cellPad }}>{row.label}</td>
                            <td style={{ padding: cellPad, borderLeft: LINE, ...num }}>{fmt(row.rate)}</td>
                            <td style={{ padding: cellPad, borderLeft: LINE, ...num }}>{fmt(row.monthly)}</td>
                            <td style={{ padding: cellPad, borderLeft: LINE, ...num }}>{row.arrear ? fmt(row.arrear) : ""}</td>
                            <td style={{ padding: cellPad, borderLeft: LINE, ...num }}>{fmt(row.monthly + row.arrear)}</td>
                          </tr>
                        ))}
                        {Array.from({ length: fillerRows }, (_, i) => (
                          <tr key={`e-fill-${i}`}>
                            <td style={{ padding: cellPad, height: 16 }} />
                            {[1, 2, 3, 4].map((c) => (
                              <td key={c} style={{ borderLeft: LINE }} />
                            ))}
                          </tr>
                        ))}
                        <tr style={{ fontWeight: 800 }}>
                          <td style={{ padding: cellPad, borderTop: LINE, textAlign: "center" }}>GROSS PAY</td>
                          <td style={{ padding: cellPad, borderTop: LINE, borderLeft: LINE }} />
                          <td style={{ padding: cellPad, borderTop: LINE, borderLeft: LINE, ...num }}>{fmt(pay.earned)}</td>
                          <td style={{ padding: cellPad, borderTop: LINE, borderLeft: LINE }} />
                          <td style={{ padding: cellPad, borderTop: LINE, borderLeft: LINE, ...num }}>{fmt(pay.earned)}</td>
                        </tr>
                      </tbody>
                    </table>

                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                      <thead>
                        <tr>
                          <th colSpan={2} style={{ borderBottom: LINE, padding: cellPad, fontSize: 12 }}>
                            Deductions
                          </th>
                        </tr>
                        <tr>
                          <th style={{ borderBottom: LINE, padding: cellPad }}>Description</th>
                          <th style={{ borderBottom: LINE, borderLeft: LINE, padding: cellPad, textAlign: "right", width: 80 }}>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(deductionRows.length ? deductionRows : [["Nil", 0] as [string, number]]).map(([label, amount]) => (
                          <tr key={label}>
                            <td style={{ padding: cellPad }}>{label}</td>
                            <td style={{ padding: cellPad, borderLeft: LINE, ...num }}>{fmt(amount)}</td>
                          </tr>
                        ))}
                        {Array.from({ length: fillerRows }, (_, i) => (
                          <tr key={`d-fill-${i}`}>
                            <td style={{ padding: cellPad, height: 16 }} />
                            <td style={{ borderLeft: LINE }} />
                          </tr>
                        ))}
                        <tr style={{ fontWeight: 800 }}>
                          <td style={{ padding: cellPad, borderTop: LINE, textAlign: "center" }}>GROSS DEDUCTION</td>
                          <td style={{ padding: cellPad, borderTop: LINE, borderLeft: LINE, ...num }}>{fmt(grossDeduction)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Net pay */}
                  <div style={{ display: "grid", gridTemplateColumns: "63% 37%", borderTop: LINE }}>
                    <div style={{ padding: "6px 8px", borderRight: LINE, fontSize: 10.5, display: "flex", alignItems: "center" }}>
                      <span>
                        <strong>Net Pay in words:</strong> Indian Rupees {amountInWords(String(netPay)).replace(/ Rupees only$/, "")} Only
                      </span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 80px" }}>
                      <div style={{ padding: "6px 8px", fontSize: 16, fontWeight: 800, textAlign: "center" }}>NET PAY</div>
                      <div style={{ padding: "6px 6px", borderLeft: LINE, fontSize: 14, fontWeight: 800, ...num, alignSelf: "center" }}>
                        {fmt(netPay)}
                      </div>
                    </div>
                  </div>

                  {/* Financial-year summary */}
                  <div style={{ borderTop: LINE }}>
                    <div style={{ display: "flex", justifyContent: "space-between", padding: "4px 8px", fontSize: 12, fontWeight: 800, borderBottom: LINE }}>
                      <span>Salary Summary for the Period {fy.label}</span>
                      <span>Fixed Salary</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 10.5, borderRight: LINE }}>
                        <thead>
                          <tr>
                            {["Month", "Payable Days", "Net Pay"].map((h, i) => (
                              <th key={h} style={{ borderBottom: SOFT_LINE, padding: "2px 6px", textAlign: i ? "right" : "left" }}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {fyRows.map((row) => (
                            <tr key={row.key}>
                              <td style={{ padding: "1px 6px", borderBottom: SOFT_LINE }}>{monthLabel(row.key)}</td>
                              <td style={{ padding: "1px 6px", borderBottom: SOFT_LINE, ...num }}>{row.paidDays.toFixed(1)}</td>
                              <td style={{ padding: "1px 6px", borderBottom: SOFT_LINE, ...num }}>{fmt(row.earned)}</td>
                            </tr>
                          ))}
                          <tr style={{ fontWeight: 800 }}>
                            <td style={{ padding: "2px 6px" }}>Total (till {monthLabel(selected)})</td>
                            <td />
                            <td style={{ padding: "2px 6px", ...num }}>{fmt(fyTotal)}</td>
                          </tr>
                        </tbody>
                      </table>
                      <div style={{ fontSize: 10.5 }}>
                        {[
                          ["Annual CTC", fmt(Math.round((data.monthlySalary * 12) / 1000) * 1000)],
                          ["Fixed Monthly Salary", fmt(data.monthlySalary)],
                          ["Gross Earnings (FY till date)", fmt(fyTotal)],
                          ["Deductions (FY till date)", "0"],
                          ["Net Paid (FY till date)", fmt(fyTotal)],
                        ].map(([label, value]) => (
                          <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "2px 8px", borderBottom: SOFT_LINE }}>
                            <span>{label}</span>
                            <span style={num}>{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 26, fontSize: 10.5 }}>
                  <span style={{ color: "#4b5563" }}>This is a computer-generated payslip.</span>
                  <div style={{ textAlign: "center", minWidth: 190 }}>
                    <div style={{ marginBottom: 32 }}>For {filledValue(data.company.name)}</div>
                    <div style={{ borderTop: SOFT_LINE, paddingTop: 4, fontWeight: 700 }}>Authorised Signatory</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
