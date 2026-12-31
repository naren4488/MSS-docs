import { MSS_LOGO_URL } from "@/features/company-profile/lib/company-profile-defaults";
import type { AgreementCompany } from "@/features/agreement/types/agreement";
import type { ChallanItem, ChallanParty, ChallanPurpose, DeliveryChallanData } from "../types/delivery-challan";

export const CHALLAN_PURPOSES: ChallanPurpose[] = [
  "Supply to project site",
  "Site to site transfer",
  "Transfer to warehouse",
  "Return to warehouse",
  "Sent for repair / replacement",
  "Sent on approval",
  "Other",
];

export const CHALLAN_UNITS = ["Nos", "Pcs", "Set", "Mtr", "Kg", "Ltr", "Box", "Roll", "Bundle", "Lot"];

/** Common solar items with HSN codes, offered as suggestions in the item rows. */
export const CHALLAN_ITEM_SUGGESTIONS: { description: string; hsn: string; unit: string }[] = [
  { description: "Solar PV Module", hsn: "85414300", unit: "Nos" },
  { description: "Solar Grid-tie Inverter", hsn: "85044090", unit: "Nos" },
  { description: "Module Mounting Structure (GI)", hsn: "73089090", unit: "Set" },
  { description: "DC Cable 4 sq mm (Solar)", hsn: "85444999", unit: "Mtr" },
  { description: "AC Cable LT (Alu Armoured)", hsn: "85444999", unit: "Mtr" },
  { description: "ACDB", hsn: "85371000", unit: "Nos" },
  { description: "DCDB", hsn: "85371000", unit: "Nos" },
  { description: "Earthing Kit / Chemical Earthing", hsn: "", unit: "Set" },
  { description: "Lightning Arrester", hsn: "85354010", unit: "Nos" },
  { description: "GI Strip", hsn: "72123090", unit: "Kg" },
  { description: "Cable Tray", hsn: "73089090", unit: "Mtr" },
  { description: "MC4 Connector (pair)", hsn: "85369090", unit: "Pcs" },
  { description: "Nut Bolt Washer GI", hsn: "73181500", unit: "Kg" },
  { description: "J Bolt", hsn: "73181500", unit: "Nos" },
  { description: "Self Drilling Screw", hsn: "73181900", unit: "Pcs" },
  { description: "Net Meter", hsn: "90283010", unit: "Nos" },
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Company round seal (from the stamp photo of 30 Dec 2026, background removed). */
export const MSS_SEAL_URL = "/assets/mss-seal.png";
/** Signature for the company box (photo of 30 Dec 2026, background removed). */
export const MSS_SIGNATURE_URL = "/assets/mss-signature.png";

export function mssCompany(): AgreementCompany {
  return {
    name: "Mahi Solar Solution Private Limited",
    logoUrl: MSS_LOGO_URL,
    address: "Plot No. 44, Jai Bhawani Vihar Vistar, Radha Vihar, Govindpura, Jaipur, Rajasthan – 302012",
    phone: "+91 9928413501",
    email: "mahisolarsolution@gmail.com",
    website: "mahisolarsolution.com",
    cin: "",
    gst: "08AAUCM4104G1ZD",
    representativeName: "Mahendra Kumawat",
    representativeTitle: "Director",
  };
}

export function newChallanItem(): ChallanItem {
  return { id: crypto.randomUUID(), description: "", hsn: "", quantity: "", unit: "Nos", rate: "" };
}

function emptyParty(): ChallanParty {
  return { name: "", address: "", contactPerson: "", phone: "", gstin: "", state: "Rajasthan (08)" };
}

export function createDeliveryChallanData(): DeliveryChallanData {
  const firm = mssCompany();
  return {
    challanNo: "",
    challanDate: today(),
    purpose: "Transfer to warehouse",
    notForSale: true,
    projectRef: "Jodhpur 2GW plant",
    orderRef: "",
    shipTo: {
      name: "Mahi Solar Solution Private Limited — Warehouse",
      address: firm.address,
      contactPerson: firm.representativeName,
      phone: firm.phone,
      gstin: firm.gst,
      state: "Rajasthan (08)",
    },
    separateBillTo: false,
    billTo: emptyParty(),
    dispatchFrom: "Jodhpur",
    dispatchedThrough: "By Road",
    vehicleNo: "RJ37GB1652",
    driverName: "",
    driverPhone: "",
    transporterName: "",
    transporterGstin: "",
    ewayBillNo: "",
    items: [{ ...newChallanItem(), description: "Solar Panels", hsn: "85414300", quantity: "50", unit: "Nos" }],
    showValues: false,
    showSeal: true,
    showSignature: true,
    remarks: "",
    company: firm,
  };
}

export function parseNumber(value: string): number | null {
  const cleaned = value.replace(/[₹,\s]/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function itemValue(item: ChallanItem): number | null {
  const qty = parseNumber(item.quantity);
  const rate = parseNumber(item.rate);
  return qty == null || rate == null ? null : Math.round(qty * rate * 100) / 100;
}

/** Note printed under the items, worded for the purpose. */
export function purposeNote(purpose: ChallanPurpose): string {
  switch (purpose) {
    case "Supply to project site":
      return "Material sent for installation at the above project site. This is not a sale; the tax invoice, if any, is issued separately.";
    case "Site to site transfer":
      return "Company material shifted from one site to another for installation. This is not a sale.";
    case "Transfer to warehouse":
      return "Company material moved to the Company's own warehouse for storage. This is not a sale.";
    case "Return to warehouse":
      return "Unused / surplus material returned to the Company warehouse. This is not a sale.";
    case "Sent for repair / replacement":
      return "Material sent for repair or replacement and is to be returned to the Company. This is not a sale.";
    case "Sent on approval":
      return "Material sent on approval. Ownership stays with the Company until a tax invoice is issued.";
    default:
      return "This is a delivery challan for movement of goods and not a tax invoice.";
  }
}
