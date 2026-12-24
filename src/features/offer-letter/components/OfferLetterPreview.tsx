import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import {
  FOLLOWING_PAGE_CAPACITY,
  HEADER_HEIGHT,
  PAGE_HEIGHT,
  PAGE_NUMBER_FOOTER_HEIGHT,
  PAGE_SIDE_PADDING,
  PAGE_TOP_BOTTOM_PADDING,
  PAGE_WIDTH,
} from "../constants/sheet-layout";
import { CompanyLogo, LETTERHEAD_LOGO_WRAP } from "@/components/CompanyLogo";
import { JOINING_DOCUMENTS, STANDARD_LEAVE_POLICY, STANDARD_WORKING_HOURS } from "../lib/offer-letter-defaults";
import { filledValue, formatCurrency, formatDate } from "../lib/offer-letter-formatters";
import { renderRichText } from "../lib/offer-letter-parser";
import type { OfferLetterData, OfferLetterTerm } from "../types/offer-letter";

interface OfferLetterPreviewProps {
  data: OfferLetterData;
}

interface PreviewBlock {
  key: string;
  estimate: number;
  node: ReactNode;
  keepWithNext?: boolean;
  /** Always start this block on a fresh page. */
  pageBreakBefore?: boolean;
}

/** Small cushion so minor measure/render drift never clips the last line on a page. */
const PAGINATION_BLOCK_BUFFER = 4;

const pageBodyStyle: CSSProperties = {
  padding: `${PAGE_TOP_BOTTOM_PADDING}px ${PAGE_SIDE_PADDING}px`,
};

const headingStyle: CSSProperties = {
  fontSize: 16,
  fontWeight: 700,
  letterSpacing: 1,
  margin: "0 0 14px",
  color: "#152036",
};

const separatorStyle: CSSProperties = {
  border: "none",
  borderTop: "1px solid #e5e7eb",
  margin: "18px 0",
};

function estimateTextLines(text: string, charsPerLine: number) {
  return Math.max(1, Math.ceil((text || "").trim().length / charsPerLine));
}

function estimateRichTextHeight(text: string) {
  return text.split("\n").reduce((total, rawLine) => {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      return total + 10;
    }

    if (line.match(/^\s*-\s+/)) {
      return total + estimateTextLines(line.replace(/^\s*-\s+/, ""), 58) * 22;
    }

    return total + estimateTextLines(line, 72) * 22;
  }, 0);
}

function splitTermContent(content: string, maxEstimate = 320): string[] {
  const trimmed = content.trim();
  if (!trimmed) {
    return [""];
  }

  if (estimateRichTextHeight(trimmed) <= maxEstimate) {
    return [trimmed];
  }

  const chunks: string[] = [];
  let current = "";

  for (const line of trimmed.split("\n")) {
    const candidate = current ? `${current}\n${line}` : line;
    if (current && estimateRichTextHeight(candidate) > maxEstimate) {
      chunks.push(current);
      current = line;
    } else {
      current = candidate;
    }
  }

  if (current) {
    chunks.push(current);
  }

  return chunks.length ? chunks : [trimmed];
}

export function Header({ data }: { data: OfferLetterData }) {
  return (
    <div
      style={{
        background: "#ffffff",
        textAlign: "center",
        borderBottom: "2px solid #e5e7eb",
        padding: "24px 0 18px",
        overflow: "visible",
      }}
    >
      {data.company.logoUrl ? (
        <div style={LETTERHEAD_LOGO_WRAP}>
          <CompanyLogo alt="Company logo" src={data.company.logoUrl} />
        </div>
      ) : null}
      <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>
        {filledValue(data.company.name)}
      </div>
      <div style={{ fontSize: 10, marginTop: 8 }}>{filledValue(data.company.address)}</div>
      <div style={{ fontSize: 10, marginTop: 4 }}>
        {[data.company.phone, data.company.email, data.company.website].filter(Boolean).join(" | ") ||
          filledValue("")}
      </div>
      {data.company.cin || data.company.gst ? (
        <div style={{ fontSize: 9.5, marginTop: 4 }}>
          {[data.company.cin ? `CIN: ${data.company.cin}` : "", data.company.gst ? `GST: ${data.company.gst}` : ""]
            .filter(Boolean)
            .join(" | ")}
        </div>
      ) : null}
    </div>
  );
}

