import { rowMatchesClientSearch } from "./search-match";
import {
  getProjectsScopeForProjectType,
  isOurStyleProjectsScope,
  type ProjectsScope,
} from "./projects-config";

/** Canonical Projects table columns (summary tab excluded). */
export const PROJECT_TABLE_HEADERS = [
  "S NO",
  "PROJECT TYPE",
  "VENDOR",
  "NO",
  "UPDATE",
  "NAME",
  "KW",
  "PH",
  "Who's site",
  "BANK",
  "LOCATION",
  "DISCOM",
  "K.NO",
  "MOBILE",
  "GMAIL",
  "GPS / LINK",
  "QUATATION",
  "FINAL DEAL with client",
  "Deal with MSS",
  "Partner commission",
  "LOAN",
  "Cash",
  "File Issue",
  "File login",
  "SUBSIDY",
  "BANK FILE/CASH",
  "WORK STATUS",
  "DISCOM WORK",
  "PAYMENT STATUS",
  "1ST INSTALLMENT",
  "2ND INATALLMENT",
  "CASH TO MSS",
  "Payment with partner",
  "Bank due",
  "CASH DUE FROM CLIENT",
  "Cash due to MSS",
  "Total Due to MSS",
  "Reason for due",
  "TOTAL Payment recieved",
  "Login Date",
  "Final file Ready Or NOT",
  "Quotation prepared",
  "Quotation signed",
  "WCR downloaded",
  "WCR",
  "DCR downloaded",
  "DCR",
  "Invoice downloaded",
  "Invoice",
  "Amount to us",
  "Amount still with askshakti",
  "Total amount",
  "REMARK",
] as const;

/** Partner-only sheet columns — hidden on Our projects; shown on Partner projects. */
export const PARTNER_ONLY_PROJECT_COLUMNS = new Set<string>([
  "Deal with MSS",
  "Partner commission",
  "Payment with partner",
]);

/** Our-projects-only sheet columns — only the five Our registers have them. */
export const OUR_ONLY_PROJECT_COLUMNS = new Set<string>(["Reason for due"]);

/** Partner columns shown on Shripal sites (Our-style table + this one extra). */
export const SHRIPAL_VISIBLE_PARTNER_COLUMNS = new Set<string>(["Payment with partner"]);

/** Shown in the last-column tooltip instead of the main table. */
export const HIDDEN_PROJECT_COLUMNS = new Set<string>([
  "NO",
  "UPDATE",
  "BANK",
  "DISCOM",
  "K.NO",
  "MOBILE",
  "GMAIL",
  "GPS / LINK",
  "File Issue",
  "File login",
  "SUBSIDY",
  "BANK FILE/CASH",
  "DISCOM WORK",
  "PAYMENT STATUS",
  "Login Date",
  "Final file Ready Or NOT",
  "Quotation prepared",
  "Quotation signed",
  "WCR downloaded",
  "WCR",
  "DCR downloaded",
  "DCR",
  "Invoice downloaded",
  "Invoice",
  "Amount to us",
  "Amount still with askshakti",
  "Total amount",
]);

/**
 * Hidden from the main table on Our + Shripal only — duplicates Cash due from client on those registers.
 */
export const OUR_SHRIPAL_HIDDEN_TABLE_COLUMNS = new Set<string>(["Cash due to MSS"]);

export const PROJECT_MORE_COLUMN_HEADER = "MORE";

/** Payment columns — extra emphasis in print / PDF export. */
export const PROJECT_PRINT_HIGHLIGHT_COLUMNS = new Set<string>([
  "Bank due",
  "Cash due to MSS",
  "Total Due to MSS",
]);

export function isProjectPrintHighlightColumn(header: string): boolean {
  return PROJECT_PRINT_HIGHLIGHT_COLUMNS.has(header);
}

/** Omitted from PDF when compact export toggle is off (with MORE column). */
export const PROJECT_PDF_OMIT_COLUMNS = new Set<string>([
  "QUATATION",
  "Partner commission",
  "WORK STATUS",
  "PAYMENT STATUS",
  "REMARK",
]);

