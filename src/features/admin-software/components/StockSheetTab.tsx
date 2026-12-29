import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Download, FileSpreadsheet } from "lucide-react";
import sheetUrl from "../content/STOCK_ITEMS_COLUMNS.xlsx?url";

/**
 * The stock items Excel (mahisolarsolution-frontend docs/STOCK_ITEMS_COLUMNS.xlsx, copied by
 * npm run sync:admin-docs) shown as tables: one per sheet. Yellow cells (fill F2DA00) = a required
 * detail that is empty; "NA" = the item doesn't have that field. Header help comes from cell notes.
 */
type Cell = { v: string; yellow: boolean; na: boolean; note?: string; span?: number; hidden?: boolean };
type Sheet = { name: string; rows: Cell[][] };

const YELLOW = "F2DA00";

function readSheets(buf: ArrayBuffer): Sheet[] {
  const wb = XLSX.read(buf, { type: "array", cellStyles: true });
  return wb.SheetNames.map((name) => {
    const ws = wb.Sheets[name];
    const ref = ws["!ref"];
    if (!ref) return { name, rows: [] };
    const range = XLSX.utils.decode_range(ref);
    const rows: Cell[][] = [];
    for (let r = range.s.r; r <= range.e.r; r++) {
      const row: Cell[] = [];
      for (let c = range.s.c; c <= range.e.c; c++) {
        const cell = ws[XLSX.utils.encode_cell({ r, c })] as (XLSX.CellObject & { s?: { fgColor?: { rgb?: string } } }) | undefined;
        const v = cell?.w ?? (cell?.v != null ? String(cell.v) : "");
        const rgb = cell?.s?.fgColor?.rgb ?? "";
        const note = cell?.c?.map((n) => n.t).join("\n");
        row.push({ v, yellow: rgb.toUpperCase().endsWith(YELLOW), na: v === "NA", note });
      }
      rows.push(row);
    }
    // merged cells (Read me): the first cell spans, the others are not drawn
    for (const m of ws["!merges"] ?? []) {
      const first = rows[m.s.r - range.s.r]?.[m.s.c - range.s.c];
      if (!first) continue;
      first.span = m.e.c - m.s.c + 1;
      for (let r = m.s.r; r <= m.e.r; r++)
        for (let c = m.s.c; c <= m.e.c; c++) {
          const x = rows[r - range.s.r]?.[c - range.s.c];
          if (x && x !== first) x.hidden = true;
        }
    }
    // drop trailing empty rows
    while (rows.length && rows[rows.length - 1].every((x) => !x.v)) rows.pop();
    return { name, rows };
  });
}