export function Page({
  children,
  data,
  pageIndex,
  pageCount,
}: {
  children: ReactNode;
  data: OfferLetterData;
  pageIndex: number;
  pageCount: number;
}) {
  const showHeader = pageIndex === 0;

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
      {showHeader ? <Header data={data} /> : null}
      <div
        style={{
          ...pageBodyStyle,
          flex: 1,
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        {children}
      </div>
      {data.showPageNumbers ? (
        <div
          style={{
            position: "absolute",
            right: PAGE_SIDE_PADDING,
            bottom: 16,
            fontSize: 10,
            color: "#6b7280",
          }}
        >
          Page {pageIndex + 1} of {pageCount}
        </div>
      ) : null}
    </div>
  );
}

function bulletItemBlocks(
  items: string[],
  keyPrefix: string,
  options: { listStyleType?: string; bottomGap?: number } = {},
): PreviewBlock[] {
  const { listStyleType, bottomGap = 12 } = options;
  return items.map((item, index) => {
    const isLast = index === items.length - 1;
    return {
      key: `${keyPrefix}-${index}`,
      estimate: 12 + estimateTextLines(item, 58) * 22,
      node: (
        <ul
          style={{
            margin: isLast ? `0 0 ${bottomGap}px` : 0,
            paddingLeft: 22,
            lineHeight: 1.8,
            ...(listStyleType ? { listStyleType } : null),
          }}
        >
          <li style={{ marginBottom: 6 }}>{filledValue(item)}</li>
        </ul>
      ),
    };
  });
}

function createTermBlocks(term: OfferLetterTerm, index: number, total: number): PreviewBlock[] {
  const blocks: PreviewBlock[] = [
    {
      key: `${term.id}-title`,
      estimate: 34,
      keepWithNext: true,
      node: (
        <h3 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700 }}>
          {index + 1}. {filledValue(term.title)}
        </h3>
      ),
    },
  ];

  splitTermContent(term.content).forEach((chunk, chunkIndex) => {
    blocks.push({
      key: `${term.id}-chunk-${chunkIndex}`,
      estimate: estimateRichTextHeight(chunk) + 8,
      node: <div>{renderRichText(chunk, `${term.id}-${chunkIndex}`)}</div>,
    });
  });

  if (index < total - 1) {
    blocks.push({
      key: `${term.id}-separator`,
      estimate: 20,
      node: <hr style={separatorStyle} />,
    });
  }

  return blocks;
}

