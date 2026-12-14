# Express Backend Starter

Base modular para APIs REST e integraciones con Node.js 24, npm, Express 5, TypeScript estricto y ESM. Usa PostgreSQL, Prisma 7, Zod 4, Pino y Swagger UI.

## Primer arranque

Usá Node 24 (ver `.nvmrc`), Git y una base PostgreSQL de desarrollo. Desde la raíz del repositorio, copiá `.env.example` a `.env` si todavía no existe. En PowerShell podés usar `Copy-Item .env.example .env`. Ajustá `DATABASE_URL` a tu base local antes de migrar.

```sh
npm install
npm run prisma:migrate
npm run dev
```

El esquema inicial no tiene modelos. Si todavía no necesitás tablas, podés omitir la migración. El servidor escucha en el puerto 3000 por defecto. Al guardar cambios en archivos importados, tsx lo reinicia.

- [GET /health](http://localhost:3000/health) ejecuta `SELECT 1`. Devuelve 200 si PostgreSQL responde y 503 si falla la conexión.
- [Swagger UI](http://localhost:3000/docs/) carga la [especificación OpenAPI](http://localhost:3000/docs/json). Sin rutas de negocio, `/` devuelve 404.

## Entorno

| Variable                | Uso y valor predeterminado                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| NODE_ENV                | development, test o production. Predeterminado development.                                                |
| PORT                    | Puerto HTTP entre 1 y 65535. Predeterminado 3000.                                                          |
| DATABASE_URL            | URL PostgreSQL obligatoria para iniciar la API y migrar. La de ejemplo no crea la base.                    |
| CORS_ORIGINS            | Orígenes exactos separados por comas, sin barra final. Vacío deshabilita CORS.                             |
| LOG_LEVEL               | trace, debug, info, warn, error, fatal o silent. Predeterminado info.                                      |
| SWAGGER_ENABLED         | true o false. Si se omite, se habilita salvo en producción.                                                |
| RATE_LIMIT_WINDOW_MS    | Ventana por IP en milisegundos. Predeterminado 900000.                                                     |
| RATE_LIMIT_MAX_REQUESTS | Límite por ventana. Predeterminado 100 por proceso e IP.                                                   |
| TRUST_PROXY             | false por defecto. true confía en un salto. Usalo solo con un único proxy verificado y sin acceso directo. |

## Comandos

| Comando                                         | Función                                                 |
| ----------------------------------------------- | ------------------------------------------------------- |
| npm run dev                                     | Genera Prisma Client y ejecuta tsx watch.               |
| npm run build                                   | Genera el cliente y compila a dist.                     |
| npm start                                       | Ejecuta dist/server.js con Node. Requiere build previo. |
| npm run typecheck                               | Verifica tipos sin emitir archivos.                     |
| npm run lint / npm run lint:fix                 | Revisa código o aplica correcciones de ESLint.          |
| npm run format / npm run format:check           | Aplica o verifica Prettier.                             |
| npm run prisma:generate                         | Regenera el cliente tras cambiar el esquema.            |
| npm run prisma:validate / npm run prisma:format | Valida o formatea el esquema.                           |
| npm run prisma:migrate                          | Crea y aplica migraciones en desarrollo.                |
| npm run prisma:deploy                           | Aplica migraciones pendientes con migrate deploy.       |
| npm run prisma:studio                           | Abre Prisma Studio.                                     |
| npm run prepare                                 | Instala Husky localmente. npm lo ejecuta al instalar.   |

Tras clonar, generá el cliente antes de usar typecheck o lint por separado. Para agregar tablas, editá `prisma/schema.prisma`, ejecutá `npm run prisma:migrate -- --name nombre_del_cambio` y `npm run prisma:generate`. Revisá y versioná el SQL de `prisma/migrations`. El arranque nunca migra la base.

## Estructura y calidad

`src/app.ts` configura Express y `src/server.ts` controla el proceso y la desconexión. Registrá módulos de `src/modules` en `src/routes.ts`. La configuración, Prisma, los middlewares comunes y OpenAPI viven en `config`, `database`, `middlewares` y `docs` dentro de src.

El pre-commit usa lint-staged sobre archivos preparados. En pushes y PR hacia main, GitHub Actions instala con npm ci, genera y valida Prisma, ejecuta ESLint y Prettier y compila sin base ni secretos. Dependabot revisa npm y Actions cada semana.

## Railway

1. Conectá este repositorio desde GitHub y elegí main. Usá la raíz que contiene package.json y railway.toml. Agregá PostgreSQL y referenciá su DATABASE_URL desde el servicio web.
2. Configurá NODE_ENV=production, HUSKY=0 y los orígenes permitidos. Dejá que Railway asigne PORT. Asegurá las dependencias de desarrollo durante el build. Si npm las omite, usá NPM_CONFIG_INCLUDE=dev en la compilación.
3. Verificá los comandos de railway.toml. El build ejecuta `npm run build`, el predeploy `npm run prisma:deploy` y el inicio `npm start`. Prisma CLI permanece como dependencia de producción. Conservá prisma.config.ts, el esquema y las migraciones en la imagen.
4. En la configuración del servicio, sección Source, activá [Wait for CI](https://docs.railway.com/guides/github-autodeploys). Si no aparece, revisá permisos de GitHub y que CI se ejecute en push a main. Comprobá que /health devuelva 200 dentro de 120 segundos antes de dar por válido el despliegue.
