---
trigger: glob
globs: frontend/
---

# Project Context: frontend

**Last Updated**: 2026-04-14
**Updated By**: System

## Project Identity

- **Name**: frontend
- **Type**: web-app
- **Purpose**: Frontend application for RealmForge, an AI-native interactive storytelling platform.
- **Domain**: AI Storytelling Platform

## Technology Stack

### Languages & Versions
- TypeScript: 5.9.2
- Node.js: 22-alpine (via Dockerfile)

### Frameworks & Libraries
- Angular: 20.3.0
- TailwindCSS: 4.2.2
- RxJS: 7.8.0

### Storage / Integrations
- Firebase: 11.10.0
- AngularFire: 20.0.1

### Testing
- Karma: 6.4.0
- Jasmine: 5.9.0

## Project Structure

```
.
./.agents
./.agents/skills
./.agents/skills/angular-developer
./.agents/skills/angular-developer/references
./.agents/skills/angular-developer/references/route-guards.md
./.agents/skills/angular-developer/references/component-styling.md
./.agents/skills/angular-developer/references/injection-context.md
./.agents/skills/angular-developer/references/testing-fundamentals.md
./.agents/skills/angular-developer/references/hierarchical-injectors.md
./.agents/skills/angular-developer/references/signals-guide.md
./.agents/skills/angular-developer/references/dependency-injection.md
./.agents/skills/angular-developer/references/control-flow.md
./.agents/skills/angular-developer/references/loading-strategies.md
./.agents/skills/angular-developer/SKILL.md
./.editorconfig
./README.md
./angular.json
./.dockerignore
./public
./public/favicon.ico
./docker-entrypoint.sh
./.gitignore
./package-lock.json
./package.json
./tsconfig.json
./nginx.conf
./.vscode
./.vscode/extensions.json
./.vscode/launch.json
./.vscode/tasks.json
./tsconfig.spec.json
./src
./src/index.html
./src/app
./src/app/app.spec.ts
./src/app/app.routes.ts
./src/app/app.ts
./src/app/app.css
./src/app/app.config.ts
./src/app/app.html
./src/main.ts
./src/styles.css
./src/environments
./src/environments/environment.ts
```

## API Surface

| Method | Path | Purpose |
|--------|------|---------|
| Frontend Route | `/` | Main entry point (App component), currently no specific child routes configured. |

## Runtime Dependency Graph

```
Browser → Angular Dev Server :4200 → Firebase (Firestore/Auth)
```

- **Angular Dev Server**: Serves the frontend application on port `4200`
- **Firebase**: External service providing NoSQL database and authentication Backend-as-a-Service

## Local Dev Runbook

1. Install dependencies: `npm ci` (or `npm install`)
2. Start development server: `ng serve` (or run within Docker Compose)
3. Open URL: `http://localhost:4200`

## Data Model Overview

### Entities (Cross-Feature)
*(No domain entities defined yet)*

### Tool Definitions
*(No tools defined yet)*

## Domain Glossary

*(No domain-specific terms defined yet)*

## External Integrations

- **Firebase**: Backend-as-a-Service integration mapped via `@angular/fire`.
  - Authentication: Firebase Auth (`getAuth()`)
  - Database: Firestore (`getFirestore()`)
  - Configuration Maps: `src/environments/environment.ts`

## Development Workflow

- **Branch Strategy**: Feature branches numbered `###-feature-name`
- **Commit Convention**: [Document if established]
- **Build Command**: `ng build` (or `npm run build`)
- **Test Command**: `ng test` (or `npm run test`)
- **Lint Command**: [Document from package.json or lint config]
- **Start Command**: `ng serve` (runs on 0.0.0.0:4200 inside Docker)

## Architecture Patterns

- **Code Organization**: Standalone Component Architecture (bootsrap via `bootstrapApplication`), `app.config.ts`, `app.routes.ts`.
- **State Management**: Angular Signals (`import { signal }`) usage observed in root component.
- **Bootstrapping**: Standalone, zone.js included with event coalescing. `provideBrowserGlobalErrorListeners` in use.

## Configuration

- **Config Files**:
  - `angular.json`: Angular CLI build configuration
  - `package.json`: NPM dependencies and scripts
  - `tsconfig.json`, `tsconfig.spec.json`: TypeScript configuration
  - `nginx.conf`: Nginx production web server configuration
  - `Dockerfile`, `docker-entrypoint.sh`: Containerization specs

### Environment Variable Dependency Chain

| Variable | Consumed By | What Breaks If Missing |
|----------|-------------|----------------------|
| `environment.firebase` properties | `src/app/app.config.ts` | Firebase initialization fails, breaking auth and DB access. |

## Known Constraints

- Currently uses mock configurations (e.g. Firebase settings) in development.
- Single root component (`App`); no feature modules or sub-routing implemented yet.

<!-- MANUAL ADDITIONS START -->
<!-- Add any manual context below this line -->
<!-- MANUAL ADDITIONS END -->
