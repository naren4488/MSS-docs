import { ArrowRight, Truck } from "lucide-react";
import { Link } from "react-router-dom";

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
            <h2>Material delivery challan</h2>
            <p>On the MSS letterhead. Not for sale.</p>
            <ul>
              <li>Ship to, and bill to when it is a different party</li>
              <li>Items with HSN and quantity, rate and value optional</li>
              <li>Vehicle, driver, transporter, LR and e-way bill</li>
              <li>Driver, receiver and company signature boxes</li>
            </ul>
            <span className="handover-kind-cta">
              Open challan <ArrowRight size={15} aria-hidden />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
