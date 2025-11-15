# Tienda de Ropa Angular

Este repositorio contiene una tienda de ropa dividida en dos partes:

- **frontend/**: aplicación Angular que muestra la tienda y el flujo de compra.
- **backend/**: servidor Node/Express que integra **Stripe** para pagos y **Firebase** para guardar pedidos.

---

## Requisitos previos

- [Node.js](https://nodejs.org/) (versión LTS recomendada)
- npm (incluido con Node)
- Angular CLI instalada globalmente:

```bash
npm install -g @angular/cli
```

---

## Instalación de dependencias

Desde la raíz del proyecto (`clothes-store`), instala las dependencias de cada parte:

```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

> Solo necesitas ejecutar `npm install` la primera vez (o cuando cambien las dependencias).

---

## Configuración del backend

En la carpeta `backend/` debes configurar tus credenciales y claves de API a través de variables de entorno.

1. Crea un archivo `.env` dentro de `backend/` (este archivo ya está en `.gitignore` y **no se subirá al repositorio**).
2. Dentro de `.env`, define tus claves, por ejemplo:

```bash
STRIPE_SECRET_KEY=sk_test_tu_clave
STRIPE_WEBHOOK_SECRET=whsec_tu_clave
PORT=4242
```

3. Para Firebase Admin tienes dos opciones:
   - Configurar la variable `GOOGLE_APPLICATION_CREDENTIALS` apuntando a tu archivo de credenciales JSON.
   - O usar otra forma de inicializar `firebase-admin` según tu entorno.

Asegúrate de **no** commitear el archivo de credenciales JSON; ya está ignorado en `.gitignore`.

---

## Ejecutar el backend

Desde la raíz del proyecto:

```bash
cd backend
npm start
```

Esto levanta el servidor en `http://localhost:4242` (o en el puerto definido en `PORT`).

---

## Ejecutar el frontend

En otra terminal, desde la raíz del proyecto:

```bash
cd frontend
npm start
# o
ng serve
```

Por defecto la aplicación estará disponible en:

- `http://localhost:4200/`

El frontend está configurado para llamar al backend en `http://localhost:4242`.

---

## Flujo típico de desarrollo

1. Arrancar el backend:
   ```bash
   cd backend
   npm start
   ```
2. Arrancar el frontend en otra terminal:
   ```bash
   cd frontend
   npm start
   ```
3. Abrir `http://localhost:4200/` en el navegador y desarrollar normalmente.

Para más detalles específicos del frontend (comandos de build, tests, etc.), revisa `frontend/README.md`.
