// src/config/saveStrategyMap.js
export default {
  // Ces modals gèrent eux-mêmes la persistance
  ServicesComponent: 'self',
  CompanyOverview: 'self',
  TeamSection: 'self',
  WhyChooseUs: 'self',
  ServiceDetail: "self",
  // Tout ce qui n’est pas listé est géré par le parent (fallback)
};