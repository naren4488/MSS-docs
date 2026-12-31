import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { FeatureNavigation } from "@/components/FeatureNavigation";
import { AllOfferLetters, ExperienceLetterPage, OfferLetterMaker, SalarySlipPage } from "@/features/offer-letter";
import { AgreementMaker, AllAgreements } from "@/features/agreement";
import { PartnerAgreementMaker } from "@/features/partner-agreement";
import { AllQuotations, QuotationMaker } from "@/features/quotation";
import { AllHandovers, HandoverMaker } from "@/features/handover";
import { AllReceipts, ReceiptMaker } from "@/features/receipt";
import { AllDeliveryChallans, DeliveryChallanMaker } from "@/features/delivery-challan";
import { AllCompanyProfiles, CompanyProfileMaker } from "@/features/company-profile";
import { AllEmployeeDirectories, EmployeeDirectoryMaker } from "@/features/employee-directory";
import { SiteDiagramListPage, SiteDiagramProjectPage } from "@/features/site-diagram";
import { EnquiriesPage } from "@/features/enquiries";
import { MssSitesPage } from "@/features/mss-sites";
import { AdminSoftwarePage } from "@/features/admin-software";

export default function App() {
  const location = useLocation();
  const isMakerRoute =
    (location.pathname.startsWith("/offer-letter") && location.pathname !== "/offer-letters") ||
    (location.pathname.startsWith("/agreement") && location.pathname !== "/agreements") ||
    (location.pathname.startsWith("/partner-agreement") && location.pathname !== "/partner-agreements") ||
    (location.pathname.startsWith("/quotation") && location.pathname !== "/quotations") ||
    (location.pathname.startsWith("/handover") && location.pathname !== "/handovers") ||
    (location.pathname.startsWith("/receipt") && location.pathname !== "/receipts") ||
    (location.pathname.startsWith("/delivery-challan") && location.pathname !== "/delivery-challans") ||
    (location.pathname.startsWith("/company-profile") && location.pathname !== "/company-profiles") ||
    (location.pathname.startsWith("/employee-directory") && location.pathname !== "/employees");

  return (
    <div className={`app-root${isMakerRoute ? " app-root--maker" : ""}`}>
      {!isMakerRoute && <FeatureNavigation />}
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate replace to="/offer-letters" />} />
        <Route path="/offer-letter" element={<OfferLetterMaker />} />
        <Route path="/offer-letter/:id" element={<OfferLetterMaker />} />
        <Route path="/offer-letter/:id/experience" element={<ExperienceLetterPage />} />
        <Route path="/offer-letter/:id/salary-slip" element={<SalarySlipPage />} />
        <Route path="/offer-letters" element={<AllOfferLetters />} />
        <Route path="/agreement" element={<AgreementMaker />} />
        <Route path="/agreement/:id" element={<AgreementMaker />} />
        <Route path="/agreements" element={<AllAgreements />} />
        <Route path="/partner-agreement" element={<PartnerAgreementMaker />} />
        <Route path="/partner-agreement/:id" element={<PartnerAgreementMaker />} />
        <Route path="/partner-agreements" element={<Navigate replace to="/agreements" />} />
        <Route path="/quotation" element={<QuotationMaker />} />
        <Route path="/quotation/:id" element={<Navigate replace to="/quotations" />} />
        <Route path="/quotations" element={<AllQuotations />} />
        <Route path="/handover" element={<HandoverMaker />} />
        <Route path="/handovers" element={<AllHandovers />} />
        <Route path="/receipt" element={<ReceiptMaker />} />
        <Route path="/receipts" element={<AllReceipts />} />
        <Route path="/delivery-challan" element={<DeliveryChallanMaker />} />
        <Route path="/delivery-challan/:id" element={<DeliveryChallanMaker key={location.pathname} />} />
        <Route path="/delivery-challans" element={<AllDeliveryChallans />} />
        <Route path="/company-profile" element={<CompanyProfileMaker />} />
        <Route path="/company-profile/:id" element={<CompanyProfileMaker />} />
        <Route path="/company-profiles" element={<AllCompanyProfiles />} />
        <Route path="/employee-directory" element={<EmployeeDirectoryMaker />} />
        <Route path="/employee-directory/:id" element={<EmployeeDirectoryMaker />} />
        <Route path="/employees" element={<AllEmployeeDirectories />} />
        <Route path="/mss-sites" element={<Navigate replace to="/projects" />} />
        <Route path="/projects" element={<MssSitesPage />} />
        <Route path="/enquiries" element={<EnquiriesPage />} />
        <Route path="/admin-software" element={<AdminSoftwarePage />} />
        <Route path="/site-diagram" element={<SiteDiagramListPage />} />
        <Route path="/site-diagram/:projectId" element={<SiteDiagramProjectPage />} />
      </Routes>
    </div>
  );
}
