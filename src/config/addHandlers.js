// config/addHandlers.js
import addHandlersImpl from "@/services/addHandlersImpl";

export default {
  // Home
  HeroComponent: addHandlersImpl.HeroComponent,
  ServicesComponent: addHandlersImpl.ServicesComponent,
  RealisationComponent: addHandlersImpl.RealisationComponent,

  // About
  CompanyOverview: addHandlersImpl.CompanyOverview,
  TeamSection: addHandlersImpl.TeamSection,
  WhyChooseUs: addHandlersImpl.WhyChooseUs,
  QualityCommitment: addHandlersImpl.QualityCommitment,

  // Portfolio
  CaseComponent: addHandlersImpl.CaseComponent,
  ClientLogoComponent: addHandlersImpl.ClientLogoComponent,
  FocusComponent: addHandlersImpl.FocusComponent,
  GallerieComponent: addHandlersImpl.GallerieComponent,
};