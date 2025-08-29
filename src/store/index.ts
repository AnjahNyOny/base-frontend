import { createStore } from "vuex";
// import notifications from "./modules/notifications";

const store = createStore({
  state: {
    langue: localStorage.getItem("locale") || "fr", // Langue par défaut
    isEditMode: false,
  },
  mutations: {
    setLangue(state, langue) {
      state.langue = langue;
      localStorage.setItem("locale", langue); // Sauvegarde dans le localStorage
    },
    TOGGLE_EDIT_MODE(state, payload) {
      console.log("Changement de mode d'édition :", payload);
      state.isEditMode = payload;
    }    
  },
  actions: {
    changeLangue({ commit }, langue) {
      commit("setLangue", langue);
    },
    toggleEditMode({ commit }, payload) {
      commit("TOGGLE_EDIT_MODE", payload);
    },
  },
  getters: {
    getLangue: (state) => state.langue,
    isEditMode: (state) => state.isEditMode,
  },
    modules: {
  },
});

export default store;
