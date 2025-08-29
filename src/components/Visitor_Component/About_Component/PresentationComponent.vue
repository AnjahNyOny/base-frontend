<template>
    <div class="bg-gray-100 text-gray-800">
      <!-- Présentation de l'entreprise -->
      <section class="py-16 bg-main-blue text-white">
        <div class="container mx-auto px-6 lg:px-20">
          <h2 class="text-3xl lg:text-4xl font-bold mb-6 text-center">À propos de nous</h2>
          <p class="text-lg lg:text-xl leading-relaxed text-center mb-8">
            Notre entreprise se consacre à fournir des solutions SAP de pointe. Nous combinons expertise,
            engagement et innovation pour répondre aux besoins uniques de chaque client.
          </p>
          <div class="grid lg:grid-cols-3 gap-8">
            <div class="bg-white text-gray-800 p-6 rounded-lg shadow">
              <h3 class="text-2xl font-semibold mb-4 text-main-blue">Notre Mission</h3>
              <p>
                Fournir des solutions SAP qui aident nos clients à optimiser leurs processus
                et à atteindre leurs objectifs stratégiques.
              </p>
            </div>
            <div class="bg-white text-gray-800 p-6 rounded-lg shadow">
              <h3 class="text-2xl font-semibold mb-4 text-main-blue">Notre Vision</h3>
              <p>
                Devenir le partenaire de confiance des entreprises dans la transformation numérique
                grâce à notre expertise SAP.
              </p>
            </div>
            <div class="bg-white text-gray-800 p-6 rounded-lg shadow">
              <h3 class="text-2xl font-semibold mb-4 text-main-blue">Nos Valeurs</h3>
              <p>
                Excellence, innovation, intégrité et satisfaction client sont les piliers de notre succès.
              </p>
            </div>
          </div>
        </div>
      </section>
  
      <!-- L'équipe -->
      <section class="py-16">
        <div class="container mx-auto px-6 lg:px-20">
          <h2 class="text-3xl lg:text-4xl font-bold mb-6 text-center">Notre équipe</h2>
          <p class="text-lg leading-relaxed text-center mb-12">
            Découvrez les experts qui dirigent nos projets SAP et assurent votre réussite.
          </p>
          <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div class="bg-white p-6 rounded-lg shadow text-center">
              <img
                src="https://via.placeholder.com/150"
                alt="Membre de l'équipe"
                class="w-32 h-32 mx-auto rounded-full mb-4"
              />
              <h3 class="text-xl font-semibold">Jean Dupont</h3>
              <p class="text-sm text-gray-500">Chef de projet SAP</p>
              <p class="text-gray-600 mt-2">
                Expert en implémentation SAP avec 10 ans d'expérience.
              </p>
            </div>
            <div class="bg-white p-6 rounded-lg shadow text-center">
              <img
                src="https://via.placeholder.com/150"
                alt="Membre de l'équipe"
                class="w-32 h-32 mx-auto rounded-full mb-4"
              />
              <h3 class="text-xl font-semibold">Marie Lefèvre</h3>
              <p class="text-sm text-gray-500">Consultante SAP</p>
              <p class="text-gray-600 mt-2">
                Spécialiste des modules SAP et des intégrations complexes.
              </p>
            </div>
            <div class="bg-white p-6 rounded-lg shadow text-center">
              <img
                src="https://via.placeholder.com/150"
                alt="Membre de l'équipe"
                class="w-32 h-32 mx-auto rounded-full mb-4"
              />
              <h3 class="text-xl font-semibold">Paul Martin</h3>
              <p class="text-sm text-gray-500">Analyste SAP</p>
              <p class="text-gray-600 mt-2">
                Analyse des processus métier et optimisation des solutions SAP.
              </p>
            </div>
            <div class="bg-white p-6 rounded-lg shadow text-center">
              <img
                src="https://via.placeholder.com/150"
                alt="Membre de l'équipe"
                class="w-32 h-32 mx-auto rounded-full mb-4"
              />
              <h3 class="text-xl font-semibold">Claire Dubois</h3>
              <p class="text-sm text-gray-500">Développeuse SAP</p>
              <p class="text-gray-600 mt-2">
                Développement personnalisé pour répondre aux besoins spécifiques.
              </p>
            </div>
          </div>
        </div>
      </section>
  
      <!-- Pourquoi nous choisir -->
      <section class="py-16 bg-gray-200">
        <div class="container mx-auto px-6 lg:px-20">
          <h2 class="text-3xl lg:text-4xl font-bold mb-6 text-center">Pourquoi nous choisir</h2>
          <ul class="list-disc pl-6 text-lg text-gray-700 space-y-4">
            <li>Plus de 15 ans d'expérience en implémentation SAP.</li>
            <li>Adaptabilité et solutions sur mesure pour chaque client.</li>
            <li>Satisfaction client garantie avec un taux de réussite de 99%.</li>
            <li>Services pour PME, grandes entreprises et divers secteurs.</li>
          </ul>
        </div>
      </section>
  
      <!-- Engagement qualité et sécurité -->
      <section class="py-16 bg-main-blue text-white">
        <div class="container mx-auto px-6 lg:px-20">
          <h2 class="text-3xl lg:text-4xl font-bold mb-6 text-center">Engagement qualité et sécurité</h2>
          <p class="text-lg leading-relaxed text-center">
            Nous nous engageons à fournir des solutions fiables, sécurisées et conformes aux meilleures
            pratiques. Notre priorité est de garantir la sécurité de vos données et la qualité de nos
            prestations.
          </p>
        </div>
      </section>
    </div>
  </template>
  
  <script>
  export default {
    name: "PresentationComponent",
  };
  </script>
  
  <style>
  /* Ajoutez vos styles personnalisés ici si nécessaire */
  </style>