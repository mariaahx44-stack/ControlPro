# ControlPro · Laravel MVC

Versión PHP de ControlPro para la entrega académica. Siete módulos con CRUD SQL y API JSON: Clientes, Vehículos, Reservas, Seguimientos, Alquileres, Pagos y Mantenimiento; además Resumen, Reportes y Configuración. Marca ControlPro, colores suaves, navegación adaptable y modo claro/oscuro.

## Ejecutar

Requiere PHP 8.2 o superior, Composer y extensiones PDO SQLite, mbstring, openssl, fileinfo, DOM y XML. Probado con PHP 8.4.28 y SQLite. No requiere Node ni compilar recursos: Bootstrap 5.3.3, Chart.js 4.4.8, SweetAlert2 11.17.2 y Font Awesome Free 6.7.2 se incluyen con sus licencias en `public/vendor`.

Desde esta carpeta:

```sh
composer install
cp .env.example .env
php artisan key:generate
```

En PowerShell, usa `Copy-Item .env.example .env`. Crea `database/database.sqlite` vacío (`New-Item database/database.sqlite -ItemType File` en PowerShell; `touch database/database.sqlite` en Linux/macOS). Configura `DB_CONNECTION=sqlite` y `DB_DATABASE` con su ruta absoluta en tu `.env` privado.

```sh
php artisan migrate
php artisan controlpro:usuario
php artisan serve
```

El comando solicita nombre, usuario, correo y contraseña oculta. No hay contraseña administrativa predeterminada. `php artisan controlpro:usuario --consulta` crea una cuenta de solo lectura. Abre la dirección que muestre `serve`.

Para cargar **cuatro registros ficticios por módulo**, ejecuta `php artisan db:seed` en una base de demostración. El seeder no crea usuarios. No publiques `.env`, contraseñas, archivos SQLite ni respaldos.

## Arquitectura

`routes/web.php` y `routes/api.php` → controladores → `AgencyService` y validación → modelos Eloquent → SQLite → vistas Blade / JSON. Las rutas aceptan exclusivamente los siete módulos definidos en `app/Support/Modules.php`.

- `app/Http/Controllers`: autenticación, dashboard, CRUD y cuenta.
- `app/Models`: usuarios y siete entidades de agencia.
- `database/migrations`: estructura SQL, claves foráneas y restricciones únicas.
- `resources/views`: diez módulos y login adaptables con Bootstrap.
- `public/js/controlpro.js`: formularios `fetch`, errores HTTP y confirmaciones SweetAlert2; gráficas Chart.js.
- `public/js/report-export.js`: exportación de alquileres a PDF, DOCX y XLSX auténticos.

## API REST y permisos

Autenticación por sesión del mismo origen; solicitudes de escritura requieren cookie y token CSRF. El login es `POST /login`. No se comparte con la API Worker publicada ni con el login IndexedDB de la versión anterior.

| Método | Ruta | Resultado |
|---|---|---|
| GET | `/api/{modulo}` | Lista paginada, `data` y enlaces |
| GET | `/api/{modulo}/{uuid}` | Registro individual |
| POST | `/api/{modulo}` | Crear; HTTP 201 |
| PUT | `/api/{modulo}/{uuid}` | Actualizar; HTTP 200 |
| DELETE | `/api/{modulo}/{uuid}` | Eliminar; HTTP 200 |
| POST | `/api/reservas/{uuid}/convertir` | Crear alquiler y conservar pagos |

Módulos válidos: `clientes`, `vehiculos`, `reservas`, `seguimientos`, `alquileres`, `pagos`, `mantenimiento`. Administrador: CRUD; consulta: lectura. HTTP 401 sin sesión, 403 sin permiso, 404 inexistente, 419 CSRF/sesión caducada, 422 validación, 409 conflicto de integridad. El botón **Consultar API** muestra la respuesta JSON real; los formularios guardan mediante `fetch` y muestran el estado HTTP.

Placas únicas; fechas sin cruces entre reservas, alquileres y servicios; importes en centavos; total calculado por el servidor; pago contra un solo contrato; solo Efectivo, Transferencia y Cheque. Los cheques pendientes no cuentan como cobro y las garantías no son ingresos por alquiler. Una devolución exige kilometraje y fecha real. Las relaciones impiden eliminar registros utilizados.

## Offline y publicación

La versión Laravel necesita PHP y acceso al servidor para trabajar con SQL. En Configuración se puede abrir `/offline/`, copia local de la PWA con IndexedDB, caché y respaldo JSON propios. Debe prepararse una vez con conexión. Sus registros y cuentas son **independientes** y no sincronizan automáticamente con SQL. La instalación es posible con HTTPS o localhost.

El sitio publicado sigue siendo la PWA anterior:
https://controlpro-alquileres.ing-jeanfamilia.chatgpt.site

Su API de vehículos publicada permanece independiente. **Laravel publicado:** https://controlpro-mariah.onrender.com (Render Free y Neon Free). Para reproducir el despliegue en otro servidor requiere alojamiento con PHP 8.2+, document root en `laravel/public`, permisos de escritura en `storage` y `bootstrap/cache`, HTTPS, base SQL persistente y variables privadas. El alojamiento estático/Worker actual no ejecuta PHP. Esta rama no modifica registros del sitio publicado.

Para producción: `composer install --no-dev --optimize-autoloader`, establecer `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL` con HTTPS, `SESSION_SECURE_COOKIE=true`, generar clave única, migrar y crear cuenta administrativa de forma privada. Realizar respaldo antes de migraciones. No usar `artisan serve` como servidor público. No cargar el seeder en una agencia real.

## Verificación

```sh
php artisan test
```

Última ejecución local: **16 pruebas, 74 aserciones**, con PHP 8.4.28 y SQLite. Cubren login, permisos, CRUD, placas, fechas, pagos, conversión, navegación y configuración. Los archivos de pruebas usan credenciales ficticias de fábrica, nunca las del usuario.

Las dependencias Composer se excluyen del repositorio. En el entorno restringido de Windows, las comprobaciones de permisos ACL de PHP devolvían falsos negativos; se ajustaron únicamente tres comprobaciones de la copia local de `vendor` para ejecutar las pruebas. Ninguna modificación a dependencias se entrega. En un entorno PHP normal se instala el framework original desde `composer.lock`.

Consulta `../docs/ControlPro_Documentacion.pdf`, `../docs/GUION_EXPOSICION.md` y `../evidencias/`.
