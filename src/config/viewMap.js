// // src/config/viewMap.js
// export default {
//   home: [
//     {
//       name: "HeroComponent",
//       componentPath: "@/components/Visitor_Component/Home_Component/HeroComponent.vue",
//       editModal: "HeroEditModal",
//       addModal: "HeroAddModal",
//       saveMethod: "saveHero",
//     },
//     {
//       name: "ServicesComponent",
//       componentPath: "@/components/Visitor_Component/Home_Component/ServicesComponent.vue",
//       editModal: "ServicesEditModal",
//       addModal: "ServicesAddModal",
//       saveMethod: "saveServices",
//     },
//     {
//       name: "RealisationComponent",
//       componentPath: "@/components/Visitor_Component/Home_Component/RealisationComponent.vue",
//       editModal: "RealisationEditModal",
//       addModal: "RealisationAddModal",
//       saveMethod: "saveRealisation",
//     },
//     {
//       name: "TemoignageComponent",
//       componentPath: "@/components/Visitor_Component/Home_Component/TemoignageComponent.vue",
//     },
//   ],
//   about: [
//     {
//       name: "CompanyOverview",
//       componentPath: "@/components/Visitor_Component/About_Component/CompanyOverview.vue",
//       editModal: "CompanyOverviewEditModal",
//       saveMethod: "saveOverview",
//     },
//     {
//       name: "TeamSection",
//       componentPath: "@/components/Visitor_Component/About_Component/TeamSection.vue",
//       editModal: "TeamSectionEditModal",
//       saveMethod: "saveTeamMember",
//     },
//     {
//       name: "WhyChooseUs",
//       componentPath: "@/components/Visitor_Component/About_Component/WhyChooseUs.vue",
//       editModal: "WhyChooseUsEditModal",
//       saveMethod: "saveWhyChooseUs",
//     },
//     {
//       name: "QualityCommitment",
//       componentPath: "@/components/Visitor_Component/About_Component/QualityCommitment.vue",
//       editModal: "QualityCommitmentEditModal",
//       saveMethod: "saveQualityCommitment",
//     },
//   ],
//   portfolio: [
//     {
//       name: "CaseComponent",
//       componentPath: "@/components/Visitor_Component/Portfolio_Component/CaseComponent.vue",
//       editModal: "CaseComponentEditModal",
//       saveMethod: "saveCaseStudies",
//     },
//     {
//       name: "ClientLogoComponent",
//       componentPath: "@/components/Visitor_Component/Portfolio_Component/ClientLogoComponent.vue",
//       editModal: "ClientLogoComponentEditModal",
//       saveMethod: "saveClientLogos",
//     },
//     {
//       name: "GallerieComponent",
//       componentPath: "@/components/Visitor_Component/Portfolio_Component/GallerieComponent.vue",
//       editModal: "GallerieComponentEditModal",
//       saveMethod: "saveGalerieSection",
//     },
//     {
//       name: "FocusComponent",
//       componentPath: "@/components/Visitor_Component/Portfolio_Component/FocusComponent.vue",
//       editModal: "FocusComponentEditModal",
//       saveMethod: "saveFocusSection",
//     },
//   ],
// };
// import HeroComponent from "@/components/Visitor_Component/Home_Component/HeroComponent.vue";
// import ServicesComponent from "@/components/Visitor_Component/Home_Component/ServicesComponent.vue";
// import RealisationComponent from "@/components/Visitor_Component/Home_Component/RealisationComponent.vue";
// import TemoignageComponent from "@/components/Visitor_Component/Home_Component/TemoignageComponent.vue";

// import CompanyOverview from "@/components/Visitor_Component/About_Component/CompanyOverview.vue";
// import TeamSection from "@/components/Visitor_Component/About_Component/TeamSection.vue";
// import WhyChooseUs from "@/components/Visitor_Component/About_Component/WhyChooseUs.vue";
// import QualityCommitment from "@/components/Visitor_Component/About_Component/QualityCommitment.vue";

// import CaseComponent from "@/components/Visitor_Component/Portfolio_Component/CaseComponent.vue";
// import ClientLogoComponent from "@/components/Visitor_Component/Portfolio_Component/ClientLogoComponent.vue";
// import FocusComponent from "@/components/Visitor_Component/Portfolio_Component/FocusComponent.vue";
// import GallerieComponent from "@/components/Visitor_Component/Portfolio_Component/GallerieComponent.vue";

// import ContactSection from "@/components/Visitor_Component/Contact_Component/ContactSection.vue";

// import FooterComponent from "@/components/Visitor_Component/Shared/FooterComponent.vue"

// export default {
//   home: [HeroComponent, ServicesComponent, RealisationComponent, TemoignageComponent],
//   about: [CompanyOverview, TeamSection, WhyChooseUs, QualityCommitment],
//   portfolio: [CaseComponent, ClientLogoComponent, GallerieComponent, FocusComponent],
//   contact: [ContactSection],
//   footer: [FooterComponent],
// };

// src/config/viewMap.js
import { defineAsyncComponent } from "vue";

const HeroComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Home_Component/HeroComponent.vue"));
HeroComponent.__asyncKey = "HeroComponent";

const ServicesComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Home_Component/ServicesComponent.vue"));
ServicesComponent.__asyncKey = "ServicesComponent";

const RealisationComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Home_Component/RealisationComponent.vue"));
RealisationComponent.__asyncKey = "RealisationComponent";

const TemoignageComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Home_Component/TemoignageComponent.vue"));
TemoignageComponent.__asyncKey = "TemoignageComponent";

const CompanyOverview = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/CompanyOverview.vue"));
CompanyOverview.__asyncKey = "CompanyOverview";

const TeamSection = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/TeamSection.vue"));
TeamSection.__asyncKey = "TeamSection";

const WhyChooseUs = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/WhyChooseUs.vue"));
WhyChooseUs.__asyncKey = "WhyChooseUs";

const QualityCommitment = defineAsyncComponent(() => import("@/components/Visitor_Component/About_Component/QualityCommitment.vue"));
QualityCommitment.__asyncKey = "QualityCommitment";

const CaseComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/CaseComponent.vue"));
CaseComponent.__asyncKey = "CaseComponent";

const ClientLogoComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/ClientLogoComponent.vue"));
ClientLogoComponent.__asyncKey = "ClientLogoComponent";

const FocusComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/FocusComponent.vue"));
FocusComponent.__asyncKey = "FocusComponent";

const GallerieComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Portfolio_Component/GallerieComponent.vue"));
GallerieComponent.__asyncKey = "GallerieComponent";

const ContactSection = defineAsyncComponent(() => import("@/components/Visitor_Component/Contact_Component/ContactSection.vue"));
ContactSection.__asyncKey = "ContactSection";

const FooterComponent = defineAsyncComponent(() => import("@/components/Visitor_Component/Shared/FooterComponent.vue"));
FooterComponent.__asyncKey = "FooterComponent";

// const AdminContactInbox = defineAsyncComponent(() => import("@/components/Admin_Component/AdminContactInbox.vue"));
// AdminContactInbox.__asyncKey = "AdminContactInbox";

export default {
  home: [HeroComponent, ServicesComponent, RealisationComponent, TemoignageComponent],
  about: [CompanyOverview, TeamSection, WhyChooseUs, QualityCommitment],
  portfolio: [CaseComponent, ClientLogoComponent, GallerieComponent, FocusComponent],
  contact: [ContactSection],
  footer: [FooterComponent],

};