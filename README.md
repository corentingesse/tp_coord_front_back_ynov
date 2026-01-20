# Coordination frontend / backend

## Contenu du repository
Ce repository est constitué d'une application fullstack :
- Base de donnée **Postgresql** accessible sur le port `5440`
- Backend **Flask** accessible sur le port `5005`
- Frontend **Next JS** accessible sur le port `3000`

Le backend utilise l'ORM SQLAlchemy et possède trois modèles :
- User
- Company
- Product

Le frontend permet le CRUD du modèle *Product*

## Prérequis
La stack nécessite `docker` et `docker compose` pour fonctionner.

## Lancement de la stack
Veuillez réaliser les étapes suivantes pour executer la stack :
- **Backend** : Créez un fichier `.env` à partir du `.env-template` et complétez le avec les informations nécessaires.
- **Frontend** : Créez un fichier `.env.local` à partir du `.env-template` et complétez le avec les informations nécessaires.

Pour lancer la stack, executez la commande suivante :  
`docker compose watch`

Au lancement, le service `db_migration_tp_coord_front_back` s'occupera d'appliquer les migrations de base de données managées par `SQLAlchemy`.

## Utilisation
Après le lancement, accèdez au backend flask à l'URL suivante pour vous créer un compte http://localhost:5005/register. Vous pourrez ensuite aller sur http://localhost:5005/login pour vous connecter.
L'API swagger est disponible à l'URL suivante :  
http://localhost:5005/apidocs

## Hasura : sauvegarde / restauration des metadata (rôles, permissions, etc.)

Le service Hasura est accessible sur `http://localhost:8080` (console: `http://localhost:8080/console`).

### Où sont sauvegardées les metadata ?

Les exports Hasura sont versionnés dans le repo :
- **Metadata** : `backend/hasura/metadata/`
- **Migrations** : `backend/hasura/migrations/`
- **Seeds** : `backend/hasura/seeds/`

### Prérequis (Hasura CLI)

L’export/apply des metadata se fait via le CLI Hasura depuis WSL/Linux :

```bash
cd backend/hasura
hasura version
```

Le fichier `backend/hasura/config.yaml` pointe sur Hasura en local (`http://localhost:8080`).

### Exporter les metadata (après un changement dans la console)

Après avoir modifié des rôles/permissions/tables dans la console Hasura :

```bash
cd backend/hasura
export HASURA_GRAPHQL_ADMIN_SECRET="VOTRE_SECRET" # identique à celui du .env utilisé par docker compose
hasura metadata export
```

Vérifiez que `backend/hasura/metadata/` contient de nouveaux fichiers (et que `git status` voit les changements).

### Restaurer / réappliquer les metadata (après rebuild/restart)

Si vous reconstruisez/redémarrez les conteneurs, vous pouvez réappliquer l’état stocké dans le repo :

```bash
cd backend/hasura
export HASURA_GRAPHQL_ADMIN_SECRET="VOTRE_SECRET"
hasura migrate apply
hasura metadata apply
# optionnel si vous utilisez des seeds :
hasura seed apply
```

### Note importante (volume Postgres)

Le Postgres de ce projet persiste via un volume (`./dockerdata/postgres`). Donc, même après un rebuild,
les metadata peuvent déjà être présentes dans la base. Pour tester une restauration "from scratch", partez
d'une base vierge (attention : cela supprime les données) puis réappliquez :

```bash
docker compose down -v
docker compose up -d
cd backend/hasura
export HASURA_GRAPHQL_ADMIN_SECRET="VOTRE_SECRET"
hasura migrate apply
hasura metadata apply
```

## Frontend : Génération automatique des types TypeScript depuis Hasura

Le frontend utilise **GraphQL Code Generator** pour générer automatiquement les types TypeScript à partir du schéma GraphQL Hasura.

### Principe

- **Hasura** expose un schéma GraphQL (`http://localhost:8080/v1/graphql`)
- Les **queries/mutations GraphQL** sont définies dans `frontend/src/graphql/queries/*.graphql`
- **GraphQL Code Generator** lit le schéma + les queries et génère des types TypeScript dans `frontend/src/generated/graphql.ts`

### Installation des dépendances

Dans le dossier `frontend/` :

```bash
npm install
```

