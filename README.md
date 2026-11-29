# ControlPro

**Publicación sin pagos:** [Render Free + Neon Free](docs/PUBLICACION_GRATUITA.md). Configuración preparada; pendiente de conectar Neon y verificar el despliegue.

**Nueva versión de entrega:** [Laravel MVC + SQL + API de siete módulos](laravel/README.md). Incluye Bootstrap, Chart.js, SweetAlert2 y Font Awesome, pruebas y cuenta con permisos. Se ejecuta localmente; su publicación requiere hosting PHP. La web publicada sigue utilizando la PWA anterior.

[Documentación PDF](docs/ControlPro_Documentacion.pdf) · [Análisis y diagramas](docs/ANALISIS_DISENO.md) · [Guion de exposición](docs/GUION_EXPOSICION.md)


Sistema web de gestión para una agencia de alquiler de vehículos. Interfaz en español, adaptable a computadora, tableta y móvil, con modo claro y oscuro y archivos disponibles sin conexión después de la primera carga.

**Web publicada:** https://controlpro-alquileres.ing-jeanfamilia.chatgpt.site

## Alcance actual

Los registros se guardan en IndexedDB dentro de cada navegador. No existe sincronización automática entre dispositivos ; la API de vehículos utiliza su propia base de datos en la nube. El inicio de sesión es local; no equivale a autenticación de servidor. La URL publicada conserva su propia información local y no recibe los datos creados al ejecutar esta copia.

## Módulos

Resumen, Clientes, Vehículos, Reservas, Seguimientos, Alquileres, Pagos, Mantenimiento, Reportes y Configuración.

- CRUD con campos obligatorios y protección de registros relacionados.
- Validación de placas, fechas y disponibilidad; rechazo de cruces de fechas.
- Conversión de reservas en alquileres y registro de devoluciones.
- Pagos únicamente en efectivo, transferencia y cheque; garantías separadas del ingreso.
- Historial de acuerdos y próximos contactos con clientes.
- Reportes mensuales y exportación PDF, DOCX y XLSX.
- Respaldo y restauración locales.
- Cuatro registros ficticios iniciales por módulo para explorar las funciones.

## Ejecutar en la computadora

Requiere Node.js 22 o superior. No necesita instalar paquetes para ejecutar la web.

```bash
node server.cjs
```

Abre http://127.0.0.1:8799 en el navegador. En la primera apertura, crea tu propia cuenta de administración. Después entra con los datos que acabas de elegir.

**Esta copia pública no contiene las credenciales de la propietaria.** Su única adaptación frente al código de la publicación es la configuración inicial de una cuenta local propia, en lugar de incluir un verificador de acceso predefinido. No modifica la web publicada ni sus registros.

## Probar

Desde la raíz del proyecto:

```bash
node test-core.mjs
node test-samples.mjs
node test-render.mjs
```

Las pruebas de plantillas usan un DOM simulado; no sustituyen pruebas visuales reales. Consulta [los resultados](evidencias/pruebas.txt) y el [guion de demostración](evidencias/DEMOSTRACION.md).

## Uso sin conexión e instalación

Abre primero con internet, espera que indique que está preparada para uso sin conexión y luego prueba la aplicación sin red. Para publicación se necesita HTTPS; localhost permite las pruebas locales. El navegador puede ofrecer instalar la PWA. No abras `index.html` directamente como archivo.

Antes de borrar datos del navegador o cambiar de dirección, descarga un respaldo desde Configuración > Respaldos. Restaurar reemplaza los registros del dispositivo; no combina bases de datos.

## Estructura

```text
dist/                 Interfaz, reglas de negocio, IndexedDB, estilos y PWA
docs/                 Documentación académica
evidencias/           Resultados de pruebas y guía de demostración
server.cjs            Servidor local estático
test-core.mjs         Pruebas de reglas del negocio
test-samples.mjs      Integridad de los registros ficticios
test-render.mjs       Pruebas de plantillas y recursos offline
```

## Documentación y evidencias

[Documentación PDF](docs/ControlPro_Documentacion.pdf). Las capturas reales en PC, tableta y móvil y el video de demostración todavía deben adjuntarse. Los datos ficticios de prueba no representan operaciones reales.

## Pendiente para completar la consigna

La API de vehículos está publicada, conectada mediante el botón Vehículos > API de vehículos y probada contra el servidor real. Falta integrar reservas, clientes y pagos al servidor y definir sincronización offline. Consulta [el contrato API](docs/API.md) y [la evidencia HTTP](evidencias/api-publicada.txt).

No subir contraseñas, archivos `.env`, respaldos de producción ni información personal de clientes. Los recibos y comprobantes son operativos internos; no se presentan como facturas fiscales.

## API de vehículos

En Vehículos > API de vehículos, pulsa Conectar API. La publicación de la API tiene credenciales propias; no se incluyen en este repositorio. Crear una cuenta local en esta copia no concede acceso a la API remota. El token se conserva en memoria y se retira al cerrar sesión. Hay caché de la última consulta para lectura sin conexión. No se mezclan ni suben automáticamente los datos locales.

El código backend está en `api/`. La API publicada es https://controlpro-api-mariah.ing-jeanfamilia.chatgpt.site.
