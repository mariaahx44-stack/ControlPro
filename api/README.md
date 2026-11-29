# Backend de vehículos

Código Worker ESM con base Cloudflare D1. No contiene secretos ni credenciales de la propietaria.

## Probar la lógica

```bash
node test.mjs
```

Requiere Node.js 22.13 o superior con node:sqlite. La prueba utiliza una base temporal y tokens ficticios; no toca la publicación.

## Construir

Configura una publicación propia con `.openai/hosting.json`: `project_id` devuelto por Sites, `d1` igual a `DB` y `r2` nulo. No copies identificadores de otros proyectos. El archivo se crea en tu entorno, no contiene secretos. Ejecuta `node build.mjs`. El resultado es `dist/server/index.js`.

Las migraciones están en drizzle/ y se aplican mediante el flujo de publicación. No se crean tablas durante las peticiones HTTP. El esquema local de prueba está en schema.sql.

## Variables del servidor

ADMIN_USERNAME, ADMIN_HASH, ADMIN_SALT y ADMIN_TOKEN deben configurarse como secretos. ADMIN_TOKEN debe ser aleatorio y tener al menos 32 caracteres. ADMIN_HASH es el verificador PBKDF2-SHA256 de 100000 iteraciones, con ADMIN_SALT; no es la contraseña en texto. ALLOWED_ORIGIN debe coincidir con la URL de tu interfaz.

La API remota está en https://controlpro-api-mariah.ing-jeanfamilia.chatgpt.site. Crear una cuenta administrativa local en el frontend no modifica esas credenciales del servidor.
