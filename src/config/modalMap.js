import CompanyOverviewEditModal from "@/components/Admin_Component/Modals/AboutModals/EditModals/CompanyOverviewEditModal.vue";
import TeamSectionEditModal from "@/components/Admin_Component/Modals/AboutModals/EditModals/TeamSectionEditModal.vue";
import WhyChooseUsEditModal from "@/components/Admin_Component/Modals/AboutModals/EditModals/WhyChooseUsEditModal.vue";
import QualityCommitmentEditModal from "@/components/Admin_Component/Modals/AboutModals/EditModals/QualityCommitmentEditModal.vue";

import HeroEditModal from "@/components/Admin_Component/Modals/HomeModals/EditModals/HeroEditModal.vue";
import ServicesEditModal from "@/components/Admin_Component/Modals/HomeModals/EditModals/ServicesEditModal.vue";
import RealisationEditModal from "@/components/Admin_Component/Modals/HomeModals/EditModals/RealisationEditModal.vue";

import CaseComponentEditModal from "@/components/Admin_Component/Modals/PortfolioModals/EditModal/CaseComponentEditModal.vue";
import ClientLogoComponentEditModal from "@/components/Admin_Component/Modals/PortfolioModals/EditModal/ClientLogoComponentEditModal.vue";
import FocusComponentEditModal from "@/components/Admin_Component/Modals/PortfolioModals/EditModal/FocusComponentEditModal.vue";
import GallerieComponentEditModal from "@/components/Admin_Component/Modals/PortfolioModals/EditModal/GallerieComponentEditModal.vue";

import ContactEditModal from '@/components/Admin_Component/Modals/ContactModals/ContactEditModal.vue';
import FooterEditModal from '@/components/Admin_Component/Modals/GlobalEditModal/FooterEditModal.vue';
import TemoignageEditModal from '@/components/Admin_Component/Modals/GlobalEditModal/TemoignageEditModal.vue';

import ServiceDetailEditModal from '@/components/Admin_Component/Modals/ServiceDetailEditModal.vue';



export default {
  HeroComponent: HeroEditModal,
  ServicesComponent: ServicesEditModal,
  RealisationComponent: RealisationEditModal,

  CompanyOverview: CompanyOverviewEditModal,
  TeamSection: TeamSectionEditModal,
  WhyChooseUs: WhyChooseUsEditModal,
  QualityCommitment: QualityCommitmentEditModal,

  CaseComponent: CaseComponentEditModal,
  ClientLogoComponent: ClientLogoComponentEditModal,
  FocusComponent: FocusComponentEditModal,
  GallerieComponent: GallerieComponentEditModal,

  contactEdit: ContactEditModal,
  testimonialsEdit: TemoignageEditModal,
  footerEdit: FooterEditModal,

  ServiceDetail: ServiceDetailEditModal,
};