import { useMemo, useState } from "react";
import { useBeforeUnload, useNavigate, useParams } from "react-router-dom";
import { MakerStickyTopbar } from "@/components/MakerStickyTopbar";
import { documentDownloadName } from "@/lib/document-filename";
import { ask } from "@/lib/confirm-dialog";
import { DeliveryChallanEditor } from "../components/DeliveryChallanEditor";
import { DeliveryChallanPreview } from "../components/DeliveryChallanPreview";
import { createDeliveryChallanData } from "../lib/delivery-challan-defaults";
import { getSavedDeliveryChallan } from "../lib/saved-delivery-challans";
import type { DeliveryChallanData } from "../types/delivery-challan";

export function DeliveryChallanMaker() {
  const navigate = useNavigate();
  const { id } = useParams();
  const startData = () => {
    const saved = getSavedDeliveryChallan(id);
    return saved ? { ...saved.data, items: saved.data.items.map((item) => ({ ...item })) } : createDeliveryChallanData();
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialData = useMemo(startData, [id]);
  const [data, setData] = useState<DeliveryChallanData>(initialData);
  const [viewMode, setViewMode] = useState<"split" | "editor" | "preview">("split");
  const [savedSnapshot, setSavedSnapshot] = useState(JSON.stringify(initialData));
  const isDirty = JSON.stringify(data) !== savedSnapshot;

  useBeforeUnload(
    (event) => {
      if (isDirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    },
    { capture: true },
  );

  async function handleSaveAsPdf() {
    const previousTitle = document.title;
    const subject = [data.challanNo.trim(), data.shipTo.name.trim()].filter(Boolean).join(" ");
    document.title = documentDownloadName(subject, "Delivery Challan");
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

  async function handleBack() {
    if (isDirty && !(await ask("You have unsaved changes. Go back anyway?"))) return;
    navigate("/delivery-challans");
  }

  async function handleReset() {
    if (!(await ask("Reset this challan? Your edits will be lost."))) return;
    const next = startData();
    setData(next);
    setSavedSnapshot(JSON.stringify(next));
  }

  return (
    <div className="page-shell page-shell--maker page-shell--maker-agreement">
      <MakerStickyTopbar
        isDirty={isDirty}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onBack={handleBack}
        onReset={handleReset}
        onSaveAsPdf={() => void handleSaveAsPdf()}
      />

      <div className={`layout-grid ${viewMode === "editor" ? "editor-only-grid" : viewMode === "preview" ? "preview-only-grid" : ""}`}>
        {viewMode !== "preview" ? (
          <section className="content-card editor-shell no-print">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Delivery Challan</p>
                <h2>Material movement</h2>
              </div>
              <p className="muted-text">Fill where it goes, the items and the vehicle. Long lists flow onto more pages.</p>
            </div>
            <DeliveryChallanEditor data={data} onChange={setData} />
          </section>
        ) : null}

        <section className={`content-card preview-shell ${viewMode === "editor" ? "preview-shell--offscreen-screen" : ""}`}>
          <div className="panel-header no-print">
            <div>
              <p className="eyebrow">Preview</p>
              <h2>Delivery Challan</h2>
            </div>
            <p className="muted-text">Save as PDF uses your browser — same layout as below.</p>
          </div>
          <div className="preview-a4-viewport">
            <DeliveryChallanPreview data={data} />
          </div>
        </section>
      </div>
    </div>
  );
}
