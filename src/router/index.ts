import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import HomeView from '../views/Visitor/HomeView.vue';
import Page404 from '../views/Page404.vue';
import LangueWrapper from '../components/Visitor_Component/Shared/LangueWrapper.vue';


// const isAuthenticated = () => !!localStorage.getItem('auth_token'); // Vérifie si un token existe

// --- Auth helpers (robuste) ---
const TOKEN_KEY = 'auth_token';
function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}
function parseJwt(token: string): any | null {
  try {
    const base = token.split('.')[1];
    return JSON.parse(decodeURIComponent(atob(base).split('').map(c => {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join('')));
  } catch { return null; }
}
function isJwtExpired(token: string) {
  const payload = parseJwt(token);
  if (!payload?.exp) return true;               // pas d’exp → on considère expiré
  return Date.now() >= payload.exp * 1000;      // exp en secondes
}
function isAuthenticated() {
  const tok = getToken();
  if (!tok) return false;
  if (isJwtExpired(tok)) {
    localStorage.removeItem(TOKEN_KEY);         // auto-clean si expiré
    return false;
  }
  return true;
}

const routes: Array<RouteRecordRaw> = [
  // Routes pour l'administration
  {
    path: '/admin',
    component: () => import('../components/Admin_Component/AdminLayout.vue'),
    beforeEnter: (to, from, next) => {
      if (!isAuthenticated()) return next('/login');
      next();
    },
    children: [
      {
        path: 'testimonials',
        name: 'testimonials',
        component: () => import('../views/Admin/TestimonialsView.vue'),
        meta: { title: 'Testimonials' },
      },
      {
        path: '',
        name: 'manage-content',
        component: () => import('../views/Admin/ManageContentView.vue'),
        meta: { title: 'Manage Content' },
        children: [
          {
            path: 'home',
            name: 'admin-home',
            component: () => import('../views/Visitor/HomeView.vue'),
            meta: { title: 'Manage Home' },
          },
          {
            path: 'about',
            name: 'admin-about',
            component: () => import('../views/Visitor/AboutView.vue'),
            meta: { title: 'Manage About' },
          },
          {
            path: 'portfolio',
            name: 'admin-portfolio',
            component: () => import('../views/Visitor/PortfolioView.vue'),
            meta: { title: 'Manage Portfolio' },
          },
          {
            path: 'contact',
            name: 'admin-contact',
            component: () => import('../views/Visitor/ContactView.vue'),
            meta: { title: 'Manage Contact' },
          },
        ],
      },
      {
        path: 'AdminContactInbox',
        name: 'AdminContactInbox',
        component: () => import('../views/Admin/AdminContactInbox.vue'),
        meta: { title: 'AdminContactInbox' },
      },
    ],
  },

  {
    path: '/login',
    name: 'login',
    component: () => import('../views/Login.vue'),
  },

  // Routes pour le site public
  {
    path: '/',
    redirect: '/en', // Rediriger vers la langue par défaut
  },
  {
    path: '/fr/accueil',
    redirect: '/fr', // Redirection explicite pour /fr/accueil
  },
  {
    path: '/en/home',
    redirect: '/en', // Redirection explicite pour /en/home
  },
  {
    path: '/:langue',
    component: LangueWrapper,
    children: [
      {
        path: '',
        name: 'home',
        component: HomeView,
        beforeEnter: (to, from, next) => {
          const lang = to.params.langue;
          if (lang === 'en') {
            to.meta.title = 'Home';
          } else if (lang === 'fr') {
            to.meta.title = 'Accueil';
          }
          next();
        },
      },
      {
        path: 'a-propos',
        name: 'about-fr',
        component: () => import('../views/Visitor/AboutView.vue'),
        meta: { title: 'À Propos', langue: 'fr' },
      },
      {
        path: 'about',
        name: 'about-en',
        component: () => import('../views/Visitor/AboutView.vue'),
        meta: { title: 'About', langue: 'en' },
      },
      {
        path: 'portfolio',
        name: 'portfolio',
        component: () => import('../views/Visitor/PortfolioView.vue'),
        meta: { title: 'Portfolio' },
      },
      {
        path: 'contact',
        name: 'contact',
        component: () => import('../views/Visitor/ContactView.vue'),
        meta: { title: 'Contact' },
      },
      {
        path: ':pathMatch(.*)*',
        name: 'NotFound',
        component: Page404,
        meta: { title: 'Page Introuvable' },
      },
    ],
  },
];




const router = createRouter({
  history: createWebHistory(process.env.BASE_URL), // ✅ Webpack/Vue CLI
  routes,
  scrollBehavior(to, from, savedPosition) {
    // Si on revient via le bouton "précédent/suivant", garder la position
    if (savedPosition) return savedPosition;

    // Si on navigue vers une ancre (#id), scroller vers l’élément
    if (to.hash) {
      return {
        el: to.hash,
        top: 0,          // ajuste si tu as un header sticky (ex: top: 80)
        behavior: 'smooth'
      };
    }

    // Par défaut : en haut de la page
    return { left: 0, top: 0 };
  }
});


// Met à jour dynamiquement le titre des pages
router.beforeEach((to, from, next) => {
  const baseTitle = 'H&S Conseil';
  document.title = to.meta.title ? `${to.meta.title} - ${baseTitle}` : baseTitle;
  next();
});

export default router;