export function isProjectPdfOmitColumn(header: string): boolean {
  return PROJECT_PDF_OMIT_COLUMNS.has(header);
}

export const PROJECT_TYPE_COLUMN = "PROJECT TYPE";

export const PROJECT_TYPE_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(PROJECT_TYPE_COLUMN);

export const VENDOR_COLUMN = "VENDOR";

export const VENDOR_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(VENDOR_COLUMN);

export const WHOS_SITE_COLUMN = "Who's site";

export const WHOS_SITE_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(WHOS_SITE_COLUMN);

export const PROJECT_S_NO_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf("S NO");

export const CLIENT_NAME_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf("NAME");
const K_NO_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf("K.NO");
const MOBILE_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf("MOBILE");

export const QUOTATION_PREPARED_COLUMN = "Quotation prepared";

export const QUOTATION_PREPARED_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(QUOTATION_PREPARED_COLUMN);

export const QUOTATION_SIGNED_COLUMN = "Quotation signed";

export const QUOTATION_SIGNED_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(QUOTATION_SIGNED_COLUMN);

/** Sheet yes-flags: YES / Yes / Y / true / 1. */
export function isProjectYesFlag(value: string | undefined | null): boolean {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase();
  return normalized === "yes" || normalized === "y" || normalized === "true" || normalized === "1";
}

/**
 * Our-projects row tint from quotation progress.
 * Signed wins over prepared. Empty / no → null (default striping).
 */
export function getOurProjectsQuotationRowTone(
  row: readonly string[],
): "prepared" | "signed" | null {
  const signed = isProjectYesFlag(row[QUOTATION_SIGNED_COLUMN_INDEX]);
  if (signed) return "signed";
  const prepared = isProjectYesFlag(row[QUOTATION_PREPARED_COLUMN_INDEX]);
  if (prepared) return "prepared";
  return null;
}

/** Yes/No options for Quotation prepared / Quotation signed filters. */
export const QUOTATION_YES_LABEL = "Yes";
export const QUOTATION_NO_LABEL = "No";

export const QUOTATION_FLAG_FILTER_OPTIONS = [QUOTATION_YES_LABEL, QUOTATION_NO_LABEL] as const;

export function quotationFlagFilterLabel(value: string | undefined | null): string {
  return isProjectYesFlag(value) ? QUOTATION_YES_LABEL : QUOTATION_NO_LABEL;
}

export function getDefaultSelectedQuotationFlags(): Set<string> {
  return new Set(QUOTATION_FLAG_FILTER_OPTIONS);
}

export function quotationFlagSelectionMatchesDefault(selected: ReadonlySet<string>): boolean {
  return (
    selected.size === QUOTATION_FLAG_FILTER_OPTIONS.length &&
    QUOTATION_FLAG_FILTER_OPTIONS.every((value) => selected.has(value))
  );
}

/** Empty selection = no rows; otherwise match Yes/No for the column. */
export function filterRowsByQuotationPrepared(
  rows: readonly (readonly string[])[],
  selected: ReadonlySet<string>,
): string[][] {
  if (selected.size === 0) {
    return [];
  }

  return rows
    .filter((row) => selected.has(quotationFlagFilterLabel(row[QUOTATION_PREPARED_COLUMN_INDEX])))
    .map((row) => [...row]);
}

export function filterRowsByQuotationSigned(
  rows: readonly (readonly string[])[],
  selected: ReadonlySet<string>,
): string[][] {
  if (selected.size === 0) {
    return [];
  }

  return rows
    .filter((row) => selected.has(quotationFlagFilterLabel(row[QUOTATION_SIGNED_COLUMN_INDEX])))
    .map((row) => [...row]);
}

export const WORK_STATUS_COLUMN = "WORK STATUS";

export const WORK_STATUS_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(WORK_STATUS_COLUMN);

export const FILE_ISSUE_COLUMN = "File Issue";

