# API de vehículos conectada

Base publicada: https://controlpro-api-mariah.ing-jeanfamilia.chatgpt.site

La web abre esta API en **Vehículos > API de vehículos**. Este módulo tiene una flota independiente, almacenada en Cloudflare D1. No importa, reemplaza ni sincroniza la flota local. Clientes, reservas, alquileres y pagos continúan en IndexedDB.

| Método | Ruta | Uso |
| --- | --- | --- |
| GET | /api/health | Estado del servicio y conexión a la base |
| POST | /api/login | Validar usuario y contraseña; devolver token en memoria |
| GET | /api/vehiculos | Consultar hasta 500 vehículos |
| GET | /api/vehiculos/:id | Consultar uno |
| POST | /api/vehiculos | Crear |
| PUT | /api/vehiculos/:id | Reemplazar los campos editables |
| DELETE | /api/vehiculos/:id | Eliminar |

POST y PUT reciben JSON con marca, modelo, matricula, anio, tarifa_diaria (en RD$) y estado. Los estados son disponible, alquilado y mantenimiento. El estado es manual y no crea un contrato. La base conserva el importe en centavos.

Las rutas de vehículos requieren `Authorization: Bearer <token>`. Las mutaciones requieren permiso administrador. Credenciales y token se configuran como secretos del servidor; no están en GitHub. El verificador usa PBKDF2; los intentos fallidos están limitados. CORS autoriza la web publicada y localhost para pruebas. La caché de la última consulta no permite escribir sin conexión.

Pruebas HTTP reales ejecutadas: login 200; sin autorización 401; tarifa inválida 400; creación 201; placa repetida 409; lectura 200; edición 200; eliminación 200; preflight CORS 204. Se eliminó el registro ficticio al terminar. Véase evidencias/api-publicada.txt.

Alcance: prototipo con credenciales administrativas compartidas de API. Para operar con múltiples empleados deben implementarse cuentas individuales, revocación por sesión y auditoría. No hay sincronización automática ni procesamiento de pagos bancarios.
