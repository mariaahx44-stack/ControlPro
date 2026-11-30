# ControlPro · Material de demostración

El PDF incorpora el diagrama entidad-relación y bocetos gráficos de computadora, tableta y móvil. El video de apoyo muestra la aplicación publicada con un cliente ficticio, sin grabar información de otros clientes ni contraseñas.

## Abrir el material

- Web: https://controlpro-mariah.onrender.com
- PDF: [ControlPro_Documentacion.pdf](ControlPro_Documentacion.pdf), 20 páginas.
- Video adjunto a la entrega: ControlPro_Demostracion_CRUD_API.webm (1 min 50 s). Sin audio, con instrucciones en pantalla. Se puede abrir en un navegador compatible con WebM.

## Recorrido del video

| Paso | Acción | Evidencia visible |
|---|---|---|
| Crear | Completar y guardar un cliente ficticio | Confirmación de la API, HTTP 201 |
| Consultar | Buscar el registro y abrir su detalle | Datos recuperados del servidor SQL |
| Actualizar | Modificar un teléfono ficticio | Confirmación HTTP 200 |
| Validar | Escribir letras en el teléfono | Rechazo HTTP 422 y mensaje visible |
| API | Consultar JSON del cliente de prueba | HTTP 200 y teléfono válido actualizado |
| Eliminar | Confirmar eliminación del cliente ficticio | La búsqueda queda sin ese registro |

Se usó la sesión administrativa ya iniciada y un filtro específico para no grabar otros registros. Las solicitudes de la captura se retransmitieron mediante el verificador por restricciones de red del navegador de pruebas; las respuestas y operaciones de negocio proceden del servicio publicado.

La preparación del material no equivale a haber expuesto ante el docente. La estudiante debe presentar el trabajo y responder las preguntas. Las páginas 19 y 20 del PDF contienen una guía y un guion de apoyo.
