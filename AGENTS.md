# Guía de desarrollo del servidor

Estas reglas aplican a todo el repositorio. Usá Node 24, npm, TypeScript estricto y ESM. Conservá los imports relativos con extensión `.js`, los finales LF y `package-lock.json`.

## Antes de modificar código

1. Leé el módulo afectado y seguí el recorrido desde la ruta hasta la respuesta. Identificá quién consume el contrato y qué comportamiento debe conservarse.
2. Buscá una operación similar, sus esquemas, errores y consultas. Reutilizá las convenciones existentes.
3. Identificá qué responsabilidad cambia y elegí el lugar más específico que la contiene. Limitá el cambio a lo necesario para resolver la tarea.

## Dónde ubicar cada responsabilidad

| Responsabilidad                                          | Ubicación                          |
| -------------------------------------------------------- | ---------------------------------- |
| Arranque, señales y cierre de recursos                   | `src/server.ts`                    |
| Configuración de Express y orden de middlewares globales | `src/app.ts`                       |
| Montaje de routers y prefijos                            | `src/routes.ts`                    |
| Rutas, reglas, operaciones y consultas de un dominio     | `src/modules/<dominio>/`           |
| Validación HTTP reutilizable, errores y 404              | `src/middlewares/` y `src/errors/` |
| Entorno y logger                                         | `src/config/`                      |
| Cliente Prisma y conexión compartida                     | `src/database/prisma.ts`           |
| Registro de OpenAPI y montaje de Swagger UI              | `src/docs/swagger.ts`              |

## Cómo construir un módulo

- Empezá con `<dominio>.routes.ts`. Registrá el router en `src/routes.ts`. Creá otros archivos a medida que aparezcan responsabilidades diferenciadas. Evitá carpetas vacías y capas obligatorias.
- Mantené las reglas y consultas junto al dominio que las conoce. Antes de extraer algo compartido, preguntate quién debería cambiarlo si cambia la regla. Si hay un dueño claro, exponé una función desde ese módulo.
- Para colaborar entre módulos, llamá a la operación pública del módulo responsable. Evitá importar su router, replicar sus consultas o depender de sus archivos internos. Si aparece un ciclo, revisá qué operación debería coordinar ambos módulos.
- Evitá directorios globales de controladores, repositorios o servicios. Reservá los componentes compartidos para responsabilidades técnicas que funcionen sin conocer un dominio concreto.

## Cuándo separar la lógica

- **HTTP.** El handler interpreta la entrada validada, llama a la operación y traduce el resultado a una respuesta. Extraé un controlador si el archivo de rutas se vuelve difícil de recorrer.
- **Operaciones.** Cuando una acción coordine varias decisiones, escrituras o integraciones, extraela a una función con verbo y objeto, como `cancelOrder`. Recibí datos tipados y devolvé un resultado que también pueda consumir otro proceso sin construir un `Request` o un `Response`.
- **Reglas de negocio.** Si una restricción seguiría vigente al cambiar Express o PostgreSQL, expresala en una función independiente del transporte y del ORM. Por ejemplo, Zod valida el formato de un identificador y la regla de negocio decide si el estado actual permite cancelar un pedido.
- **Persistencia.** Una consulta simple puede quedarse junto a la operación. Extraé consultas complejas o repetidas a funciones del módulo o a `<dominio>.repository.ts`. Usá nombres que expresen qué datos necesitás. Evitá repositorios genéricos que repliquen la API de Prisma.
- **Integraciones.** Aislá el SDK, las credenciales y la traducción de errores externos en un archivo específico de la integración. La operación decide qué hacer si el proveedor falla.

Una función alcanza cuando separa bien las responsabilidades. Incorporá interfaces, clases o adaptadores adicionales solo si resuelven una necesidad concreta. Evitá imponer contenedores de inyección, puertos o una jerarquía fija de capas.

## Contratos HTTP y validación

1. Definí esquemas Zod para los segmentos que use la ruta. Aplicá `validate` a `body`, `query` y `params` según corresponda. Consumí `res.locals.validated` para conservar transformaciones y valores predeterminados.
2. Inferí tipos desde los esquemas cuando coincidan con los datos de la operación. Hacé un mapeo explícito si cambia el significado, el formato o el conjunto de campos permitidos.
3. Elegí los campos que se pueden escribir y devolver. Evitá pasar el cuerpo completo a Prisma o exponer automáticamente todas las columnas de una fila.
4. Registrá la operación en OpenAPI reutilizando los esquemas Zod. Documentá estados HTTP, campos opcionales y anulables, límites, defaults y errores observables. Usá ejemplos ficticios que coincidan con el JSON real.
5. Actualizá implementación, esquemas y documentación juntos. Si una integración requiere explicar secuencias o decisiones que Swagger no expresa, agregá un `API.md` en el módulo y enlazalo desde el README. Evitá duplicar el contrato.

