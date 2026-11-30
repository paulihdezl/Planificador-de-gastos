# Planificador de Gastos

App web (PWA) para planificar y controlar gastos mensuales y anuales. Funciona
sin conexión y se puede instalar en el móvil desde el navegador, sin pasar por
App Store ni Google Play.

## Funciones

- Alta de gastos puntuales y recurrentes (suscripciones, etc.) por categoría.
- Presupuesto mensual por categoría, con aviso cuando se supera.
- Vista mensual con lista de movimientos y vista anual con gráficos.
- Categorías y moneda configurables.
- Exportar/importar los datos como backup en JSON.
- Todo se guarda localmente en el dispositivo (`localStorage`), sin servidor.

## Desarrollo

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
npm run preview
```

## Instalar como app

Abre la URL desplegada en Chrome (Android) o Safari (iOS) y usa "Añadir a
pantalla de inicio" / "Instalar app". Para desplegarla, basta con subir la
carpeta `dist` generada por `npm run build` a cualquier hosting estático
(Vercel, Netlify, GitHub Pages, etc.).
