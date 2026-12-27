/**
 * Cadensa Offline-First Capacitor Configuration (Declarative Preparation)
 * Permite empaquetar la exportación estática Next.js (`out/`) en iOS / Android
 * sin cuentas de tiendas ni dependencias pagas en el repositorio web.
 */
const capacitorConfig = {
  appId: 'dev.pages.cadensa.app',
  appName: 'Cadensa',
  webDir: 'out',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
};

export default capacitorConfig;
