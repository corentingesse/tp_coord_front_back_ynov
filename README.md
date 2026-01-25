# Corentin GESSE--ENTRESSANGLE (TP Coordination Frontend / Backend)

Application fullstack moderne avec architecture en microservices utilisant Docker Compose.

## 🏗️ Architecture

L'application est composée de 4 services principaux :

- **Base de données PostgreSQL** (`port 5440`) - Base de données principale
- **Backend Flask** (`port 5005`) - API REST avec authentification JWT
- **Frontend Next.js** (`port 3000`) - Interface React avec TypeScript
- **Hasura GraphQL** (`port 8080`) - API GraphQL avec permissions granulaires

### Stack technique

**Backend :**
- Flask + SQLAlchemy (ORM)
- Flask-RESTX (API documentation Swagger)
- Flask-Migrate (Gestion des migrations)
- Authentification JWT + Flask-Login
- PostgreSQL (psycopg2)

**Frontend :**
- Next.js 16 + React 19
- TypeScript
- TailwindCSS
- Apollo Client (GraphQL)
- GraphQL Code Generator (typage automatique)

**Infrastructure :**
- Docker & Docker Compose
- Hasura GraphQL Engine
- PostgreSQL

## 🚀 Installation rapide

### Prérequis

- [Docker](https://docs.docker.com/get-docker/) et [Docker Compose](https://docs.docker.com/compose/install/)
- Git

### 1. Cloner le repository

```bash
git clone <repository-url>
cd tp_coord_front_back_ynov
```

### 2. Configuration des variables d'environnement

Copiez les fichiers templates et configurez-les :

```bash
# Backend
cp .env-template .env
# Éditez .env avec vos configurations (clés secrètes, DB, etc.)

# Frontend  
cp frontend/.env-template frontend/.env.local
# Éditez frontend/.env.local avec les URLs des services
```

**Variables importantes à configurer dans `.env` :**
- `SECRET_KEY` : Clé secrète Flask (générez-en une forte)
- `JWT_SECRET` : Clé secrète pour les tokens JWT
- `HASURA_GRAPHQL_ADMIN_SECRET` : Secret admin Hasura

### 3. Lancer l'application

```bash
docker compose watch
```

Cette commande :
- Construit et démarre tous les services
- Surveille les changements de code pour rechargement automatique
- Applique automatiquement les migrations de base de données
- **Important :** N'applique PAS automatiquement les metadata Hasura

### 4. Configuration des metadata Hasura (si nécessaire)

**⚠️ Important :** Les metadata Hasura doivent être appliquées manuellement après le premier lancement :

```bash
# Une fois les services démarrés, appliquez les metadata :
cd backend/hasura
export HASURA_GRAPHQL_ADMIN_SECRET="votre_secret"  # Utilisez la valeur de votre .env
hasura metadata apply
hasura migrate apply
```

**Quand est-ce nécessaire ?**
- ✅ **Premier lancement** : Toujours nécessaire
- ✅ **Après `docker compose down -v`** : Toujours nécessaire (base de données vide)
- ❌ **Redémarrage normal** : Pas nécessaire (metadata persistées dans la base)

### 5. Accès aux services

Une fois lancé, accédez aux services :

- **Frontend** : http://localhost:3000
- **Backend API** : http://localhost:5005
- **API Documentation (Swagger)** : http://localhost:5005/apidocs
- **Hasura Console** : http://localhost:8080/console
- **Hasura GraphQL** : http://localhost:8080/v1/graphql

## 🔐 Utilisation

### 1. Créer un compte

Rendez-vous sur http://localhost:5005/register pour créer un compte utilisateur.

### 2. Se connecter

Connectez-vous sur http://localhost:5005/login ou via le frontend.

### 3. Utiliser l'application

Le frontend permet le CRUD complet sur les produits via une interface moderne :
- Création, lecture, modification, suppression de produits
- Authentification sécurisée avec tokens JWT
- Interface responsive avec TailwindCSS

## 🧪 Tests

### Backend (Flask)

Les tests utilisent **pytest** avec une base de données SQLite en mémoire.

```bash
cd backend

# Installer les dépendances de test
pip install -r requirements.txt

# Exécuter tous les tests
pytest

# Avec couverture de code
pytest --cov=apps.base.routes --cov-report=html

# Mode verbose
pytest -v

# Tests spécifiques
pytest tests/test_product_routes.py
```

**Structure des tests :**
- `tests/test_product_routes.py` - Tests des routes produits
- `tests/test_debug_routes.py` - Tests des routes de debug
- `tests/conftest.py` - Fixtures partagées

### Frontend (React/Next.js)

Les tests utilisent **Jest** + **React Testing Library**.

```bash
cd frontend

# Installer les dépendances
npm install

# Exécuter tous les tests
npm test

# Mode watch (re-lance automatiquement)
npm run test:watch

# Avec couverture de code
npm run test:coverage
```

**Structure des tests :**
- `src/app/components/__tests__/ProductManager.test.tsx` - Tests du composant principal

## 🛠️ Développement

### Backend

```bash
cd backend

# Installation dépendances
pip install -r requirements.txt

# Lancer en développement (si Docker non utilisé)
flask run --host=0.0.0.0 --port=5005
```

### Frontend

```bash
cd frontend

# Installation dépendances
npm install

# Lancer en développement (si Docker non utilisé)
npm run dev

# Générer les types GraphQL depuis Hasura
npm run codegen

# Mode watch pour les types GraphQL
npm run codegen:watch
```

## 📊 Hasura GraphQL

Hasura fournit une API GraphQL automatique avec permissions granulaires.

### Console d'administration

Accédez à http://localhost:8080/console pour :
- Explorer le schéma GraphQL
- Configurer les permissions par rôle
- Tester des queries/mutations
- Gérer les tables

### Gestion des metadata

Les metadata Hasura sont versionnées dans le repository :

```bash
cd backend/hasura

# Exporter les metadata après modifications
export HASURA_GRAPHQL_ADMIN_SECRET="votre_secret"
hasura metadata export

# Appliquer les metadata (après rebuild)
hasura metadata apply
hasura migrate apply
```

### 🔄 Import direct depuis un fichier JSON

Si l'export/import CLI ne fonctionne pas, vous pouvez importer directement les metadata depuis un fichier JSON :

**1. Via l'interface web Hasura :**

- Accédez à http://localhost:8080/console
- Allez dans `Settings` → `Hasura Metadata`
- Cliquez sur `Import Metadata`
- Sélectionnez votre fichier JSON (ex: `hasura_metadata_2026_01_19_16_52_26_071.json`)
- Cliquez sur `Import`

**2. Via l'API REST Hasura :**

```bash
# Remplacez avec votre secret et le chemin du fichier
export HASURA_GRAPHQL_ADMIN_SECRET="votre_secret"
curl -X POST http://localhost:8080/v1/metadata \
  -H "Content-Type: application/json" \
  -H "X-Hasura-Admin-Secret: $HASURA_GRAPHQL_ADMIN_SECRET" \
  -d @hasura_metadata_2026_01_19_16_52_26_071.json
```

**3. Via le CLI Hasura (si disponible) :**

```bash
cd backend/hasura
export HASURA_GRAPHQL_ADMIN_SECRET="votre_secret"
hasura metadata import --file ../../hasura_metadata_2026_01_19_16_52_26_071.json
```

**Quand utiliser cette méthode ?**
- Après une réinstallation complète d'Hasura
- Si les metadata dans le repository sont désynchronisées
- Pour restaurer rapidement une configuration connue
- Quand le CLI `hasura metadata export` ne fonctionne pas

**⚠️ Important :** L'import direct écrase toutes les metadata existantes. Assurez-vous d'avoir une sauvegarde si nécessaire.

### Génération des types TypeScript

Le frontend génère automatiquement les types depuis le schéma Hasura :

```bash
cd frontend
npm run codegen
```

Cela crée `src/generated/graphql.ts` avec tous les types typés.

## 🔧 Configuration avancée

### Variables d'environnement complètes

**Backend (.env) :**
```env
# Flask
DEBUG=True
ENV_NAME=dev
SECRET_KEY=votre_cle_secrete
JWT_SECRET=votre_cle_jwt_32_chars_minimum

# Base de données
DB_ENGINE=postgresql
DB_HOST=db_tp_coord_front_back
DB_NAME=course_fullstack
DB_USERNAME=postgres
DB_PASS=postgres

# Hasura
HASURA_GRAPHQL_ADMIN_SECRET=votre_secret_hasura
```

**Frontend (.env.local) :**
```env
HASURA_GRAPHQL_ADMIN_SECRET=votre_secret_hasura
NEXT_PUBLIC_HASURA_URL=http://localhost:8080/v1/graphql
```

### Gestion des volumes Docker

Les données PostgreSQL persistent dans `./dockerdata/postgres`.

Pour repartir de zéro :
```bash
docker compose down -v  # Supprime tous les volumes
docker compose up -d    # Repart avec une base vierge
```

## 📝 Modèles de données

L'application utilise 3 modèles principaux :

- **User** : Utilisateurs avec authentification
- **Company** : Entreprises (relation avec utilisateurs)
- **Product** : Produits (CRUD complet via frontend)

## 🚨 Dépannage

### Problèmes courants

**Ports déjà utilisés :**
```bash
# Vérifier les ports utilisés
netstat -tulpn | grep :3000
netstat -tulpn | grep :5005

# Tuer les processus si nécessaire
sudo kill -9 <PID>
```

**Problèmes de permissions Docker :**
```bash
# Ajouter votre utilisateur au groupe docker
sudo usermod -aG docker $USER
# Reconnectez-vous ou redémarrez
```

**Tests qui échouent :**
```bash
# Backend : vérifier les dépendances
pip install pytest pytest-flask pytest-cov faker

# Frontend : réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install
```

### Logs et debugging

```bash
# Voir les logs de tous les services
docker compose logs

# Logs d'un service spécifique
docker compose logs backend_tp_coord_front_back
docker compose logs frontend_tp_coord_front_back

# Logs en temps réel
docker compose logs -f
```

## 📚 Documentation additionnelle

- [Documentation Flask](https://flask.palletsprojects.com/)
- [Documentation Next.js](https://nextjs.org/docs)
- [Documentation Hasura](https://hasura.io/docs/latest/)
- [Documentation Docker Compose](https://docs.docker.com/compose/)

---
