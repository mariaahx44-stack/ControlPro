# Publicar ControlPro Laravel en Render

**Ruta elegida por la usuaria: sin pagos.** Usar [PUBLICACION_GRATUITA.md](PUBLICACION_GRATUITA.md), Render Free y Neon Free. Los pasos de SQLite con disco de pago se conservan solo como referencia; no están autorizados para contratar.

Estado: contenedor y configuración preparados. **La ruta gratuita ya está desplegada:** https://controlpro-mariah.onrender.com. La configuración SQLite con disco de esta guía no se utilizó. No se crea ni contrata un plan desde estos archivos.

Render puede ejecutar PHP mediante Docker. La base SQLite debe vivir en un disco persistente; el disco requiere un servicio de pago. No desplegar esta versión en almacenamiento efímero: perdería datos al reiniciar. Confirmar el precio del servicio y del disco con la cuenta conectada antes de contratar. Fuente: https://render.com/docs/disks

## Configuración del servicio

- Repositorio: `mariaahx44-stack/ControlPro`.
- Rama: `feat/laravel-entrega`.
- Root directory: `laravel`.
- Runtime: Docker; Dockerfile `./Dockerfile`, contexto `.` dentro de `laravel`.
- Health check: `/up`.
- Un disco persistente montado en `/var/data` (una sola instancia).
- Variables privadas: `APP_KEY` generada una sola vez con `php artisan key:generate --show`; `APP_URL` con la URL HTTPS real; `PERSISTENT_DATA_PATH=/var/data`; `APP_ENV=production`; `APP_DEBUG=false`; `SESSION_SECURE_COOKIE=true`; `TRUST_HOSTING_PROXY=true` (solo detrás del proxy de confianza de Render). No publicar la clave ni copiar el `.env` local.
- `PORT` lo proporciona el servicio; predeterminado 10000. El arranque configura Apache, verifica el disco, ejecuta migraciones no destructivas y prepara las cachés.

No hay contraseña predeterminada. Crear la cuenta en la consola privada del servicio con `php artisan controlpro:usuario`. La aplicación no expone un endpoint de alta pública de administradores. No ejecutar `db:seed` en una agencia real.

## Verificación después del primer despliegue

1. Comprobar HTTPS y `/up`; entrar con la cuenta privada.
2. Crear y editar un cliente ficticio mediante el formulario; observar HTTP 201 y 200 y comprobar permisos de consulta.
3. Reiniciar el servicio y verificar que el registro sigue en SQLite; después eliminarlo.
4. Comprobar formatos de reporte, navegación móvil, protección CSRF y sesión segura.
5. Respaldar la base SQL mediante un procedimiento consistente de SQLite y conservar la APP_KEY de forma privada. La copia JSON de la interfaz excluye usuarios y no sustituye una copia completa de la instalación.

El contenedor usa las imágenes oficiales PHP Apache y Composer, y no copia dependencias locales modificadas. En el entorno actual aún no se ha construido ni ejecutado con Docker; se debe validar su build y arranque en el alojamiento antes de declarar publicada esta versión. La web PWA anterior no se modifica por añadir estos archivos.