## Datos y migraciones

- Reutilizá el cliente centralizado. Seleccioná los campos necesarios y evitá una consulta por elemento cuando una sola consulta resuelva el conjunto.
- Agrupá en una transacción las escrituras que deban completarse o revertirse juntas. Usá el cliente transaccional en todas ellas. Mantené las llamadas a proveedores externos fuera de la transacción.
- Editá `prisma/schema.prisma`, ejecutá `npm run prisma:validate` y regenerá con `npm run prisma:generate`. Nunca edites ni versiones `src/generated/prisma/`.
- Cuando cambie la estructura de la base, creá una migración con `npm run prisma:migrate -- --name nombre_del_cambio` en desarrollo. Revisá el SQL, el impacto sobre datos existentes y los contratos afectados. Versioná la migración y conservá intactas las ya aplicadas en entornos compartidos.
- En producción usá `npm run prisma:deploy` durante el predeploy. El arranque de la aplicación debe funcionar sin ejecutar migraciones.

## Errores, registros y configuración

- Usá `AppError` para errores operativos con código estable y mensaje público. Dejá que Express 5 propague los fallos asíncronos al middleware global. Capturá errores localmente cuando puedas recuperarte o traducirlos a una condición conocida.
- Conservá el formato común `{ error: { code, message, requestId } }`. Evitá exponer trazas, SQL, errores internos de Prisma o rutas del sistema.
- Usá `req.log` durante la petición y el logger central fuera de ella. Conservá el identificador de `X-Request-Id`. Registrá módulo, operación y resultado cuando aporten contexto. Evitá duplicar el registro del mismo fallo.
- Omití contraseñas, tokens, cookies, cabeceras de autorización, cadenas de conexión, cuerpos completos y datos personales innecesarios.
- Validá variables en `src/config/env.ts`. Consumí `env` desde la aplicación y actualizá `.env.example` y el README al cambiar la configuración. Usá valores ficticios en ejemplos.
- Conservá Helmet, CORS explícito, límites de tamaño y frecuencia, y Swagger desactivado por defecto en producción. Ajustá la confianza en proxies solo después de verificar la topología del despliegue.

## Disponibilidad y cierre

- `GET /health` es la comprobación de disponibilidad de Railway. Mantené la consulta simple a PostgreSQL y las respuestas documentadas 200 y 503. Esta ruta técnica puede consultar Prisma directamente.
- Incluí únicamente dependencias imprescindibles para atender tráfico. Una integración opcional caída no debería impedir el despliegue.
- Al agregar recursos persistentes, definí cómo cerrarlos ante SIGINT y SIGTERM. Dejá de aceptar solicitudes, permití que terminen las activas dentro del plazo y liberá conexiones. Evitá usar `process.exit()` como mecanismo normal de cierre.

## Dependencias y entrega

- Antes de instalar una librería, evaluá si el stack actual cubre el caso y revisá compatibilidad, mantenimiento y seguridad. Conservá Prisma CLI disponible después de instalar solo dependencias de producción.
- Mantené el starter libre de módulos de ejemplo, autenticación, colas, infraestructura adicional y suites de pruebas salvo requisito explícito.
- Limitá el pre-commit a archivos preparados. Mantené los workflows en `.github/` y la compilación de CI independiente de PostgreSQL y secretos.
- Excluí del repositorio archivos de entorno locales, logs, compilados y artefactos temporales.

## Antes de entregar

Para cambios de código, ejecutá desde la raíz del repositorio los siguientes controles.

```sh
npm run prisma:generate
npm run prisma:validate
npm run typecheck
npm run lint
npm run format:check
npm run build
```

Verificá manualmente el camino exitoso y los errores relevantes de cada ruta modificada. Compará el estado y el JSON con OpenAPI. Si cambió el arranque, comprobá también `npm run dev`, `npm start` y `/health`. Para cambios solo de documentación, verificá el formato y contrastá rutas y comandos con el proyecto.

Informá qué cambió, qué comprobaste y qué quedó sin verificar. Si falla un control, corregí la causa o explicá el bloqueo. Evitá silenciar reglas de lint o relajar tipos para ocultar el problema.