export function StockSheetTab() {
  const [sheets, setSheets] = useState<Sheet[] | null>(null);
  const [error, setError] = useState("");
  const [active, setActive] = useState("Stock items");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [onlyMissing, setOnlyMissing] = useState(false);

  useEffect(() => {
    fetch(sheetUrl)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((b) => setSheets(readSheets(b)))
      .catch((e: Error) => setError(e.message));
  }, []);

  const sheet = sheets?.find((s) => s.name === active) ?? sheets?.[0];
  const isItems = sheet?.name === "Stock items";
  // Stock items: rows 1–2 are the header (name, Required / Optional); others: row 1
  const headRows = isItems ? 2 : sheet?.name === "Lists" ? 1 : 0;
  const head = sheet?.rows.slice(0, headRows) ?? [];
  const typeCol = isItems ? (head[0]?.findIndex((c) => c.v === "Item type") ?? -1) : -1;
  const types = useMemo(
    () => (isItems && typeCol >= 0 ? [...new Set(sheet!.rows.slice(2).map((r) => r[typeCol]?.v).filter(Boolean))].sort() : []),
    [isItems, typeCol, sheet],
  );
  const body = useMemo(() => {
    const rows = sheet?.rows.slice(headRows) ?? [];
    if (!isItems) return rows;
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!q || r.some((c) => c.v.toLowerCase().includes(q))) &&
        (!type || r[typeCol]?.v === type) &&
        (!onlyMissing || r.some((c) => c.yellow)),
    );
  }, [sheet, headRows, isItems, search, type, typeCol, onlyMissing]);
  const missing = isItems ? (sheet?.rows.slice(2).reduce((n, r) => n + r.filter((c) => c.yellow).length, 0) ?? 0) : 0;
  const extraFrom = isItems ? (head[1]?.findIndex((c) => c.v.includes("· only")) ?? -1) : -1;

  if (error) return <p className="asw-empty">Could not open the stock sheet ({error}). Run npm run sync:admin-docs.</p>;
  if (!sheets) return <p className="asw-empty">Opening the stock sheet…</p>;

  return (
    <section className="asw-tab asw-sheet" data-testid="asw-stock-sheet">
      <div className="asw-sheet-bar">
        <div className="asw-sheet-tabs" role="tablist" aria-label="Sheets">
          {sheets.map((s) => (
            <button
              key={s.name}
              type="button"
              role="tab"
              aria-selected={s.name === sheet?.name}
              className={`asw-segment-btn${s.name === sheet?.name ? " asw-segment-btn--on" : ""}`}
              onClick={() => setActive(s.name)}
            >
              <FileSpreadsheet size={14} aria-hidden /> {s.name}
            </button>
          ))}
        </div>
        <a className="asw-sheet-download" href={sheetUrl} download="STOCK_ITEMS_COLUMNS.xlsx">
          <Download size={14} aria-hidden /> Download Excel
        </a>
      </div>

      {isItems ? (
        <>
          <div className="asw-sheet-filters">
            <input
              type="search"
              placeholder="Search any cell…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search stock items"
            />
            <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Item type">
              <option value="">All item types</option>
              {types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <label className="asw-sheet-check">
              <input type="checkbox" checked={onlyMissing} onChange={(e) => setOnlyMissing(e.target.checked)} /> Only items with missing details
            </label>
          </div>
          <p className="asw-muted asw-small asw-sheet-legend">
            {body.length} of {sheet!.rows.length - 2} items · <span className="asw-sheet-key asw-sheet-key--yellow">yellow</span> = required
            detail missing ({missing}) · <span className="asw-sheet-key asw-sheet-key--na">NA</span> = the item doesn't have this field ·{" "}
            <span className="asw-sheet-key asw-sheet-key--extra">purple</span> headers = fields only some item types have · hover a header for help · the ID column is in the Excel only
          </p>
        </>
      ) : null}

      <div className={`asw-sheet-scroll${isItems ? " asw-sheet-scroll--items" : ""}`}>
        <table className="asw-sheet-table">
          {head.length ? (
            <thead>
              {head.map((row, ri) => (
                <tr key={ri} className={ri === 1 ? "asw-sheet-rule" : undefined}>
                  {row.map((c, ci) => (isItems && ci === 0 ? null : (
                    <th
                      key={ci}
                      title={c.note}
                      className={[
                        ci === 1 && isItems ? "asw-sheet-sticky" : "",
                        extraFrom >= 0 && ci >= extraFrom ? "asw-sheet-extra" : "",
                        ri === 1 && c.yellow ? "asw-sheet-yellow" : "",
                      ].join(" ")}
                    >
                      {c.v}
                    </th>
                  )))}
                </tr>
              ))}
            </thead>
          ) : null}
          <tbody>
            {body.map((row, ri) => (
              <tr key={ri}>
                {row.map((c, ci) => ((isItems && ci === 0) || c.hidden ? null : (
                  <td
                    key={ci}
                    colSpan={c.span}
                    className={[
                      ci === 1 && isItems ? "asw-sheet-sticky" : "",
                      c.yellow ? "asw-sheet-yellow" : "",
                      c.na ? "asw-sheet-na" : "",
                      !isItems && !headRows && ri === 0 ? "asw-sheet-title" : "",
                    ].join(" ")}
                  >
                    {c.v}
                  </td>
                )))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