Les dépendances nécessaires sont déjà dans `package.json` :
- `@graphql-codegen/cli`
- `@graphql-codegen/typescript`
- `@graphql-codegen/typescript-operations`
- `@graphql-codegen/typescript-graphql-request`
- `graphql-request`

### Configuration

Le fichier `frontend/codegen.yml` configure la génération :

- **Schéma** : `http://localhost:8080/v1/graphql` (avec admin-secret pour la génération)
- **Documents** : `src/graphql/**/*.graphql`
- **Sortie** : `src/generated/graphql.ts`

### Variables d'environnement

Dans `frontend/.env.local`, ajoutez :

```env
HASURA_GRAPHQL_ADMIN_SECRET=votre_secret_hasura
NEXT_PUBLIC_HASURA_URL=http://localhost:8080/v1/graphql
```

⚠️ Le `admin-secret` est utilisé uniquement pour générer les types (dev), pas en production.

### Générer les types

```bash
cd frontend
npm run codegen
```

Génère `src/generated/graphql.ts` avec tous les types TypeScript typés.

### Mode watch (développement)

Pour régénérer automatiquement les types à chaque modification :

```bash
npm run codegen:watch
```

### Utilisation dans le code

Exemple avec `graphql-request` :

```typescript
import { getGraphQLClient } from '@/graphql/client';
import { GetProductsQuery, GetProductsDocument } from '@/generated/graphql';

const client = getGraphQLClient(token, 'user');
const data = await client.request<GetProductsQuery>(GetProductsDocument);

// data.products est typé automatiquement 🎉
data.products[0].name // autocomplétion + vérification de types
```

### Structure des queries GraphQL

Les queries sont dans `frontend/src/graphql/queries/` :

- `getProducts.graphql` - Liste tous les produits
- `getProduct.graphql` - Récupère un produit par ID
- `createProduct.graphql` - Crée un produit
- `updateProduct.graphql` - Met à jour un produit
- `deleteProduct.graphql` - Supprime un produit

### Typage basé sur les permissions Hasura

Pour générer des types selon un rôle spécifique (ex: `user`, `admin`), modifiez temporairement `codegen.yml` :

```yaml
schema:
  - http://localhost:8080/v1/graphql:
      headers:
        x-hasura-role: user  # génère uniquement les champs accessibles au rôle "user"
        x-hasura-admin-secret: ${HASURA_GRAPHQL_ADMIN_SECRET}
```

Les champs non autorisés n'apparaîtront même pas dans les types générés.

### Workflow recommandé

1. **Modifier le schéma Hasura** (ajouter table, permission, etc.)
2. **Exporter les metadata** : `cd backend/hasura && hasura metadata export`
3. **Régénérer les types** : `cd frontend && npm run codegen`
4. **TypeScript détecte les erreurs** si les queries ne correspondent plus au schéma
5. **Corriger les queries** si nécessaire
6. **Régénérer** : `npm run codegen`

### Avantages

✅ **Autocomplétion** complète dans l'IDE  
✅ **Erreurs de compilation** si les queries ne correspondent plus au schéma  
✅ **Refactoring sûr** : si Hasura change, TypeScript vous alerte  
✅ **Documentation automatique** : les types servent de documentation

## Sécurisation : connexion JWT (Backend)

Le backend supporte une authentification **JWT** pour les appels API (adapté au frontend).

### Obtenir un token

`POST /api/auth/login` avec un body JSON :

```json
{ "username": "mon_user", "password": "mon_mdp" }
```

Réponse :
- `access_token` : JWT à envoyer dans le header `Authorization`
- `user` : infos utilisateur

### Utiliser le token

Ajoutez le header :
- `Authorization: Bearer <access_token>`

### Endpoints

- `POST /api/auth/login` : récupère un JWT
- `GET /api/auth/me` : retourne l’utilisateur courant (**JWT requis**)

### Routes protégées

Les écritures sur l’API Products sont protégées (**JWT ou session flask-login**) :
- `POST /api/product/`
- `PUT/PATCH /api/product/<id>`
- `DELETE /api/product/<id>`

Les lectures (`GET`) restent publiques.

### Configuration

Le JWT est signé avec `SECRET_KEY` (ou `JWT_SECRET`) côté backend.
En production, définissez **obligatoirement** une valeur forte dans votre `.env`.