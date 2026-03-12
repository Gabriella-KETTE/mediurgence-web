# MediUrgence — Frontend Web

React 18 + Vite 5 + TypeScript — Interface de gestion médicale production-ready.

## Stack

| | |
|---|---|
| Framework | React 18 + Vite 5 |
| Routing | React Router v6 (lazy + guards RBAC) |
| State serveur | TanStack Query v5 |
| State client | Zustand (auth) |
| Forms | React Hook Form + Zod |
| HTTP | Axios (intercepteur refresh token automatique) |
| Charts | Recharts |
| UI | Tailwind CSS + composants custom |
| Fonts | Plus Jakarta Sans · Inter · Arvo (Google Fonts) |
| Icons | Lucide React |

## Démarrage

### Prérequis
- Node.js ≥ 18 **ou** Bun ≥ 1.0
- L'API backend doit tourner sur `http://localhost:3000`

```bash
# Installer les dépendances
npm install   # ou: bun install

# Démarrer en développement (proxy → API :3000)
npm run dev   # ou: bun run dev
```

Ouvre **http://localhost:5173**

## Identifiants par défaut

```
Login    : admin
Password : Admin@123456
```

## Architecture

```
src/
├── lib/
│   ├── api.ts          # Axios client + intercepteur refresh token
│   ├── api/index.ts    # Modules API (auth, patients, consultations, care-plans, users, reports)
│   └── utils.ts        # cn(), formatDate(), calcAge(), ROLE_LABELS…
├── store/
│   └── auth.store.ts   # Zustand — accessToken + user courant
├── hooks/
│   ├── queries.ts      # Tous les hooks TanStack Query
│   └── useToast.ts     # Système de notifications
├── router/
│   └── index.tsx       # Routes + AuthGuard + GuestGuard + RoleGuard
├── components/
│   ├── layout/
│   │   └── AppShell.tsx  # Sidebar + Header adaptatifs par rôle
│   └── shared/
│       └── index.tsx     # Modal, Toast, StatCard, PageHeader, EmptyState…
├── pages/
│   ├── auth/LoginPage.tsx
│   ├── dashboard/DashboardPage.tsx   ← vue différente par rôle
│   ├── patients/{List,Detail}Page.tsx
│   ├── care-plans/CarePlansPage.tsx  ← actions par rôle
│   ├── users/UsersPage.tsx           ← ADMIN only
│   └── reports/ReportsPage.tsx       ← ADMIN/MAJOR/MEDECIN
└── types/index.ts        # Interfaces TypeScript partagées
```

## Vues par rôle

| Page | ADMIN | MAJOR | MEDECIN | INFIRMIER | PATIENT |
|------|:-----:|:-----:|:-------:|:---------:|:-------:|
| Dashboard | Stats complètes | Stats + planning | Mes consultations | Mon planning | Mes soins |
| Patients | ✅ CRUD + delete | ✅ CRUD | ✅ Create/read | 👁 Lecture seule | ❌ |
| Consultations | ✅ | ✅ | ✅ Créer/modifier | 👁 | ❌ |
| Plannings soins | ✅ Créer/supprimer | ✅ Créer/supprimer | 👁 | ✅ Valider ses soins | ✅ Confirmer |
| Rapports | ✅ + Export CSV | ✅ + Export CSV | ✅ Lecture | ❌ | ❌ |
| Utilisateurs | ✅ Gestion complète | ❌ | ❌ | ❌ | ❌ |

## Sécurité

- **Access Token** : stocké uniquement en mémoire (Zustand, non persisté)
- **Refresh Token** : httpOnly cookie, rotation automatique
- **Intercepteur Axios** : refresh silencieux sur 401, queue des requêtes en attente
- **Route guards** : AuthGuard + RoleGuard sur chaque route protégée
- **RBAC UI** : boutons/pages masqués selon le rôle