export const FILE_ISSUE_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(FILE_ISSUE_COLUMN);

export const TOTAL_DUE_TO_MSS_COLUMN = "Total Due to MSS";

export const TOTAL_DUE_TO_MSS_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(TOTAL_DUE_TO_MSS_COLUMN);

export const TOTAL_PAYMENT_RECEIVED_COLUMN = "TOTAL Payment recieved";

export const TOTAL_PAYMENT_RECEIVED_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(TOTAL_PAYMENT_RECEIVED_COLUMN);

export const CASH_DUE_TO_MSS_COLUMN = "Cash due to MSS";

export const CASH_DUE_TO_MSS_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(CASH_DUE_TO_MSS_COLUMN);

export const CASH_DUE_FROM_CLIENT_COLUMN = "CASH DUE FROM CLIENT";

export const CASH_DUE_FROM_CLIENT_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(CASH_DUE_FROM_CLIENT_COLUMN);

export const BANK_DUE_COLUMN = "Bank due";

export const BANK_DUE_COLUMN_INDEX = PROJECT_TABLE_HEADERS.indexOf(BANK_DUE_COLUMN);

/** Our-projects dues column tint: Bank due = yellow, Cash due from client = purple. */
export function getOurProjectsDueColumnTone(header: string): "bank" | "cash" | null {
  if (header === BANK_DUE_COLUMN) return "bank";
  if (header === CASH_DUE_FROM_CLIENT_COLUMN) return "cash";
  return null;
}

/** Optional non-zero dues filters (empty selection = no dues filter). */
export const DUES_NET_NONZERO_LABEL = "Net due ≠ 0";
export const DUES_CASH_NONZERO_LABEL = "Cash due ≠ 0";
export const DUES_BANK_NONZERO_LABEL = "Bank due ≠ 0";

export const NONZERO_DUES_FILTER_OPTIONS = [
  DUES_NET_NONZERO_LABEL,
  DUES_CASH_NONZERO_LABEL,
  DUES_BANK_NONZERO_LABEL,
] as const;

export type NonzeroDuesFilterOption = (typeof NONZERO_DUES_FILTER_OPTIONS)[number];

/** Column used for the “Cash due ≠ 0” filter — Our/Shripal use Cash due from client. */
export function getCashDueFilterColumnIndex(scope: ProjectsScope): number {
  if (isOurStyleProjectsScope(scope) || scope === "shripal") {
    return CASH_DUE_FROM_CLIENT_COLUMN_INDEX;
  }
  return CASH_DUE_TO_MSS_COLUMN_INDEX;
}

export const EMPTY_WORK_STATUS_LABEL = "Not set";

export const EMPTY_FILE_ISSUE_LABEL = "Not set";

export const EMPTY_WHOS_SITE_LABEL = "Not set";

export function normalizeWhosSite(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : EMPTY_WHOS_SITE_LABEL;
}

