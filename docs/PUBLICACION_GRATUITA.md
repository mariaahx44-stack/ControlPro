# ControlPro sin pagos: Render Free + Neon Free

Objetivo autorizado: publicar Laravel sin contratar planes de pago. El servicio usa Render Free (`plan: free`) y PostgreSQL externo en un proyecto Neon Free. No se crea un disco de Render ni una base de Render que caduque a los 30 días. La implementación SQLite sigue disponible para uso local o un servidor con disco persistente.

## Preparación

- Render: My Workspace, confirmado por la usuaria. Región elegida después de conocer la región del proyecto Neon.
- Repositorio `mariaahx44-stack/ControlPro`, rama `feat/laravel-entrega`.
- Dockerfile `laravel/Dockerfile`; contexto Docker `laravel`.
- Variables de servidor: `APP_ENV=production`, `APP_DEBUG=false`, `DB_CONNECTION=pgsql`, `DB_SSLMODE=require`, `SESSION_DRIVER=database`, `CACHE_STORE=database`, `TRUST_HOSTING_PROXY=true`, `SESSION_SECURE_COOKIE=true`.
- Variables privadas: `APP_KEY` estable, `DB_URL` PostgreSQL con TLS y credenciales, `APP_URL` HTTPS real. Nunca incluirlas en archivos públicos o logs.
- Para el primer despliegue sin consola SSH, `INITIAL_ADMIN_USERNAME`, `INITIAL_ADMIN_EMAIL` y `INITIAL_ADMIN_HASH` (hash, no contraseña en claro). El comando inicializa la cuenta solo si no existe administración y nunca restablece una contraseña ya cambiada. Retirar esas variables después de comprobar el acceso inicial.

El arranque ejecuta migraciones en PostgreSQL y sirve Laravel con Apache. Sesiones y datos permanecen en la base externa cuando Render duerme o reinicia. Los archivos temporales y cachés de vistas se reconstruyen. No se ofrece carga de archivos locales como almacenamiento permanente.

## Límites gratuitos

Render Free puede dormir tras 15 minutos sin tráfico y tardar aproximadamente un minuto en volver a responder. Tiene límites mensuales de uso y no es una garantía de servicio para producción. Neon Free tiene sus propias cuotas de almacenamiento, cómputo y transferencia. No realizar upgrades ni agregar tarjeta para ampliar cuotas. Si se alcanza un límite, conservar respaldos y pausar/reducir uso en lugar de contratar un plan.

Fuentes: https://render.com/docs/free.md y https://neon.com/pricing

## Estado y verificación

Esta guía prepara la publicación; no certifica que ya esté desplegada. Antes de dar un enlace como terminado: validar la construcción Docker, migraciones PostgreSQL, login, CRUD, permisos, exportaciones, HTTPS y persistencia después de un redeploy. Mantener la PWA anterior y sus datos intactos. El espacio offline sigue siendo independiente de la base de datos SQL.
