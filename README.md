# SafeChips

Plateforme de validation d'idées avant construction — challenge engine, signaux qualifiés, co-fondateurs, IA.

## Stack

| Couche | Technologie |
|--------|-------------|
| Frontend | React 19 + TypeScript + Vite 7 + React Router |
| Backend | Python 3 (`server.py` + `backend/`) + SQLite |
| IA locale | `challenge_engine.py` (templates + scoring) |

## Contrainte de taille

Aucun fichier source ne doit dépasser **500 lignes**. Vérification :

```bash
npm run check:lines
```

## Architecture frontend

```
src/
├── app/
│   ├── AppShell.tsx           # Point d'entrée UI (router + providers)
│   ├── navigation.ts          # Mapping vues ↔ URLs
│   ├── routeRegistry.ts       # Registre central des routes
│   ├── hooks/useAppState.ts   # État global + actions API
│   ├── layouts/RootLayout.tsx # Shell (TopBar, modals, dock)
│   ├── pages/PageRenderer.tsx # Rendu par vue
│   └── providers/
│       ├── AppProvider.tsx    # Bootstrap + context
│       ├── context.tsx        # AppContext + useApp()
│       └── ToastProvider.tsx  # Notifications
├── shared/
│   ├── api/
│   │   ├── http.ts            # fetch bas niveau (request, http.get/post)
│   │   ├── errors.ts          # ApiError, getErrorMessage()
│   │   ├── types.ts           # DTOs requête/réponse
│   │   ├── client.ts          # Façade apiClient
│   │   ├── index.ts           # Export public
│   │   └── endpoints/         # Un fichier par domaine API
│   │       ├── bootstrap.ts
│   │       ├── items.ts
│   │       ├── posts.ts
│   │       ├── social.ts
│   │       └── user.ts
│   ├── hooks/useRunSafe.ts    # Actions async + toast erreur
│   ├── types/                 # Modèles domaine
│   ├── lib/                   # Utils, IA, constantes
│   └── ui/                    # ErrorBoundary, LoadingScreen…
├── features/                  # Un dossier par domaine métier
└── styles/globals.css
```

### Principes

- **Feature-based** : chaque domaine a ses composants dans `features/`
- **Couches séparées** : shell (`app/`), partagé (`shared/`), métier (`features/`)
- **Gestion d'erreurs** : `ApiError` → `useRunSafe` → toasts ; `ErrorBoundary` pour le UI ; `BootstrapError` au chargement
- **React Router** : URLs propres, vue dérivée du pathname via `navigation.ts`
- **Max 500 lignes/fichier** : vérifier avec `npm run check:lines`

### Ajouter une feature

1. Créer `src/features/ma-feature/MaPage.tsx`
2. Ajouter la route dans `src/app/routeRegistry.ts` et `src/app/navigation.ts`
3. Brancher le rendu dans `src/app/pages/PageRenderer.tsx`
4. Appeler l'API via `apiClient` dans `useAppState.ts` (ou un hook dédié)

### Ajouter un endpoint API

**Frontend** — créer ou étendre un fichier dans `src/shared/api/endpoints/`, puis l'exposer via `apiClient` dans `client.ts`.

**Backend** — implémenter le handler dans `backend/api/get_handlers.py` ou `post_handlers.py`, l'enregistrer dans `backend/api/routes.py`.

## Démarrage

```bash
# Terminal 1 — API
python3 server.py

# Terminal 2 — Frontend
npm install
npm run dev
```

- Frontend : http://127.0.0.1:5173/
- API : http://127.0.0.1:8000/

## Prochaines étapes (optionnel)

- Extraire des hooks par feature depuis `useAppState.ts` quand une feature grossit
- Migrer le backend vers FastAPI avec routes modulaires
- Tests E2E (Playwright) par feature
- Typage strict des composants migrés (retirer `any` implicites)
