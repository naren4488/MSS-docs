import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ClipboardCheck, FileSpreadsheet, LayoutGrid, MonitorCog } from "lucide-react";
import { StatusTab } from "../components/StatusTab";
import { TestingTab } from "../components/TestingTab";
import { StockSheetTab } from "../components/StockSheetTab";
import { buildStatusDoc, buildTestingDoc } from "../lib/doc-models";
import "../admin-software.css";

type TabKey = "status" | "testing" | "stock";

export function AdminSoftwarePage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get("tab");
  const tab: TabKey = raw === "testing" || raw === "stock" ? raw : "status";
  const statusDoc = useMemo(() => buildStatusDoc(), []);
  const testingDoc = useMemo(() => buildTestingDoc(), []);

  const select = (next: TabKey) => {
    const nextParams = new URLSearchParams(params);
    if (next === "status") nextParams.delete("tab");
    else nextParams.set("tab", next);
    setParams(nextParams, { replace: true });
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="page-shell page-shell--mss-sites asw-root">
      <div className="mss-sites-toolbar no-print">
        <div className="maker-heading">
          <p className="eyebrow">
            <MonitorCog size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }} />
            Admin Software
          </p>
          <h1>Admin Software</h1>
          <p className="muted-text" style={{ marginBottom: 0 }}>
            Where the Mahi Solar admin app stands: every module and its review, what to test, and the stock items sheet.
          </p>
        </div>
      </div>

      <div className="mss-sites-scope-tabs no-print" role="tablist" aria-label="Admin software">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "status"}
          className={`mss-sites-scope-tab${tab === "status" ? " mss-sites-scope-tab--active" : ""}`}
          onClick={() => select("status")}
        >
          <LayoutGrid size={16} aria-hidden />
          Project status
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "testing"}
          className={`mss-sites-scope-tab${tab === "testing" ? " mss-sites-scope-tab--active" : ""}`}
          onClick={() => select("testing")}
        >
          <ClipboardCheck size={16} aria-hidden />
          Testing report
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "stock"}
          className={`mss-sites-scope-tab${tab === "stock" ? " mss-sites-scope-tab--active" : ""}`}
          onClick={() => select("stock")}
        >
          <FileSpreadsheet size={16} aria-hidden />
          Stock items
        </button>
      </div>

      {tab === "status" ? <StatusTab doc={statusDoc} /> : tab === "testing" ? <TestingTab doc={testingDoc} /> : <StockSheetTab />}
    </div>
  );
}
