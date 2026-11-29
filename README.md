# ControlPro

**Laravel publicado:** https://controlpro-mariah.onrender.com

Sistema en español para una agencia de alquiler de vehículos. Servicio Render Free y PostgreSQL 17 en Neon Free, sin contratar planes de pago. Puede dormir sin uso y tardar al volver a abrir; ambos planes tienen cuotas gratuitas.

[PDF con logo y capturas](docs/ControlPro_Documentacion.pdf) · [Instalación Laravel](laravel/README.md) · [Análisis y diagramas](docs/ANALISIS_DISENO.md) · [Guion de exposición](docs/GUION_EXPOSICION.md) · [Evidencia HTTP](evidencias/api-laravel-publicada.json)

## Funciones y arquitectura

Resumen, Clientes, Vehículos, Reservas, Seguimientos, Alquileres, Pagos, Mantenimiento, Reportes y Configuración. Siete módulos con CRUD SQL y API JSON. Cuentas administrativas o de consulta, sin registro público. Contraseñas hash, sesión, CSRF y permisos en servidor.

Placas únicas, fechas sin cruces, conversión de reservas conservando pagos y devolución con kilometraje. Solo Efectivo, Transferencia y Cheque; garantías y cheques pendientes separados de los cobros de alquiler. Reportes PDF/DOCX/XLSX, cuenta, contraseña, copia de datos y modo claro/oscuro. Cuatro registros ficticios por módulo en la publicación inicial.

Laravel 12 MVC: rutas → controladores y permisos → servicio → Eloquent/SQL → Blade/JSON. Bootstrap, Chart.js, SweetAlert2 y Font Awesome incluidos localmente con licencias. Código PHP en laravel/. SQLite local y PostgreSQL publicado. No hay contraseña administrativa predeterminada en el código.

## Verificación

- Suite local: **16 pruebas, 74 aserciones**, con SQLite y PHP 8.4.28.
- Publicación: **17 comprobaciones HTTP** de CRUD, CSRF, placas, fechas, pagos, conversión e integridad.
- Diez módulos con HTTP 200; API sin sesión 401.
- Cliente ficticio y sesión conservados después de un nuevo despliegue; dato temporal eliminado al terminar.
- Docker PHP/Apache construido y ejecutado en Render; migraciones reales en PostgreSQL.
- Capturas de la publicación en tamaños emulados 1440×1000, 820×1180 y 390×844, sin desborde móvil. Las solicitudes se retransmitieron mediante el verificador por las restricciones de red del navegador de pruebas; se conservaron las respuestas reales del servidor.

No se afirma una suite PHPUnit completa sobre PostgreSQL: el entorno local bloqueó el puerto TCP 5432. Las migraciones y reglas del negocio se comprobaron desde el servicio real. Ver evidencias/api-laravel-publicada.json y evidencias/laravel-pruebas.txt.

## Offline y versión anterior

Configuración permite abrir /offline/: PWA con IndexedDB y caché, independiente de SQL. Prepararla una vez con conexión. No sincroniza automáticamente datos ni cuentas con la nube. Prueba offline local: 19 recursos y recarga sin red.

La PWA anterior continúa en https://controlpro-alquileres.ing-jeanfamilia.chatgpt.site y su API independiente en https://controlpro-api-mariah.ing-jeanfamilia.chatgpt.site. Los registros del usuario no se importaron ni reemplazaron al publicar Laravel.

dist/, api/, server.cjs y tests Node corresponden a esa versión anterior. Para ejecutarla: node server.cjs y abrir http://127.0.0.1:8799; crear una cuenta local propia, independiente de los accesos remotos.

## Despliegue y privacidad

Consultar [PUBLICACION_GRATUITA.md](docs/PUBLICACION_GRATUITA.md). No subir .env, claves, contraseñas, bases SQLite, respaldos ni datos personales. La copia pública no incluye credenciales del servidor. Recibos operativos, no facturas fiscales.

La grabación y exposición final corresponden a la estudiante.
