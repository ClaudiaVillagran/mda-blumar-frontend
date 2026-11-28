# mda-blumar-frontend

App del **Monitor de Recaladas y Descargas Artesanales** en React Native (Expo SDK 58).
Una sola base de código para **Android, iOS y web/escritorio**, con el diseño del monitor original.

Backend: [mda-blumar-backend](https://github.com/ClaudiaVillagran/mda-blumar-backend)

## Ejecutar en desarrollo

```bash
npm install
npx expo start
```

- **Escritorio / navegador:** tecla `w` (o `npx expo start --web`).
- **Celular:** app *Expo Go* → escanear el QR (mismo Wi-Fi que el PC).

La app busca la API así:

1. `EXPO_PUBLIC_API_URL` si está definida (por ejemplo `https://api.tudominio.cl`).
2. En el celular, la IP del PC que corre Expo, puerto 4000.
3. En el navegador, el mismo host de la página, puerto 4000.

## Producción

```bash
# Web / escritorio
EXPO_PUBLIC_API_URL=https://api.tudominio.cl npx expo export --platform web

# Android / iOS (EAS)
npx eas-cli@latest build -p android
```

La API debe estar publicada con HTTPS para las versiones de tienda.

## Estructura

```
App.js                 sesión (login), encabezado, navegación Monitor / Datos
src/
  api.js               cliente REST con token JWT
  session.js           guarda la sesión (SecureStore en móvil, localStorage en web)
  logic.js             reglas de negocio del monitor
  theme.js             paleta original
  io.js                importar Excel / exportar CSV
  components/          tarjetas, campos, gráficos SVG, modales
  screens/             Login, Dashboard, DataView, StatsView, Modals
```

## Roles

`admin` y `operador` pueden crear y operar recaladas. `lector` solo ve y exporta: la app le oculta los botones de edición y el servidor rechaza cualquier cambio.
