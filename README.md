# Connect World — Smart TV (Samsung Tizen + LG webOS)

App web (React + TypeScript) que replica la app Flutter `Connect World` para Smart TV.
Un solo código que se empaqueta para **Samsung Tizen** (`.wgt`) y **LG webOS** (`.ipk`).

Conecta directamente a cualquier proveedor **Xtream Codes** (URL + usuario + contraseña).
No hay backend propio. La lógica de negocio se portó 1:1 desde la app Flutter.

## Stack

- Vite + React 18 + TypeScript
- Navegación D-pad: `@noriginmedia/norigin-spatial-navigation`
- Datos/caché: TanStack Query · Estado: Zustand · Routing: React Router (HashRouter)
- Video: `<video>` HTML5 + `hls.js` (fallback, carga dinámica)

## Estructura

```
src/
  api/        xtreamApi.ts (cliente Xtream), demoData.ts
  storage/    localStore.ts (localStorage, mismas keys que las Hive boxes)
  store/      appStore.ts (auth + demo + invalidación de caché)
  data/       queries.ts (TanStack Query), continueWatching.ts
  tv/         keys.ts (teclas Tizen/webOS + Back), useBackHandler.ts
  components/ Navbar, AppShell, ContentCard/Row, FeaturedBanner, PosterGrid,
              GenreChips, SearchBar, FocusButton, FocusTextField, ParentalPinModal
  screens/    Login, SubscriptionExpired, Home, Catalog (Movies/Series/Live),
              Search, Detail, Player, Profile
platform/
  tizen/config.xml      metadata Samsung
  webos/appinfo.json    metadata LG
  icon.png              (agregar: PNG 512x512 del logo)
```

## Desarrollo (navegador)

```bash
npm install
npm run dev
```

Abrí `http://localhost:5173`. Navegá con las **flechas** y **Enter** del teclado
(emulan el D-pad), y `Esc`/`Backspace` como botón Atrás.

> Nota CORS/HTTP: muchos servidores Xtream son HTTP y el navegador puede bloquear
> mixed-content o CORS en desarrollo. En el runtime del TV suele funcionar. Para
> probar en el navegador podés usar un servidor Xtream con HTTPS+CORS o un proxy.

## Build

```bash
npm run build      # tsc + vite build + copia config.xml/appinfo.json a dist/
```

Salida en `dist/` (incluye `config.xml` para Tizen y `appinfo.json` para webOS).

## Empaquetar para Samsung (Tizen)

Requiere **Tizen Studio** (incluye el CLI `tizen`) y un **certificado Samsung**
(perfil de firma; aquí llamado `ConnectWorldCert`).

```bash
npm run build
# crea/seleccioná un perfil de certificado en Tizen Studio, luego:
tizen package -t wgt -s ConnectWorldCert -- dist
# instalar en el TV (Developer Mode + IP por sdb):
sdb connect <IP_DEL_TV>
tizen install -n ConnectWorld.wgt -t <device-id>
```

Ajustá `id`/`package` en `platform/tizen/config.xml` con el package id (10 chars)
que asigna tu certificado.

## Empaquetar para LG (webOS)

Requiere **webOS TV CLI** (`@webos-tools/cli` → comandos `ares-*`) y el TV en
**Modo Desarrollador** (app Developer Mode + sesión activa).

```bash
npm run build
ares-package dist                       # genera com.connectworld.app_1.0.0_all.ipk
ares-setup-device                       # registrar el TV (una vez)
ares-install --device <nombre> com.connectworld.app_1.0.0_all.ipk
ares-launch --device <nombre> com.connectworld.app
```

También podés probar en el **webOS TV Simulator**.

## Notas de plataforma

- **Teclas remoto**: Back = `10009` (Tizen) / `461` (webOS); flechas/Enter estándar;
  teclas de media registradas en Tizen vía `tizen.tvinputdevice` (`src/tv/keys.ts`).
- **Magic Remote (LG)**: funciona como puntero (hover) además del D-pad; las tarjetas
  responden a click y a foco.
- **`.mkv`**: los episodios pueden venir en `.mkv`. `<video>` no lo soporta de forma
  universal; en TV el pipeline nativo suele reproducirlo, pero **probar temprano**.
  Si falla, considerar la API AVPlay (Tizen) en vez de `<video>`.
- **Rendimiento**: foco con `transform` (GPU), imágenes `loading="lazy"`, paginación
  client-side. Revisar en TVs de gama baja.

## Modo demo (para la revisión de las tiendas)

El botón **"Ver demo"** del login carga contenido público reproducible (MP4 de Google +
HLS de Mux/Apple) definido en `src/api/demoData.ts`. Permite al revisor ver el flujo
completo sin un servidor Xtream. Igual conviene dar credenciales de prueba reales en las
notas del revisor.

## Listado de tienda (texto sugerido)

- **Nombre**: Connect World
- **Categoría**: Entretenimiento / Video
- **Descripción corta**: Reproductor multimedia para servicios compatibles con Xtream Codes.
- **Descripción larga**: Connect World es un reproductor multimedia. Ingresá la URL de tu
  proveedor, usuario y contraseña para acceder a tu contenido. La app no provee ni aloja
  contenido; solo reproduce el del servicio que configure el usuario.
- **Clasificación de edad**: completar el cuestionario de cada portal (la app incluye control
  parental por PIN).
- **Política de privacidad**: (URL pública requerida) — la app guarda credenciales y progreso
  solo en el dispositivo (localStorage); no envía datos a servidores propios.

## Checklist de submission

**Común**
- [ ] `npm run build` sin errores
- [ ] Ícono `platform/icon.png` (512×512) ✓
- [ ] Capturas (Samsung 1920×1080 · LG 1280×720)
- [ ] URL de política de privacidad
- [ ] Credenciales de prueba para el revisor (o usar "Ver demo")

**Samsung (Tizen)**
- [ ] Tizen Studio + certificado `ConnectWorldCert` creado en Seller Office
- [ ] `package` id (10 chars) puesto en `platform/tizen/config.xml`
- [ ] `.wgt` firmado (`npm run pack:tizen`) y probado en TV real
- [ ] App creada y subida en seller.samsungapps.com

**LG (webOS)**
- [ ] webOS CLI instalado y TV en Developer Mode (`ares-setup-device`)
- [ ] `id`/`vendor`/`version` correctos en `platform/webos/appinfo.json`
- [ ] `.ipk` (`npm run pack:webos`) probado en TV real
- [ ] App subida en seller.lgappstv.com
