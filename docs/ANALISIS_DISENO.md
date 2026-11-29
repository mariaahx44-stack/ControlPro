# ControlPro · Análisis y diseño

## Problema y objetivos

Una agencia que guarda clientes, acuerdos, disponibilidad y pagos en notas separadas tarda en atender y puede reservar el mismo vehículo dos veces. ControlPro centraliza esa operación y permite recuperar un acuerdo por cliente.

Objetivos verificables: registrar clientes y vehículos; impedir cruces de fechas; convertir reservas en alquileres conservando pagos; documentar acuerdos; calcular cobros mensuales; consultar desde PC, tableta y móvil; disponer de un espacio local independiente cuando no hay conexión.

Usuarios: administradora (lectura y CRUD) y consulta (solo lectura). Cada persona inicia sesión en Laravel con su propia cuenta. No hay registro público. La usuaria no puede modificar su rol desde Configuración.

## Requisitos

Funcionales: login/logout, gestión de siete entidades, búsqueda, historial de seguimiento, conversión de reservas, devoluciones, tres métodos de pago, reportes mensuales y exportación, cuenta y copia de datos. No funcionales: validación en servidor, contraseñas hash, protección CSRF, restricciones SQL, sesiones, diseño adaptable, mensajes de error y datos ficticios separados de la operación real.

## Modelo de datos

```mermaid
erDiagram
    CLIENTS ||--o{ RESERVATIONS : realiza
    CLIENTS ||--o{ RENTALS : firma
    CLIENTS ||--o{ FOLLOWUPS : recibe
    VEHICLES ||--o{ RESERVATIONS : ocupa
    VEHICLES ||--o{ RENTALS : utiliza
    VEHICLES ||--o{ MAINTENANCES : recibe
    VEHICLES o|--o{ FOLLOWUPS : interesa
    RESERVATIONS o|--o| RENTALS : convierte
    RESERVATIONS o|--o{ PAYMENTS : recibe
    RENTALS o|--o{ PAYMENTS : recibe
```

Cada pago pertenece a una reserva **o** a un alquiler; nunca a ambos. Clientes, vehículos y contratos con relaciones no se eliminan. Los importes se almacenan como enteros en centavos. Las entidades de agencia tienen UUID; usuarios usan el identificador estándar de Laravel. Las tablas users/sessions/cache/jobs y auxiliares son infraestructura, separadas de las siete entidades de agencia.

| Entidad | Campos principales |
|---|---|
| Clientes | Nombre, teléfono, correo, documento único opcional, dirección, estado |
| Vehículos | Marca, modelo, placa única, año, tipo, kilometraje, tarifa, estado operativo |
| Reservas | Cliente, vehículo, inicio, fin, tarifa, días, total, estado, código |
| Seguimientos | Cliente, vehículo opcional, nota, próxima fecha, estado, historial JSON |
| Alquileres | Cliente, vehículo, reserva opcional única, fechas, tarifa, total, kilometraje, devolución |
| Pagos | Contrato, importe, Efectivo/Transferencia/Cheque, concepto, estado, fecha, referencia |
| Mantenimiento | Vehículo, servicio, inicio, fin, costo, estado, nota |

## Arquitectura y flujo

```mermaid
flowchart TD
  B["Navegador: vistas Blade y Bootstrap"] --> R["Rutas web y API autenticadas"]
  R --> C["Controladores y permisos"]
  C --> S["Servicio: validación y reglas"]
  S --> M["Modelos Eloquent y SQL"]
  M --> J["Respuesta JSON o vista"]
  J --> B
  B -. "abrir espacio local" .-> O["PWA: caché e IndexedDB"]
```

El espacio local y SQL no se sincronizan automáticamente. La API Worker pública anterior es un tercer almacén limitado a vehículos. No se transfieren registros del usuario sin un proceso de importación explícito.

## Bocetos y navegación

| Tamaño | Distribución prevista |
|---|---|
| PC | Barra lateral de diez módulos, barra de cuenta, encabezado compacto, tarjetas y tablas |
| Tableta | Menú offcanvas, tarjetas en dos columnas, formulario a dos columnas cuando cabe |
| Móvil | Menú desplegable, tabla principal convertida en tarjetas, campos en una columna |

Recorrido: login → resumen → módulo → nuevo/editar → `fetch` JSON → validación/SQL → confirmación → listado. Un error conserva el formulario y muestra el mensaje. Eliminar solicita confirmación SweetAlert2. Reportes agrupa por mes y muestra alquileres y cobros registrados; no confunde garantías con ingresos ni presenta cobros menos mantenimiento como utilidad contable.

## Entrega y límites

La PWA y la API Worker de vehículos tienen enlaces públicos anteriores. Laravel se entrega ejecutable localmente y publicado en https://controlpro-mariah.onrender.com con Render Free y PostgreSQL en Neon Free. Incluye pruebas y recursos locales de interfaz. No depende del alojamiento estático/Worker anterior. Las capturas corresponden a navegador en tamaños emulados, no certifican pruebas en dispositivos físicos. La exposición y grabación final corresponden a la estudiante.
