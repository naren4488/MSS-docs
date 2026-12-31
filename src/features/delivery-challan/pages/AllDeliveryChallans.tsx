import { ArrowRight, FileText, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { formatDate } from "@/features/offer-letter/lib/offer-letter-formatters";
import { SAVED_DELIVERY_CHALLANS } from "../lib/saved-delivery-challans";

export function AllDeliveryChallans() {
  return (
    <div className="page-shell">
      <section className="handover-landing">
        <div className="handover-landing-copy">
          <p className="eyebrow">New document</p>
          <h1>Delivery challan</h1>
          <p>
            Send this with every vehicle that carries our material — to a customer site, from one site to another, or back to
            the warehouse. It lists the goods, where they go and who carries them. It is not a tax invoice.
          </p>
        </div>

        <div className="handover-kind-grid" style={{ gridTemplateColumns: "minmax(280px, 460px)" }}>
          <Link className="handover-kind-card handover-kind-card--grid" to="/delivery-challan">
            <div className="handover-kind-card-top">
              <span className="handover-kind-icon" aria-hidden>
                <Truck size={18} />
              </span>
              <span className="handover-kind-badge">DC</span>
            </div>
            <h2>New delivery challan</h2>
            <p>On the MSS letterhead. Not for sale.</p>
            <ul>
              <li>Ship to, and bill to when it is a different party</li>
              <li>Items with HSN and quantity, rate and value optional</li>
              <li>Vehicle, driver, transporter and e-way bill</li>
              <li>Receiver and company signature boxes</li>
            </ul>
            <span className="handover-kind-cta">
              New challan <ArrowRight size={15} aria-hidden />
            </span>
          </Link>
        </div>

        <div className="handover-landing-copy" style={{ marginTop: 28 }}>
          <p className="eyebrow">Saved challans</p>
        </div>
        <div className="handover-kind-grid">
          {SAVED_DELIVERY_CHALLANS.map((challan) => {
            const items = challan.data.items
              .filter((item) => item.description.trim())
              .map((item) => `${item.description.trim()} ${item.quantity.trim()} ${item.unit}`.trim())
              .join(", ");
            return (
              <Link className="handover-kind-card handover-kind-card--grid" key={challan.id} to={`/delivery-challan/${challan.id}`}>
                <div className="handover-kind-card-top">
                  <span className="handover-kind-icon" aria-hidden>
                    <FileText size={18} />
                  </span>
                  <span className="handover-kind-badge">No. {challan.data.challanNo}</span>
                </div>
                <h2>{formatDate(challan.data.challanDate)}</h2>
                <p>{challan.label}</p>
                <ul>
                  <li>{items || "No items"}</li>
                  <li>Vehicle {challan.data.vehicleNo || "—"}</li>
                  {challan.data.ewayBillNo ? <li>E-way bill {challan.data.ewayBillNo}</li> : null}
                </ul>
                <span className="handover-kind-cta">
                  Open <ArrowRight size={15} aria-hidden />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
