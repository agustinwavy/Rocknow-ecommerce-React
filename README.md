#  Rocknow — E-Commerce de Guitarras

Aplicación web e-commerce desarrollada en **React + Vite** con backend en **Firebase (Authentication + Cloud Firestore)** y despliegue continuo en **Netlify**.

 **Demo en vivo:** [https://rocknow.netlify.app](https://rocknow.netlify.app)

---

## Funcionalidades principales

- **Catálogo dinámico:** Listado de productos con filtrado por ofertas, vista de detalle individual (`/productos/:id`) e indicador de stock en tiempo real.
- **Carrito de compras persistente:** Gestión global de estado mediante Context API (`CarritoContext`), cálculo de subtotales y aplicación de cupones de descuento validados contra Firestore.
- **Autenticación y roles:** Registro e inicio de sesión con Firebase Authentication (`AuthContext`). Rutas protegidas (`ProtectedRoute`) para finalizar compras y acceso restringido al panel de administración.
- **Procesamiento de órdenes y control de stock:** Registro de pedidos en la colección `ordenes` y descuento automático de unidades disponibles en `productos`.
- **Panel de Administración (`/admin`):**
  - Alta, edición y baja (CRUD) de productos y ofertas.
  - Creación y eliminación de cupones de descuento.
  - Visualización y gestión de órdenes de compra recibidas.
- **Seguridad en base de datos:** Reglas de Firestore configuradas para restringir escrituras administrativas y validar actualizaciones de stock.

---

## Tecnologías utilizadas

- **Frontend:** React, React Router DOM, CSS 
- **Backend as a Service:** Firebase Authentication, Cloud Firestore
- **Bundler y Deploy:** Vite, GitHub, Netlify
