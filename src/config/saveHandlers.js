import {
  saveHero,
  saveServices,
  saveRealisation,
  saveOverview,
  saveWhyChooseUs,
  saveQualityCommitment,
  saveTeamMember,
  saveCaseStudies,
  saveClientLogos,
  saveGalerieSection,
  saveFocusSection,
  saveContact,
} from "@/services/saveHandlersImpl";

export default {
  HeroComponent: saveHero,
  ServicesComponent: saveServices,
  RealisationComponent: saveRealisation,

  // CompanyOverview: saveOverview,
  WhyChooseUs: saveWhyChooseUs,
  QualityCommitment: saveQualityCommitment,
  TeamSection: saveTeamMember,

  CaseComponent: saveCaseStudies,
  ClientLogoComponent: saveClientLogos,
  GallerieComponent: saveGalerieSection,
  FocusComponent: saveFocusSection,
  contactEdit: saveContact,
};