import type { DeliveryChallanData } from "../types/delivery-challan";
import { createDeliveryChallanData } from "./delivery-challan-defaults";

/**
 * Challans kept in code (MSS-docs has no database). Each one opens at
 * /delivery-challan/:id; edits in the page are not stored.
 */
export interface SavedDeliveryChallan {
  id: string;
  label: string;
  data: DeliveryChallanData;
}

/** Jodhpur 2GW plant → MSS warehouse, solar panels (50 on RJ37GB1652 unless given). */
function jodhpurToWarehouse(
  challanNo: string,
  challanDate: string,
  ewayBillNo: string,
  vehicleNo?: string,
  panels?: number,
): DeliveryChallanData {
  const base = createDeliveryChallanData();
  return {
    ...base,
    challanNo,
    challanDate,
    ewayBillNo,
    vehicleNo: vehicleNo ?? base.vehicleNo,
    items: panels ? base.items.map((item) => ({ ...item, quantity: String(panels) })) : base.items,
  };
}

export const SAVED_DELIVERY_CHALLANS: readonly SavedDeliveryChallan[] = [
  { id: "001004", label: "Jodhpur 2GW plant → Warehouse", data: jodhpurToWarehouse("001004", "2026-12-22", "167700") },
  { id: "001005", label: "Jodhpur 2GW plant → Warehouse", data: jodhpurToWarehouse("001005", "2026-12-26", "167700") },
  { id: "001006", label: "Jodhpur 2GW plant → Warehouse", data: jodhpurToWarehouse("001006", "2026-12-28", "167700") },
  { id: "001007", label: "Jodhpur 2GW plant → Warehouse", data: jodhpurToWarehouse("001007", "2026-12-31", "167700", "RJ06GD1214", 55) },
  { id: "001008", label: "Jodhpur 2GW plant → Warehouse", data: jodhpurToWarehouse("001008", "2027-01-01", "167700", "RJ14GV7994") },
];

export function getSavedDeliveryChallan(id: string | undefined): SavedDeliveryChallan | undefined {
  return id ? SAVED_DELIVERY_CHALLANS.find((challan) => challan.id === id) : undefined;
}
