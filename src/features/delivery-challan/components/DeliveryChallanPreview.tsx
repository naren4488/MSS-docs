import type { CSSProperties, ReactNode } from "react";
import { CompanyLogo, LETTERHEAD_LOGO_WRAP } from "@/components/CompanyLogo";
import { PAGE_HEIGHT, PAGE_SIDE_PADDING, PAGE_WIDTH } from "@/features/offer-letter/constants/sheet-layout";
import { filledValue, formatDate } from "@/features/offer-letter/lib/offer-letter-formatters";
import { amountInWords } from "@/features/receipt/lib/receipt-defaults";
import { MSS_SEAL_URL, MSS_SIGNATURE_URL, itemValue, parseNumber, purposeNote } from "../lib/delivery-challan-defaults";
import type { ChallanItem, ChallanParty, DeliveryChallanData } from "../types/delivery-challan";

const NAVY = "#152036";
const MUTED = "#6b7280";
const RULE = "#d1d5db";
const SOFT = "#f3f4f6";

/** Rows that fit: a page that is first and last, first only, middle, last only. */
const ROWS_SINGLE = 8;
const ROWS_FIRST = 16;
const ROWS_MIDDLE = 36;
const ROWS_LAST = 21;

const money = (value: number) =>
  `₹${new Intl.NumberFormat("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value)}`;

const th: CSSProperties = {
  background: NAVY,
  color: "#ffffff",
  fontSize: 9.5,
  fontWeight: 700,
  letterSpacing: 0.6,
  textTransform: "uppercase",
  padding: "6px 8px",
  textAlign: "left",
  border: `1px solid ${NAVY}`,
};
const td: CSSProperties = { fontSize: 10.5, padding: "5px 8px", border: `1px solid ${RULE}`, verticalAlign: "top" };
const num: CSSProperties = { textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" };
const boxLabel: CSSProperties = {
  fontSize: 9,
  fontWeight: 700,
  letterSpacing: 0.8,
  textTransform: "uppercase",
  color: "#ffffff",
  background: NAVY,
  padding: "4px 8px",
};
const metaLabel: CSSProperties = { fontSize: 9, color: MUTED, textTransform: "uppercase", letterSpacing: 0.5 };
const metaValue: CSSProperties = { fontSize: 11, fontWeight: 600, minHeight: 15 };

function paginate(items: ChallanItem[]): ChallanItem[][] {
  if (items.length <= ROWS_SINGLE) return [items];
  const pages: ChallanItem[][] = [items.slice(0, ROWS_FIRST)];
  let rest = items.slice(ROWS_FIRST);
  while (rest.length > ROWS_LAST) {
    pages.push(rest.slice(0, ROWS_MIDDLE));
    rest = rest.slice(ROWS_MIDDLE);
  }
  pages.push(rest);
  return pages;
}

function PartyBox({ title, party }: { title: string; party: ChallanParty }) {
  const contact = [party.contactPerson.trim(), party.phone.trim()].filter(Boolean).join(" · ");
  return (
    <div style={{ border: `1px solid ${RULE}`, display: "flex", flexDirection: "column" }}>
      <div style={boxLabel}>{title}</div>
      <div style={{ padding: "7px 9px", fontSize: 10.5, lineHeight: 1.5 }}>
        <div style={{ fontSize: 12, fontWeight: 700 }}>{filledValue(party.name)}</div>
        {party.address.trim() ? <div style={{ whiteSpace: "pre-line" }}>{party.address.trim()}</div> : null}
        {party.state.trim() ? <div>State: {party.state.trim()}</div> : null}
        {party.gstin.trim() ? <div>GSTIN: {party.gstin.trim()}</div> : null}
        {contact ? <div>Contact: {contact}</div> : null}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: "5px 9px", borderBottom: `1px solid ${RULE}` }}>
      <div style={metaLabel}>{label}</div>
      <div style={metaValue}>{value.trim() || "—"}</div>
    </div>
  );
}

function Letterhead({ data }: { data: DeliveryChallanData }) {
  return (
    <div style={{ textAlign: "center", borderBottom: "2px solid #e5e7eb", padding: "18px 0 12px" }}>
      {data.company.logoUrl ? (
        <div style={LETTERHEAD_LOGO_WRAP}>
          <CompanyLogo alt="Company logo" src={data.company.logoUrl} />
        </div>
      ) : null}
      <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase" }}>
        {filledValue(data.company.name)}
      </div>
      <div style={{ fontSize: 10, marginTop: 3, fontWeight: 600, color: "#1f4e79" }}>JVVNL & Government Registered Solar Vendor</div>
      <div style={{ fontSize: 9.5, marginTop: 5 }}>{filledValue(data.company.address)}</div>
      <div style={{ fontSize: 9.5, marginTop: 3 }}>
        {[data.company.phone, data.company.email, data.company.website].filter(Boolean).join(" | ")}
      </div>
      {data.company.gst ? <div style={{ fontSize: 9.5, marginTop: 3 }}>GSTIN: {data.company.gst} · State: Rajasthan (08)</div> : null}
    </div>
  );
}

