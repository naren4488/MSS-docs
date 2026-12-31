import type { ReactNode } from "react";
import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import {
  CHALLAN_ITEM_SUGGESTIONS,
  CHALLAN_PURPOSES,
  CHALLAN_UNITS,
  itemValue,
  newChallanItem,
} from "../lib/delivery-challan-defaults";
import type { ChallanItem, ChallanParty, ChallanPurpose, DeliveryChallanData } from "../types/delivery-challan";

interface DeliveryChallanEditorProps {
  data: DeliveryChallanData;
  onChange: (next: DeliveryChallanData) => void;
}

function AccordionSection({
  title,
  helper,
  children,
  defaultOpen = false,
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

function Toggle({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <div className="toggle-row">
      <span>{label}</span>
      <button className={`toggle ${on ? "on" : ""}`} type="button" onClick={onToggle}>
        <span className="toggle-thumb" />
      </button>
    </div>
  );
}

function PartyFields({ party, onChange }: { party: ChallanParty; onChange: (next: ChallanParty) => void }) {
  const set = <K extends keyof ChallanParty>(key: K, value: ChallanParty[K]) => onChange({ ...party, [key]: value });
  return (
    <div className="field-grid">
      <div className="field full-span">
        <label>Name</label>
        <input value={party.name} placeholder="Customer / site / company name" onChange={(e) => set("name", e.target.value)} />
      </div>
      <div className="field full-span">
        <label>Address</label>
        <textarea rows={2} value={party.address} onChange={(e) => set("address", e.target.value)} />
      </div>
      <div className="field">
        <label>Contact person</label>
        <input value={party.contactPerson} onChange={(e) => set("contactPerson", e.target.value)} />
      </div>
      <div className="field">
        <label>Phone</label>
        <input value={party.phone} onChange={(e) => set("phone", e.target.value)} />
      </div>
      <div className="field">
        <label>GSTIN (optional)</label>
        <input value={party.gstin} onChange={(e) => set("gstin", e.target.value.toUpperCase())} />
      </div>
      <div className="field">
        <label>State (code)</label>
        <input value={party.state} onChange={(e) => set("state", e.target.value)} />
      </div>
    </div>
  );
}

export function DeliveryChallanEditor({ data, onChange }: DeliveryChallanEditorProps) {
  function update<K extends keyof DeliveryChallanData>(key: K, value: DeliveryChallanData[K]) {
    onChange({ ...data, [key]: value });
  }

  function updateItem(id: string, patch: Partial<ChallanItem>) {
    update(
      "items",
      data.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function pickDescription(id: string, description: string) {
    const match = CHALLAN_ITEM_SUGGESTIONS.find((s) => s.description === description);
    const current = data.items.find((item) => item.id === id);
    updateItem(id, {
      description,
      ...(match && current && !current.hsn.trim() ? { hsn: match.hsn, unit: match.unit } : null),
    });
  }

  function moveItem(index: number, delta: number) {
    const next = [...data.items];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    update("items", next);
  }

  return (
    <div className="editor-stack">
      <AccordionSection title="Challan" helper="Number, date and why the material is moving." defaultOpen>
        <div className="field-grid">
          <div className="field">
            <label>Challan number</label>
            <input value={data.challanNo} placeholder="e.g. MSS/DC/2026-27/001" onChange={(e) => update("challanNo", e.target.value)} />
          </div>
          <div className="field">
            <label>Challan date</label>
            <input type="date" value={data.challanDate} onChange={(e) => update("challanDate", e.target.value)} />
          </div>
          <div className="field">
            <label>Purpose</label>
            <select value={data.purpose} onChange={(e) => update("purpose", e.target.value as ChallanPurpose)}>
              {CHALLAN_PURPOSES.map((purpose) => (
                <option key={purpose} value={purpose}>
                  {purpose}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Project / site ref.</label>
            <input value={data.projectRef} placeholder="e.g. project code or site name" onChange={(e) => update("projectRef", e.target.value)} />
          </div>
          <div className="field full-span">
            <label>Order / PO ref. (optional)</label>
            <input value={data.orderRef} onChange={(e) => update("orderRef", e.target.value)} />
          </div>
        </div>
        <Toggle label='Show "NOT FOR SALE" stamp' on={data.notForSale} onToggle={() => update("notForSale", !data.notForSale)} />
        <Toggle label="Put company seal" on={data.showSeal} onToggle={() => update("showSeal", !data.showSeal)} />
        <Toggle label="Put signature" on={data.showSignature} onToggle={() => update("showSignature", !data.showSignature)} />
      </AccordionSection>

      <AccordionSection title="Ship to (consignee)" helper="Where the material is going." defaultOpen>
        <PartyFields party={data.shipTo} onChange={(next) => update("shipTo", next)} />
        <Toggle
          label="Bill to is a different party"
          on={data.separateBillTo}
          onToggle={() => update("separateBillTo", !data.separateBillTo)}
        />
        {data.separateBillTo ? (
          <>
            <p className="helper-text" style={{ marginTop: 8 }}>
              Bill to (buyer) — e.g. the EPC / partner company that owns the order.
            </p>
            <PartyFields party={data.billTo} onChange={(next) => update("billTo", next)} />
          </>
        ) : null}
      </AccordionSection>

      <AccordionSection title="Items" helper="Type an item or pick a common one — HSN and unit fill in for known items." defaultOpen>
        <datalist id="challan-item-suggestions">
          {CHALLAN_ITEM_SUGGESTIONS.map((s) => (
            <option key={s.description} value={s.description} />
          ))}
        </datalist>
        <Toggle label="Show rate & value (needed for e-way bill)" on={data.showValues} onToggle={() => update("showValues", !data.showValues)} />
        <div style={{ display: "grid", gap: 10, marginTop: 10 }}>
          {data.items.map((item, index) => {
            const value = itemValue(item);
            return (
              <div key={item.id} style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <strong style={{ fontSize: 13 }}>Item {index + 1}</strong>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="ghost-button" type="button" title="Move up" onClick={() => moveItem(index, -1)} disabled={index === 0}>
                      <ArrowUp size={14} />
                    </button>
                    <button
                      className="ghost-button"
                      type="button"
                      title="Move down"
                      onClick={() => moveItem(index, 1)}
                      disabled={index === data.items.length - 1}
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      className="ghost-button"
                      type="button"
                      title="Remove"
                      onClick={() =>
                        update("items", data.items.length > 1 ? data.items.filter((row) => row.id !== item.id) : [newChallanItem()])
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="field-grid">
                  <div className="field full-span">
                    <label>Description</label>
                    <input
                      list="challan-item-suggestions"
                      value={item.description}
                      placeholder="e.g. 3.5C x 50 sq mm Alu Armoured Cable Polycab"
                      onChange={(e) => pickDescription(item.id, e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>HSN</label>
                    <input value={item.hsn} onChange={(e) => updateItem(item.id, { hsn: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>Quantity</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      <input
                        inputMode="decimal"
                        style={{ flex: 1, minWidth: 0 }}
                        value={item.quantity}
                        onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                      />
                      <select style={{ width: 90 }} value={item.unit} onChange={(e) => updateItem(item.id, { unit: e.target.value })}>
                        {CHALLAN_UNITS.map((unit) => (
                          <option key={unit} value={unit}>
                            {unit}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {data.showValues ? (
                    <div className="field">
                      <label>Rate (₹ per {item.unit}){value != null ? ` — value ₹${value.toLocaleString("en-IN")}` : ""}</label>
                      <input inputMode="decimal" value={item.rate} onChange={(e) => updateItem(item.id, { rate: e.target.value })} />
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <button className="ghost-button" type="button" style={{ marginTop: 10 }} onClick={() => update("items", [...data.items, newChallanItem()])}>
          <Plus size={16} /> Add item
        </button>
      </AccordionSection>

      <AccordionSection title="Dispatch & transport" helper="How the material travels. Leave blank what you don't have.">
        <div className="field-grid">
          <div className="field">
            <label>Dispatch from</label>
            <input value={data.dispatchFrom} onChange={(e) => update("dispatchFrom", e.target.value)} />
          </div>
          <div className="field">
            <label>Dispatched through</label>
            <input value={data.dispatchedThrough} onChange={(e) => update("dispatchedThrough", e.target.value)} />
          </div>
          <div className="field">
            <label>Vehicle number</label>
            <input value={data.vehicleNo} placeholder="e.g. RJ14 GA 1234" onChange={(e) => update("vehicleNo", e.target.value.toUpperCase())} />
          </div>
          <div className="field">
            <label>Driver name</label>
            <input value={data.driverName} onChange={(e) => update("driverName", e.target.value)} />
          </div>
          <div className="field">
            <label>Driver phone</label>
            <input value={data.driverPhone} onChange={(e) => update("driverPhone", e.target.value)} />
          </div>
          <div className="field">
            <label>Transporter name</label>
            <input value={data.transporterName} onChange={(e) => update("transporterName", e.target.value)} />
          </div>
          <div className="field">
            <label>Transporter GSTIN</label>
            <input value={data.transporterGstin} onChange={(e) => update("transporterGstin", e.target.value.toUpperCase())} />
          </div>
          <div className="field">
            <label>E-way bill number</label>
            <input value={data.ewayBillNo} onChange={(e) => update("ewayBillNo", e.target.value)} />
          </div>
        </div>
      </AccordionSection>

      <AccordionSection title="Remarks">
        <div className="field-grid">
          <div className="field full-span">
            <label>Remarks (optional)</label>
            <textarea rows={2} value={data.remarks} onChange={(e) => update("remarks", e.target.value)} />
          </div>
        </div>
      </AccordionSection>
    </div>
  );
}