function createOfferLetterBlocks(data: OfferLetterData, signatory: string): PreviewBlock[] {
  const blocks: PreviewBlock[] = [
    {
      key: "title",
      estimate: 60,
      node: (
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 3 }}>OFFER LETTER</div>
          {data.referenceNo.trim() || data.issuanceDate ? (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginTop: 10, color: "#374151" }}>
              <span>{data.referenceNo.trim() ? `Ref. No.: ${data.referenceNo.trim()}` : ""}</span>
              <span>Date: {formatDate(data.issuanceDate)}</span>
            </div>
          ) : null}
        </div>
      ),
    },
    {
      key: "to-block",
      estimate: 90 + estimateTextLines(data.employeeAddress, 62) * 18,
      node: (
        <div style={{ marginBottom: 16, lineHeight: 1.7 }}>
          <p style={{ margin: "0 0 4px" }}>To,</p>
          <p style={{ margin: data.employeeAddress?.trim() ? "0 0 4px" : 0, fontWeight: 700 }}>{filledValue(data.employeeName)}</p>
          {data.employeeAddress?.trim() ? (
            <p style={{ margin: 0, whiteSpace: "pre-line" }}>{data.employeeAddress}</p>
          ) : null}
        </div>
      ),
    },
    {
      key: "subject",
      estimate: 42,
      node: (
        <p style={{ margin: "0 0 14px", lineHeight: 1.7 }}>
          <strong>Subject:</strong> Offer of Appointment — <strong>{filledValue(data.role)}</strong>
        </p>
      ),
    },
    {
      key: "dear",
      estimate: 40,
      node: (
        <p style={{ margin: "0 0 14px", lineHeight: 1.7 }}>
          Dear <strong>{filledValue(data.employeeName)}</strong>,
        </p>
      ),
    },
    {
      key: "intro",
      estimate: 70 + estimateTextLines(data.role + data.company.name + data.employmentType, 52) * 10,
      node: (
        <p style={{ margin: "0 0 14px", lineHeight: 1.8 }}>
          {filledValue(data.company.name)} is pleased to offer you the position of <strong>{filledValue(data.role)}</strong>{" "}
          with our organization on a <strong>{filledValue(data.employmentType)}</strong> basis. This Offer Letter,
          together with applicable Company policies, sets out the key terms of your employment.
        </p>
      ),
    },
    {
      key: "details",
      estimate: 190,
      node: (
        <div style={{ marginBottom: 14, lineHeight: 1.8 }}>
          {data.employeeId.trim() ? (
            <p style={{ margin: "0 0 4px" }}>
              <strong>Employee ID:</strong> {data.employeeId.trim()}
            </p>
          ) : null}
          <p style={{ margin: "0 0 4px" }}>
            <strong>Date of Issuance:</strong> {formatDate(data.issuanceDate)}
          </p>
          <p style={{ margin: "0 0 4px" }}>
            <strong>Date of Joining:</strong> {formatDate(data.dateOfJoining)}
          </p>
          <p style={{ margin: "0 0 4px" }}>
            <strong>Employment Type:</strong> {filledValue(data.employmentType)}
          </p>
          {data.location ? (
            <p style={{ margin: "0 0 4px" }}>
              <strong>Location:</strong> {filledValue(data.location)}
            </p>
          ) : null}
          <p style={{ margin: "0 0 4px" }}>
            <strong>Monthly Salary (in-hand):</strong> {formatCurrency(data.monthlySalary)}
          </p>
          <p style={{ margin: "0 0 4px" }}>
            <strong>Working Hours:</strong> {data.standardLeave ? STANDARD_WORKING_HOURS : filledValue(data.workingHours)}
          </p>
          <p style={{ margin: "0 0 4px" }}>
            <strong>Reporting To:</strong> {filledValue(data.reportingTo)}
          </p>
          <p style={{ margin: 0 }}>
            <strong>Offer Valid Till:</strong> {formatDate(offerValidTill(data.issuanceDate, data.offerValidityDays || 15))}
          </p>
        </div>
      ),
    },
    {
      key: "salary-notes-heading",
      estimate: 28,
      keepWithNext: true,
      node: <p style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 700 }}>Compensation notes</p>,
    },
    ...bulletItemBlocks(data.salaryNotes, "salary-note", { bottomGap: 14 }),
    {
      key: "validity",
      estimate: 56,
      node: (
        <p style={{ margin: "0 0 18px", color: "#6b7280", fontStyle: "italic", lineHeight: 1.7 }}>
          This offer is valid for <strong>{data.offerValidityDays || 15} days</strong> from the date of issuance. Kindly
          confirm your acceptance within this period.
        </p>
      ),
    },
    {
      key: "pre-separator",
      estimate: 20,
      node: <hr style={separatorStyle} />,
    },
    {
      key: "role-heading",
      estimate: 34,
      keepWithNext: true,
      node: <h2 style={headingStyle}>ROLE & RESPONSIBILITIES</h2>,
    },
    {
      key: "role-overview",
      estimate: 26 + estimateTextLines(data.roleOverview, 72) * 22,
      keepWithNext: true,
      node: <div>{renderRichText(data.roleOverview, "role-overview")}</div>,
    },
    ...bulletItemBlocks(data.responsibilityPoints, "responsibility-point"),
    {
      key: "closing-line",
      estimate: 58,
      node: (
        <p style={{ margin: "0 0 20px", lineHeight: 1.8 }}>
          We look forward to having you as part of the team and hope for a successful and mutually rewarding association.
        </p>
      ),
    },
    {
      key: "signature-block",
      estimate: 150,
      node: (
        <div style={{ marginTop: 8, marginBottom: 4 }}>
          <p style={{ margin: "0 0 16px", lineHeight: 1.7 }}>Warm regards,</p>
          <p style={{ margin: "0 0 4px", fontWeight: 700 }}>{signatory}</p>
          {data.company.founderTitle ? <p style={{ margin: "0 0 4px" }}>{data.company.founderTitle}</p> : null}
          <p style={{ margin: "0 0 4px" }}>{filledValue(data.company.name)}</p>
          {[data.company.phone, data.company.email, data.company.website]
            .filter(Boolean)
            .map((line, index) => (
              <p key={`signature-contact-${index}`} style={{ margin: "0 0 4px" }}>
                {line}
              </p>
            ))}
        </div>
      ),
    },
    {
      key: "policies-heading",
      estimate: 34,
      pageBreakBefore: true,
      keepWithNext: true,
      node: <h2 style={headingStyle}>COMPANY POLICIES & BENEFITS</h2>,
    },
  ];

  const policySections = [
    { title: "Leave Policy", items: data.standardLeave ? STANDARD_LEAVE_POLICY : data.leavePolicy },
    { title: "Other Benefits", items: data.otherBenefits },
  ];

  policySections.forEach((section, index) => {
    blocks.push({
      key: `policy-${section.title}`,
      estimate: 46 + section.items.reduce((sum, item) => sum + estimateTextLines(item, 64) * 22, 0),
      keepWithNext: index === 0,
      node: (
        <div>
          <h3 style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 700 }}>{section.title}</h3>
          <ul style={{ margin: "0 0 14px", paddingLeft: 20, lineHeight: 1.8 }}>
            {section.items.map((item, itemIndex) => (
              <li key={`${section.title}-${itemIndex}`}>{filledValue(item)}</li>
            ))}
          </ul>
          {index < policySections.length - 1 ? <hr style={separatorStyle} /> : null}
        </div>
      ),
    });
  });

  blocks.push(
    {
      key: "terms-separator",
      estimate: 20,
      node: <hr style={separatorStyle} />,
    },
    {
      key: "terms-heading",
      estimate: 34,
      keepWithNext: true,
      node: <h2 style={headingStyle}>TERMS AND CONDITIONS</h2>,
    },
  );

  data.terms.forEach((term, index) => {
    blocks.push(...createTermBlocks(term, index, data.terms.length));
  });

  if (data.showAcceptance) {
    blocks.push(
      {
        key: "acceptance-separator",
        estimate: 20,
        node: <hr style={separatorStyle} />,
      },
      {
        key: "acceptance-heading",
        estimate: 34,
        keepWithNext: true,
        node: <h2 style={headingStyle}>ACCEPTANCE</h2>,
      },
      {
        key: "acceptance-text",
        estimate: 100,
        node: (
          <p style={{ margin: "0 0 22px", lineHeight: 1.8 }}>
            I, <strong>{filledValue(data.employeeName)}</strong>, hereby acknowledge that I have read and understood the
            contents of this offer letter, and accept the offer for the role of <strong>{filledValue(data.role)}</strong>{" "}
            with <strong>{filledValue(data.company.name)}</strong>, with effect from{" "}
            <strong>{formatDate(data.dateOfJoining)}</strong>. I agree to abide by the terms and conditions stated herein
            and the applicable Company policies.
          </p>
        ),
      },
      {
        key: "acceptance-signatures",
        estimate: 160,
        node: (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 36, marginTop: 12 }}>
            <div>
              <p style={{ margin: "0 0 28px", fontSize: 12, fontWeight: 700 }}>For the Employee</p>
              <div style={{ borderTop: "1px solid #111827", paddingTop: 8, marginBottom: 18 }}>Signature</div>
              <div style={{ borderTop: "1px solid #111827", paddingTop: 8 }}>Date</div>
            </div>
            <div>
              <p style={{ margin: "0 0 28px", fontSize: 12, fontWeight: 700 }}>For the Company</p>
              <div style={{ borderTop: "1px solid #111827", paddingTop: 8, marginBottom: 8 }}>Authorized Signatory</div>
              <p style={{ margin: "0 0 4px", fontSize: 12 }}>{signatory}</p>
              {data.company.founderTitle ? (
                <p style={{ margin: "0 0 18px", fontSize: 12 }}>{data.company.founderTitle}</p>
              ) : (
                <div style={{ height: 18 }} />
              )}
              <div style={{ borderTop: "1px solid #111827", paddingTop: 8 }}>Date</div>
            </div>
          </div>
        ),
      },
    );
  }

  blocks.push(
    {
      key: "annexure-separator",
      estimate: 20,
      node: <hr style={separatorStyle} />,
    },
    {
      key: "annexure-heading",
      estimate: 34,
      keepWithNext: true,
      node: <h2 style={headingStyle}>ANNEXURE A — DOCUMENTS TO SUBMIT BEFORE JOINING</h2>,
    },
    ...bulletItemBlocks(JOINING_DOCUMENTS, "joining-document"),
  );

  return blocks;
}

