![Logo](./docs/images/logoAndNameRound.png)

## Description

The API which connects the suite of News Nexus (version 08) applications and microservices to the database (NewsNexus08Db).

## Main current task for Claude Code

Build out the API routes and modules in using the docs/version07referenceCode as a reference. This project will be in TypeScript and the code will be kept in the src/ directory. The docs/DATABASE_SCHEMA_OVERVIEW.md file will be used as a reference for the version 08 database schema.

The production files will be in the dist/ directory.

## Set up

1. mkdir TypeScriptExpressJsAPI and `npm init -y`
2. Install Express and tooling

```bash
npm install express
npm install --save-dev typescript ts-node nodemon @types/node @types/express
```

3. Create a `tsconfig.json` file (run `npx tsc --init` or manually make the file in root directory)

Modify tsconfig.json

```json
{
	"compilerOptions": {
		"module": "CommonJS",
		"moduleResolution": "node",
		"esModuleInterop": true,
		"verbatimModuleSyntax": false,
		"outDir": "./dist",
		"rootDir": "./src"
	}
}
```

4. Make src/ and app.ts

```bash
mkdir src
touch src/app.ts
```

5. package.json scripts

```json
  "dev": "nodemon --watch src --exec ts-node src/app.ts",
  "build": "tsc",
  "start": "node dist/app.js"
```

6. Run

- `npm run dev` to start the development server
- `npm run build` to build the project, then `npm start` to start the production server
