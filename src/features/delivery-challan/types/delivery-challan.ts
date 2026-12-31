import type { AgreementCompany } from "@/features/agreement/types/agreement";

export type ChallanPurpose =
  | "Supply to project site"
  | "Site to site transfer"
  | "Transfer to warehouse"
  | "Return to warehouse"
  | "Sent for repair / replacement"
  | "Sent on approval"
  | "Other";

export interface ChallanItem {
  id: string;
  description: string;
  hsn: string;
  quantity: string;
  unit: string;
  /** Used only when "Show rate & value" is on. */
  rate: string;
}

export interface ChallanParty {
  name: string;
  address: string;
  contactPerson: string;
  phone: string;
  gstin: string;
  state: string;
}

export interface DeliveryChallanData {
  challanNo: string;
  challanDate: string;
  purpose: ChallanPurpose;
  /** Big "NOT FOR SALE" banner on the challan. */
  notForSale: boolean;
  projectRef: string;
  orderRef: string;
  shipTo: ChallanParty;
  /** When off, Bill To is the same as Ship To and is not printed separately. */
  separateBillTo: boolean;
  billTo: ChallanParty;
  dispatchFrom: string;
  dispatchedThrough: string;
  vehicleNo: string;
  driverName: string;
  driverPhone: string;
  transporterName: string;
  transporterGstin: string;
  ewayBillNo: string;
  items: ChallanItem[];
  showValues: boolean;
  /** MSS round seal in the "For company" signature box. */
  showSeal: boolean;
  /** Director's signature over the seal. */
  showSignature: boolean;
  remarks: string;
  company: AgreementCompany;
}
