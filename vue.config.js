module.exports = {
  lintOnSave: false,
  devServer: {
    proxy: {
      '/api': {
        target: `${process.env.VUE_APP_API_BASE}`, // Remplace par ton backend API
        changeOrigin: true,
        secure: false, // Pour ignorer les erreurs de certificat SSL (si nécessaire)
      },
    },
  },
};