export function getWhosSitesFromRows(rows: readonly (readonly string[])[]): string[] {
  return [...new Set(rows.map((row) => normalizeWhosSite(row[WHOS_SITE_COLUMN_INDEX] ?? "")))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function filterRowsByWhosSites(
  rows: readonly (readonly string[])[],
  selectedWhosSites: ReadonlySet<string>,
): string[][] {
  if (selectedWhosSites.size === 0) {
    return [];
  }

  return rows
    .filter((row) => selectedWhosSites.has(normalizeWhosSite(row[WHOS_SITE_COLUMN_INDEX] ?? "")))
    .map((row) => [...row]);
}

/** Sheet value kept unselected in the Work status filter by default. */
const PROJECT_ON_HOLD_WORK_STATUS = "project on hold";

export function normalizeWorkStatus(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : EMPTY_WORK_STATUS_LABEL;
}

export function normalizeFileIssue(value: string): string {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : EMPTY_FILE_ISSUE_LABEL;
}

export function isProjectOnHoldWorkStatus(value: string): boolean {
  return normalizeWorkStatus(value).toLowerCase() === PROJECT_ON_HOLD_WORK_STATUS;
}

/** Default Work status selection: every status except project on HOLD. */
export function getDefaultSelectedWorkStatuses(workStatuses: readonly string[]): Set<string> {
  return new Set(workStatuses.filter((status) => !isProjectOnHoldWorkStatus(status)));
}

export function workStatusSelectionMatchesDefault(
  selectedWorkStatuses: ReadonlySet<string>,
  workStatuses: readonly string[],
): boolean {
  const defaults = getDefaultSelectedWorkStatuses(workStatuses);
  if (selectedWorkStatuses.size !== defaults.size) {
    return false;
  }
  for (const status of defaults) {
    if (!selectedWorkStatuses.has(status)) {
      return false;
    }
  }
  return true;
}

export function getWorkStatusesFromRows(rows: readonly (readonly string[])[]): string[] {
  return [...new Set(rows.map((row) => normalizeWorkStatus(row[WORK_STATUS_COLUMN_INDEX] ?? "")))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function filterRowsByWorkStatuses(
  rows: readonly (readonly string[])[],
  selectedWorkStatuses: ReadonlySet<string>,
): string[][] {
  if (selectedWorkStatuses.size === 0) {
    return [];
  }

  return rows
    .filter((row) => selectedWorkStatuses.has(normalizeWorkStatus(row[WORK_STATUS_COLUMN_INDEX] ?? "")))
    .map((row) => [...row]);
}

export function getFileIssuesFromRows(rows: readonly (readonly string[])[]): string[] {
  return [...new Set(rows.map((row) => normalizeFileIssue(row[FILE_ISSUE_COLUMN_INDEX] ?? "")))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function filterRowsByFileIssues(
  rows: readonly (readonly string[])[],
  selectedFileIssues: ReadonlySet<string>,
): string[][] {
  if (selectedFileIssues.size === 0) {
    return [];
  }

  return rows
    .filter((row) => selectedFileIssues.has(normalizeFileIssue(row[FILE_ISSUE_COLUMN_INDEX] ?? "")))
    .map((row) => [...row]);
}

/** Columns that show a computed total in the summary row (S NO = row count). */
export const PROJECT_TOTAL_COLUMNS = new Set<string>([
  "S NO",
  "QUATATION",
  "FINAL DEAL with client",
  "Deal with MSS",
  "Partner commission",
  "LOAN",
  "Cash",
  "1ST INSTALLMENT",
  "2ND INATALLMENT",
  "CASH TO MSS",
  "Payment with partner",
  "Bank due",
  "CASH DUE FROM CLIENT",
  "Cash due to MSS",
  "Total Due to MSS",
  "TOTAL Payment recieved",
]);

export function parseProjectAmount(value: string): number {
  const cleaned = value.replace(/[₹,\s]/g, "").trim();
  if (!cleaned) {
    return 0;
  }

  const amount = Number(cleaned);
  return Number.isFinite(amount) ? amount : 0;
}

export function formatProjectAmount(total: number): string {
  return total.toLocaleString("en-IN");
}

export function computePartnerCommissionValue(finalDeal: string, dealWithMss: string): string {
  if (!finalDeal.trim() && !dealWithMss.trim()) {
    return "";
  }

  const commission = parseProjectAmount(finalDeal) - parseProjectAmount(dealWithMss);
  return formatProjectAmount(commission);
}

function computeCashDueToMss(totalDueToMss: string, bankDue: string): string {
  if (!totalDueToMss.trim() && !bankDue.trim()) {
    return "";
  }

  const result = parseProjectAmount(totalDueToMss) - parseProjectAmount(bankDue);
  return formatProjectAmount(result);
}

export function computeVisibleColumnTotals(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
  visibleColumnIndices: readonly number[],
): Map<number, string> {
  const totals = new Map<number, string>();

  for (const columnIndex of visibleColumnIndices) {
    const header = headers[columnIndex];
    if (!PROJECT_TOTAL_COLUMNS.has(header)) {
      continue;
    }

    if (header === "S NO") {
      totals.set(columnIndex, String(rows.length));
      continue;
    }

    const sum = rows.reduce((acc, row) => acc + parseProjectAmount(row[columnIndex] ?? ""), 0);
    totals.set(columnIndex, formatProjectAmount(sum));
  }

  return totals;
}

export function getProjectTypesFromRows(rows: readonly (readonly string[])[]): string[] {
  return [...new Set(rows.map((row) => row[PROJECT_TYPE_COLUMN_INDEX]?.trim() ?? "").filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function filterRowsByProjectTypes(
  rows: readonly (readonly string[])[],
  selectedProjectTypes: ReadonlySet<string>,
): string[][] {
  if (selectedProjectTypes.size === 0) {
    return [];
  }

  return rows
    .filter((row) => selectedProjectTypes.has(row[PROJECT_TYPE_COLUMN_INDEX]?.trim() ?? ""))
    .map((row) => [...row]);
}

export function getVendorsFromRows(rows: readonly (readonly string[])[]): string[] {
  return [...new Set(rows.map((row) => row[VENDOR_COLUMN_INDEX]?.trim() ?? "").filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  );
}

export function filterRowsByVendors(
  rows: readonly (readonly string[])[],
  selectedVendors: ReadonlySet<string>,
): string[][] {
  if (selectedVendors.size === 0) {
    return [];
  }

  return rows
    .filter((row) => selectedVendors.has(row[VENDOR_COLUMN_INDEX]?.trim() ?? ""))
    .map((row) => [...row]);
}

export function filterRowsByClientName(
  rows: readonly (readonly string[])[],
  query: string,
): string[][] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return rows.map((row) => [...row]);
  }

  return rows
    .filter((row) =>
      rowMatchesClientSearch(
        normalizedQuery,
        row[CLIENT_NAME_COLUMN_INDEX]?.trim() ?? "",
        [row[K_NO_COLUMN_INDEX] ?? "", row[MOBILE_COLUMN_INDEX] ?? ""],
      ),
    )
    .map((row) => [...row]);
}

export function filterRowsByNonzeroDues(
  rows: readonly (readonly string[])[],
  selected: ReadonlySet<string>,
  scope: ProjectsScope = "partner",
): string[][] {
  if (selected.size === 0) {
    return rows.map((row) => [...row]);
  }

  const cashDueColumnIndex = getCashDueFilterColumnIndex(scope);

  return rows
    .filter((row) => {
      if (selected.has(DUES_NET_NONZERO_LABEL) && parseProjectAmount(row[TOTAL_DUE_TO_MSS_COLUMN_INDEX] ?? "") !== 0) {
        return true;
      }
      if (selected.has(DUES_CASH_NONZERO_LABEL) && parseProjectAmount(row[cashDueColumnIndex] ?? "") !== 0) {
        return true;
      }
      if (selected.has(DUES_BANK_NONZERO_LABEL) && parseProjectAmount(row[BANK_DUE_COLUMN_INDEX] ?? "") !== 0) {
        return true;
      }
      return false;
    })
    .map((row) => [...row]);
}

export function withSequentialSerialNumbers(rows: readonly (readonly string[])[]): string[][] {
  return rows.map((row, index) => {
    const nextRow = [...row];
    nextRow[PROJECT_S_NO_COLUMN_INDEX] = String(index + 1);
    return nextRow;
  });
}

export function filterRowsByProjectsScope(
  rows: readonly (readonly string[])[],
  scope: ProjectsScope,
): string[][] {
  return rows
    .filter((row) => getProjectsScopeForProjectType(row[PROJECT_TYPE_COLUMN_INDEX] ?? "") === scope)
    .map((row) => [...row]);
}

export function isHiddenFromMainProjectTable(header: string, scope: ProjectsScope): boolean {
  if (HIDDEN_PROJECT_COLUMNS.has(header)) {
    return true;
  }
  if ((isOurStyleProjectsScope(scope) || scope === "shripal") && OUR_SHRIPAL_HIDDEN_TABLE_COLUMNS.has(header)) {
    return true;
  }
  return false;
}

export function getVisibleColumnIndices(
  headers: readonly string[],
  scope: ProjectsScope = "partner",
): number[] {
  return headers.flatMap((header, index) => {
    if (isHiddenFromMainProjectTable(header, scope)) {
      return [];
    }
    if (OUR_ONLY_PROJECT_COLUMNS.has(header) && !isOurStyleProjectsScope(scope)) {
      return [];
    }
    if (PARTNER_ONLY_PROJECT_COLUMNS.has(header)) {
      if (scope === "partner" || scope === "ajay" || scope === "satyanarayan" || scope === "rjgreen") {
        return [index];
      }
      if (scope === "shripal" && SHRIPAL_VISIBLE_PARTNER_COLUMNS.has(header)) {
        return [index];
      }
      return [];
    }
    return [index];
  });
}

export function getHiddenProjectFields(
  headers: readonly string[],
  row: readonly string[],
): Array<{ label: string; value: string }> {
  return headers.flatMap((header, index) => {
    if (!HIDDEN_PROJECT_COLUMNS.has(header)) {
      return [];
    }
    return [{ label: header, value: row[index]?.trim() ?? "" }];
  });
}

function normalizeHeaderKey(header: string) {
  return header
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[\u2018\u2019\u201C\u201D"″]/g, "'")
    .toUpperCase();
}

function sheetCell(
  headers: readonly string[],
  row: readonly string[],
  labels: string | readonly string[],
  occurrence = 0,
): string {
  const options = typeof labels === "string" ? [labels] : labels;

  for (const label of options) {
    let seen = 0;
    const target = normalizeHeaderKey(label);

    for (let index = 0; index < headers.length; index += 1) {
      const headerKey = normalizeHeaderKey(headers[index]);
      const isMatch =
        // Some sheets use "LOCATION" for both main location and GPS/link column
        // (e.g. "LOCATION (GPS)"). Match both via prefix when caller asks for LOCATION.
        target === "LOCATION" ? headerKey.startsWith(target) : headerKey === target;

      if (!isMatch) {
        continue;
      }
      if (seen === occurrence) {
        return row[index]?.trim() ?? "";
      }
      seen += 1;
    }
  }

  return "";
}

export function sheetRowHasName(headers: readonly string[], row: readonly string[]): boolean {
  return sheetCell(headers, row, ["NAME", "Client", "CLIENT", "SITE NAME"]).length > 0;
}

function sheetCellGpsLink(headers: readonly string[], row: readonly string[]): string {
  return sheetCell(headers, row, "GPS / LINK") || sheetCell(headers, row, "LOCATION", 1);
}

/**
 * Sheet columns AN–AS were renamed on 17 Nov 2026:
 * Subsidy certificate → WCR, Invoice → DCR, Warranty card → Invoice.
 * A tab still on the old names is read by its old headers (same positions).
 */
const DOCUMENT_COLUMNS_NEW = [
  "WCR downloaded",
  "WCR",
  "DCR downloaded",
  "DCR",
  "Invoice downloaded",
  "Invoice",
] as const;
const DOCUMENT_COLUMNS_OLD = [
  "Subsidy certificate downloaded",
  "Subsidy certificate",
  "Invoice downloaded",
  "Invoice",
  "Warranty card downloaded",
  "Warranty card",
] as const;

function documentColumns(headers: readonly string[], row: readonly string[]): string[] {
  const renamed = headers.some((header) => normalizeHeaderKey(header) === normalizeHeaderKey("WCR"));
  const labels = renamed ? DOCUMENT_COLUMNS_NEW : DOCUMENT_COLUMNS_OLD;
  return labels.map((label) => sheetCell(headers, row, label));
}

export function mapSheetRowToProjectRow(
  headers: string[],
  row: string[],
  projectType: string,
  vendor: string,
): string[] {
  const bankDue = sheetCell(headers, row, ["Bank due", "BANK DUE PAYMENT", "BANK DUE"]);
  const totalDueToMss = sheetCell(headers, row, ["Total Due to MSS", "NET DUE TO MSS", "DUE TO MSS"]);
  const cashDueToMss =
    sheetCell(headers, row, ["Cash due to MSS", "CASH DUE TO MSS"]) ||
    computeCashDueToMss(totalDueToMss, bankDue);

  return [
    projectType,
    vendor,
    sheetCell(headers, row, "NO"),
    sheetCell(headers, row, "UPDATE"),
    sheetCell(headers, row, ["NAME", "Client", "CLIENT", "SITE NAME"]),
    sheetCell(headers, row, "KW"),
    sheetCell(headers, row, "PH"),
    sheetCell(headers, row, ["Who's site", 'Who"s site']),
    sheetCell(headers, row, "BANK"),
    sheetCell(headers, row, ["LOCATION", "Location"], 0),
    sheetCell(headers, row, "DISCOM"),
    sheetCell(headers, row, ["K.NO", "K. NO"]),
    sheetCell(headers, row, "MOBILE"),
    sheetCell(headers, row, "GMAIL"),
    sheetCellGpsLink(headers, row),
    sheetCell(headers, row, ["QUATATION", "QUATATION IN BANK"]),
    sheetCell(headers, row, ["FINAL DEAL with client", "FINAL DEAL", "AMOUNT"]),
    sheetCell(headers, row, "Deal with MSS"),
    computePartnerCommissionValue(
      sheetCell(headers, row, ["FINAL DEAL with client", "FINAL DEAL", "AMOUNT"]),
      sheetCell(headers, row, "Deal with MSS"),
    ),
    sheetCell(headers, row, "LOAN"),
    sheetCell(headers, row, ["Cash", "CASH"]),
    sheetCell(headers, row, ["File Issue", "file Issue", "FILE ISSUE"]),
    sheetCell(headers, row, ["File login", "File Login"]),
    sheetCell(headers, row, "SUBSIDY"),
    sheetCell(headers, row, ["BANK FILE/CASH", "Bank file / Cash"]),
    sheetCell(headers, row, ["WORK STATUS", "Work status"]),
    sheetCell(headers, row, ["DISCOM WORK", "Discom"]),
    sheetCell(headers, row, ["PAYMENT STATUS", "Payment status"]),
    sheetCell(headers, row, ["1ST INSTALLMENT", "1st Installment Amount", "1st Instal Amount"]),
    sheetCell(headers, row, [
      "2ND INATALLMENT",
      "2ND INSTALLMENT",
      "2nd Installment Amount",
      "2nd  Install Amount",
    ]),
    sheetCell(headers, row, ["CASH TO MSS", "CASH TO US"]),
    sheetCell(headers, row, "Payment with partner"),
    bankDue,
    sheetCell(headers, row, ["CASH DUE FROM CLIENT", "CASH DUE", "Cash due"]),
    cashDueToMss,
    totalDueToMss,
    sheetCell(headers, row, ["REASON FOR DUE", "Reason for due", "Reason For Due"]),
    sheetCell(headers, row, [
      "TOTAL Payment recieved",
      "TOTAL PAYMENT RECIVED",
      "TOTAL PAYMENT RECEIVED",
    ]),
    sheetCell(headers, row, "Login Date"),
    sheetCell(headers, row, ["Final file Ready Or NOT", "Final file Ready Or Not"]),
    sheetCell(headers, row, "Quotation prepared"),
    sheetCell(headers, row, "Quotation signed"),
    ...documentColumns(headers, row),
    sheetCell(headers, row, "Amount to us"),
    sheetCell(headers, row, ["Amount still with askshakti", "Amount still with arkshakti"]),
    sheetCell(headers, row, "Total amount"),
    sheetCell(headers, row, "REMARK"),
  ];
}