/** Issuance date + validity days, as an ISO date (empty if the issue date is missing). */
function offerValidTill(issuanceDate: string, days: number): string {
  const start = new Date(issuanceDate);
  if (!issuanceDate || Number.isNaN(start.getTime())) return "";
  start.setDate(start.getDate() + days);
  return start.toISOString().slice(0, 10);
}

function blockHeight(heights: Record<string, number>, block: PreviewBlock) {
  return (heights[block.key] ?? block.estimate) + PAGINATION_BLOCK_BUFFER;
}

function paginateBlocks(blocks: PreviewBlock[], heights: Record<string, number>, firstCapacity: number, nextCapacity: number) {
  const pages: PreviewBlock[][] = [];
  let currentPage: PreviewBlock[] = [];
  let pageUsed = 0;
  let pageLimit = firstCapacity;

  for (const block of blocks) {
    const height = blockHeight(heights, block);

    if (block.pageBreakBefore && currentPage.length > 0) {
      pages.push(currentPage);
      currentPage = [];
      pageUsed = 0;
      pageLimit = nextCapacity;
    }

    if (currentPage.length > 0 && pageUsed + height > pageLimit) {
      const carryOver: PreviewBlock[] = [];
      while (currentPage.length > 0 && currentPage[currentPage.length - 1].keepWithNext) {
        carryOver.unshift(currentPage.pop() as PreviewBlock);
      }

      if (currentPage.length > 0) {
        pages.push(currentPage);
      }

      currentPage = carryOver;
      pageUsed = carryOver.reduce((sum, item) => sum + blockHeight(heights, item), 0);
      pageLimit = nextCapacity;
    }

    currentPage.push(block);
    pageUsed += height;
  }

  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  return pages;
}

