# ControlPro · Guion de exposición y demostración

Duración orientativa: 5 minutos. Usar únicamente datos ficticios. No mostrar contraseñas ni archivos `.env`.

| Tiempo | Qué decir | Qué mostrar |
|---|---|---|
| 0:00–0:35 | «ControlPro organiza una agencia de alquiler de vehículos. Resuelve la dispersión de datos de clientes, disponibilidad, reservas, acuerdos y pagos.» | Login y entrada al Resumen. |
| 0:35–1:10 | «Una administradora puede gestionar los registros. La cuenta de consulta puede leerlos, sin crear ni eliminar información.» | Menú con diez módulos y tarjetas del Resumen. |
| 1:10–2:00 | «Los datos se guardan en SQL mediante una API. Voy a crear un cliente de prueba, buscarlo, modificarlo y eliminarlo.» | CRUD en Clientes; recargar para demostrar persistencia. |
| 2:00–2:35 | «El servidor también valida. Una placa repetida o una devolución anterior a la entrega se rechazan.» | Dos vehículos con la misma placa o fecha inválida en una reserva; mostrar mensaje. |
| 2:35–3:15 | «Las reservas se pueden convertir en alquiler sin perder sus pagos. Solo aceptamos efectivo, transferencia y cheque. Un cheque pendiente no se cuenta como cobrado.» | Detalle de una reserva válida, convertirla y abrir Pagos. |
| 3:15–3:50 | «El reporte muestra alquileres por mes, cobros y mantenimiento. Estos valores no se presentan como utilidad contable.» | Reportes, selector de mes y descargar PDF o Excel. |
| 3:50–4:20 | «Esta versión sigue MVC: rutas, controladores, servicio de negocio, modelos, SQL y vistas. Bootstrap organiza las pantallas; Chart.js grafica y SweetAlert2 confirma acciones.» | Carpetas `laravel/` y botón Consultar API, JSON/estado HTTP. |
| 4:20–4:45 | «La interfaz se adapta a computadora, tableta y móvil. El modo local sin conexión utiliza su propia base en este dispositivo y no sincroniza automáticamente con SQL.» | Cambiar tamaño, abrir menú móvil y Configuración. |
| 4:45–5:00 | «El repositorio incluye código, instalación, pruebas y documentación. Laravel ya tiene enlace público, con PHP en Render Free y PostgreSQL en Neon Free.» | README, PDF y Pull Request de la rama de entrega. |

## Preparación

1. Abrir https://controlpro-mariah.onrender.com (o ejecutar localmente con `php artisan serve`), iniciar sesión con cuenta creada de forma privada y cargar datos ficticios con `db:seed` si se necesita una base de demostración.
2. Reservar un vehículo libre en fechas futuras. No reutilizar fechas ocupadas por los cuatro registros de ejemplo.
3. Crear un cliente nuevo sin relaciones para poder eliminarlo al mostrar el CRUD.
4. Tener abiertas las herramientas de red del navegador. Enviar el formulario y mostrar POST 201 o PUT 200 y la respuesta JSON, sin cookies ni tokens.
5. Mantener una cuenta de consulta para demostrar HTTP 403 al intentar escribir. No mostrar su contraseña.
6. Para mostrar offline, preparar el espacio `/offline/` antes de desconectar. Mostrar sus propios datos y explicar la independencia con SQL.

Las capturas de tamaños de pantalla son emulaciones de navegador, no fotografías de dispositivos físicos. La grabación y la exposición las realiza la estudiante; este guion sirve de apoyo.