function SheetPage({ children, pageIndex, pageCount, data }: { children: ReactNode; pageIndex: number; pageCount: number; data: DeliveryChallanData }) {
  return (
    <div
      data-export-page="true"
      className="preview-a4-page"
      style={{
        width: PAGE_WIDTH,
        height: PAGE_HEIGHT,
        maxHeight: PAGE_HEIGHT,
        boxSizing: "border-box",
        background: "#ffffff",
        color: "#111827",
        fontFamily: "Lexend, sans-serif",
        boxShadow: "0 24px 60px rgba(15, 23, 42, 0.14)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {pageIndex === 0 ? <Letterhead data={data} /> : null}
      <div style={{ padding: `18px ${PAGE_SIDE_PADDING}px 30px`, flex: 1, display: "flex", flexDirection: "column" }}>{children}</div>
      <div style={{ position: "absolute", left: PAGE_SIDE_PADDING, right: PAGE_SIDE_PADDING, bottom: 12, display: "flex", justifyContent: "space-between", fontSize: 9, color: MUTED }}>
        <span>Delivery Challan {data.challanNo.trim() ? `No. ${data.challanNo.trim()}` : ""}</span>
        <span>
          Page {pageIndex + 1} of {pageCount}
        </span>
      </div>
    </div>
  );
}

export function DeliveryChallanPreview({ data }: { data: DeliveryChallanData }) {
  const items = data.items.filter((item) => item.description.trim() || item.quantity.trim());
  const rows = items.length ? items : data.items.slice(0, 1);
  const pages = paginate(rows);
  const totalValue = rows.reduce((sum, item) => sum + (itemValue(item) ?? 0), 0);
  const totalQtyByUnit = rows.reduce<Record<string, number>>((acc, item) => {
    const qty = parseNumber(item.quantity);
    if (qty != null) acc[item.unit || "Nos"] = (acc[item.unit || "Nos"] ?? 0) + qty;
    return acc;
  }, {});
  const qtySummary = Object.entries(totalQtyByUnit)
    .map(([unit, qty]) => `${new Intl.NumberFormat("en-IN").format(qty)} ${unit}`)
    .join(" + ");
  const vehicle = [data.vehicleNo.trim(), data.driverName.trim(), data.driverPhone.trim()].filter(Boolean).join(" · ");
  const transporter = [data.transporterName.trim(), data.transporterGstin.trim() ? `GSTIN ${data.transporterGstin.trim()}` : ""]
    .filter(Boolean)
    .join(" · ");
  let serial = 0;

  return (
    <div id="delivery-challan-preview" style={{ display: "grid", gap: 28, width: PAGE_WIDTH }}>
      {pages.map((pageItems, pageIndex) => {
        const isFirst = pageIndex === 0;
        const isLast = pageIndex === pages.length - 1;
        return (
          <SheetPage data={data} key={`challan-page-${pageIndex}`} pageCount={pages.length} pageIndex={pageIndex}>
            {isFirst ? (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 3, color: NAVY }}>DELIVERY CHALLAN</div>
                    <div style={{ fontSize: 10.5, color: MUTED, marginTop: 2 }}>{data.purpose}</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", border: `1px solid ${RULE}`, borderBottom: "none", marginBottom: 10 }}>
                  <div style={{ borderRight: `1px solid ${RULE}` }}>
                    <Meta label="Challan No." value={data.challanNo} />
                    <Meta label="Project / Site Ref." value={data.projectRef} />
                    <Meta label="Dispatch From" value={data.dispatchFrom} />
                    <Meta label="Vehicle No. · Driver" value={vehicle} />
                    <Meta label="E-way Bill No." value={data.ewayBillNo} />
                  </div>
                  <div>
                    <Meta label="Challan Date" value={formatDate(data.challanDate)} />
                    <Meta label="Order / PO Ref." value={data.orderRef} />
                    <Meta label="Dispatched Through" value={data.dispatchedThrough} />
                    <Meta label="Transporter" value={transporter} />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: data.separateBillTo ? "1fr 1fr" : "1fr",
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  <PartyBox party={data.shipTo} title={data.separateBillTo ? "Consignee (Ship To)" : "Consignee (Ship To / Bill To)"} />
                  {data.separateBillTo ? <PartyBox party={data.billTo} title="Buyer (Bill To)" /> : null}
                </div>
              </>
            ) : (
              <div style={{ fontSize: 11, color: MUTED, marginBottom: 8 }}>
                Delivery Challan {data.challanNo.trim() ? `No. ${data.challanNo.trim()}` : ""} dated {formatDate(data.challanDate)} — continued
              </div>
            )}

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  <th style={{ ...th, width: 30, textAlign: "center" }}>#</th>
                  <th style={th}>Description of Goods</th>
                  <th style={{ ...th, width: 80 }}>HSN</th>
                  <th style={{ ...th, width: 90, textAlign: "right" }}>Quantity</th>
                  {data.showValues ? (
                    <>
                      <th style={{ ...th, width: 80, textAlign: "right" }}>Rate</th>
                      <th style={{ ...th, width: 95, textAlign: "right" }}>Value</th>
                    </>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {pageItems.map((item) => {
                  serial += 1;
                  const value = itemValue(item);
                  return (
                    <tr key={item.id}>
                      <td style={{ ...td, textAlign: "center", color: MUTED }}>{serial}</td>
                      <td style={td}>{item.description.trim() || "—"}</td>
                      <td style={td}>{item.hsn.trim() || "—"}</td>
                      <td style={{ ...td, ...num }}>{item.quantity.trim() ? `${item.quantity.trim()} ${item.unit}` : "—"}</td>
                      {data.showValues ? (
                        <>
                          <td style={{ ...td, ...num }}>{parseNumber(item.rate) != null ? money(parseNumber(item.rate) as number) : "—"}</td>
                          <td style={{ ...td, ...num }}>{value != null ? money(value) : "—"}</td>
                        </>
                      ) : null}
                    </tr>
                  );
                })}
                {isLast ? (
                  <tr>
                    <td style={{ ...td, background: SOFT }} />
                    <td style={{ ...td, background: SOFT, fontWeight: 700 }} colSpan={2}>
                      Total — {rows.length} item{rows.length === 1 ? "" : "s"}
                    </td>
                    <td style={{ ...td, ...num, background: SOFT, fontWeight: 700, whiteSpace: "normal" }}>{qtySummary || "—"}</td>
                    {data.showValues ? (
                      <>
                        <td style={{ ...td, background: SOFT }} />
                        <td style={{ ...td, ...num, background: SOFT, fontWeight: 700 }}>{money(totalValue)}</td>
                      </>
                    ) : null}
                  </tr>
                ) : null}
              </tbody>
            </table>

            {isLast ? (
              <>
                {data.showValues && totalValue > 0 ? (
                  <div style={{ fontSize: 10.5, marginTop: 6 }}>
                    <span style={{ color: MUTED }}>Value in words: </span>
                    <strong>Indian Rupees {amountInWords(String(Math.round(totalValue))).replace(/ Rupees only$/, "")} Only</strong>
                    <span style={{ color: MUTED }}> (for transport / e-way bill only)</span>
                  </div>
                ) : null}

                <div style={{ fontSize: 10, lineHeight: 1.55, marginTop: 10, color: "#374151" }}>
                  <div>
                    <strong>Note:</strong> {purposeNote(data.purpose)}
                  </div>
                  {data.remarks.trim() ? (
                    <div style={{ marginTop: 3, whiteSpace: "pre-line" }}>
                      <strong>Remarks:</strong> {data.remarks.trim()}
                    </div>
                  ) : null}
                  <div style={{ marginTop: 3 }}>
                    Please check the material on arrival. Any shortage or damage must be written on this challan before signing.
                  </div>
                </div>

                <div style={{ flex: 1 }} />

                {data.notForSale ? (
                  <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
                    <div
                      style={{
                        border: `3px solid ${NAVY}`,
                        color: NAVY,
                        fontWeight: 800,
                        fontSize: 22,
                        letterSpacing: 4,
                        padding: "8px 34px",
                        borderRadius: 6,
                        textAlign: "center",
                        lineHeight: 1.2,
                      }}
                    >
                      NOT FOR SALE
                      <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: 0.8, marginTop: 2 }}>Movement of goods only</div>
                    </div>
                  </div>
                ) : null}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 16 }}>
                  {[
                    { title: "Received in Good Condition", lines: ["Name, signature, date & stamp"] },
                    { title: `For ${data.company.name}`, lines: [] as string[] },
                  ].map((box) => (
                    <div key={box.title} style={{ border: `1px solid ${RULE}`, display: "flex", flexDirection: "column", minHeight: 108 }}>
                      <div style={{ ...boxLabel, fontSize: 8.5 }}>{box.title}</div>
                      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {box.title.startsWith("For ") && (data.showSeal || data.showSignature) ? (
                          <div style={{ position: "relative", width: 150, height: 92, margin: "4px 0" }}>
                            {data.showSeal ? (
                              <img
                                src={MSS_SEAL_URL}
                                alt="Company seal"
                                style={{ position: "absolute", left: "50%", top: 4, width: 84, height: 84, transform: "translateX(-50%)", objectFit: "contain", opacity: 0.92 }}
                              />
                            ) : null}
                            {data.showSignature ? (
                              <img
                                src={MSS_SIGNATURE_URL}
                                alt="Signature"
                                style={{ position: "absolute", left: "50%", top: 22, width: 128, transform: "translateX(-50%)", objectFit: "contain" }}
                              />
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                      <div style={{ borderTop: `1px solid ${RULE}`, margin: "0 9px", padding: "5px 0 7px", fontSize: 10 }}>
                        {box.lines.filter(Boolean).map((line, index) => (
                          <div key={line} style={{ fontWeight: index === 0 ? 700 : 400, color: index === 0 ? "#111827" : MUTED }}>
                            {line}
                          </div>
                        ))}
                        {box.title.startsWith("For ") ? <div style={{ color: MUTED }}>Authorised Signatory</div> : null}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}
          </SheetPage>
        );
      })}
    </div>
  );
}