export function OfferLetterPreview({ data }: OfferLetterPreviewProps) {
  const signatory = filledValue(data.signatoryName || data.company.founderName);
  const allBlocks = useMemo(() => createOfferLetterBlocks(data, signatory), [data, signatory]);
  const measureRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const headerMeasureRef = useRef<HTMLDivElement | null>(null);
  const [blockHeights, setBlockHeights] = useState<Record<string, number>>({});
  const [measuredHeaderHeight, setMeasuredHeaderHeight] = useState(HEADER_HEIGHT);

  useLayoutEffect(() => {
    const nextHeights = Object.fromEntries(
      allBlocks.map((block) => [block.key, Math.ceil(measureRefs.current[block.key]?.offsetHeight ?? block.estimate)]),
    );

    const changed = allBlocks.some((block) => nextHeights[block.key] !== blockHeights[block.key]);
    if (changed) {
      setBlockHeights(nextHeights);
    }
  }, [allBlocks, blockHeights]);

  useLayoutEffect(() => {
    const nextHeaderHeight = Math.ceil(headerMeasureRef.current?.offsetHeight ?? HEADER_HEIGHT);
    if (nextHeaderHeight !== measuredHeaderHeight) {
      setMeasuredHeaderHeight(nextHeaderHeight);
    }
  }, [data.company, measuredHeaderHeight]);

  const footerReserve = data.showPageNumbers ? PAGE_NUMBER_FOOTER_HEIGHT : 0;
  const firstCapacity = PAGE_HEIGHT - measuredHeaderHeight - PAGE_TOP_BOTTOM_PADDING * 2 - footerReserve;
  const followingCapacity = FOLLOWING_PAGE_CAPACITY - footerReserve;

  const pages = useMemo(
    () => paginateBlocks(allBlocks, blockHeights, firstCapacity, followingCapacity),
    [allBlocks, blockHeights, firstCapacity, followingCapacity],
  );

  return (
    <>
      <div
        aria-hidden="true"
        className="offer-letter-measure-layer no-print"
        style={{
          position: "absolute",
          left: -99999,
          top: 0,
          width: PAGE_WIDTH - PAGE_SIDE_PADDING * 2,
          visibility: "hidden",
          pointerEvents: "none",
        }}
      >
        <div ref={headerMeasureRef}>
          <Header data={data} />
        </div>
        {allBlocks.map((block) => (
          <div
            key={`measure-${block.key}`}
            ref={(node) => {
              measureRefs.current[block.key] = node;
            }}
            style={{ width: "100%", display: "flow-root" }}
          >
            {block.node}
          </div>
        ))}
      </div>

      <div
        id="offer-letter-preview"
        style={{
          width: PAGE_WIDTH,
          display: "grid",
          gap: 28,
          overflow: "visible",
        }}
      >
        {pages.map((pageBlocks, pageIndex) => (
          <Page data={data} key={`offer-letter-page-${pageIndex + 1}`} pageIndex={pageIndex} pageCount={pages.length}>
            {pageBlocks.map((block) => (
              <div key={block.key} style={{ display: "flow-root" }}>
                {block.node}
              </div>
            ))}
          </Page>
        ))}
      </div>
    </>
  );
}
