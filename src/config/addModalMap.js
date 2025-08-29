// src/config/addModalMap.js

// Home
import HeroComponentAddModal from "@/components/Admin_Component/Modals/HomeModals/AddModals/HeroComponentAddModal.vue";
import ServicesComponentAddModal from "@/components/Admin_Component/Modals/HomeModals/AddModals/ServicesComponentAddModal.vue";
import RealisationComponentAddModal from "@/components/Admin_Component/Modals/HomeModals/AddModals/RealisationComponentAddModal.vue";

// About
import CompanyOverviewAddModal from "@/components/Admin_Component/Modals/AboutModals/AddModals/CompanyOverviewAddModal.vue";
import TeamSectionAddModal from "@/components/Admin_Component/Modals/AboutModals/AddModals/TeamSectionAddModal.vue";
import WhyChooseUsAddModal from "@/components/Admin_Component/Modals/AboutModals/AddModals/WhyChooseUsAddModal.vue";
import QualityCommitmentAddModal from "@/components/Admin_Component/Modals/AboutModals/AddModals/QualityCommitmentAddModal.vue";

// Portfolio
import CaseComponentAddModal from "@/components/Admin_Component/Modals/PortfolioModals/AddModals/CaseComponentAddModal.vue";
import ClientLogoComponentAddModal from "@/components/Admin_Component/Modals/PortfolioModals/AddModals/ClientLogoComponentAddModal.vue";
import FocusComponentAddModal from "@/components/Admin_Component/Modals/PortfolioModals/AddModals/FocusComponentAddModal.vue";
import GallerieComponentAddModal from "@/components/Admin_Component/Modals/PortfolioModals/AddModals/GallerieComponentAddModal.vue";

export default {
    // Home
    HeroComponent: HeroComponentAddModal,
    // ServicesComponent: ServicesComponentAddModal,
    RealisationComponent: RealisationComponentAddModal,

    // About
    CompanyOverview: CompanyOverviewAddModal,
    TeamSection: TeamSectionAddModal,
    WhyChooseUs: WhyChooseUsAddModal,
    QualityCommitment: QualityCommitmentAddModal,

    // Portfolio
    CaseComponent: CaseComponentAddModal,
    ClientLogoComponent: ClientLogoComponentAddModal,
    FocusComponent: FocusComponentAddModal,
    GallerieComponent: GallerieComponentAddModal,
};