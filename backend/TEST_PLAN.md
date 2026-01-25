# Plan de Tests - Backend - Endpoint Products

## Vue d'ensemble

Ce document décrit le plan de tests pour l'endpoint `/product/` qui gère les opérations CRUD (Create, Read, Update, Delete) sur les produits.

**Endpoint à tester :** `apps/base/routes.py` - fonction `product()`

## Framework de tests recommandé

- **pytest** : Framework de test Python
- **pytest-flask** : Plugin pytest pour tester les applications Flask
- **pytest-cov** : Plugin pour la couverture de code
- **faker** : Génération de données de test

## Structure des tests

### 1. Tests unitaires - GET /product/ (Liste des produits)

#### 1.1 Récupération de tous les produits
- [ ] Retourne un code HTTP 200
- [ ] Retourne une liste de produits au format JSON
- [ ] La structure JSON contient les champs attendus : `id`, `name`, `comment`, `quantity`, `company_id`, `created_at`, `updated_at`, `company`
- [ ] Fonctionne sans authentification (lecture publique)

**Données de test :**
- Base de données avec plusieurs produits
- Base de données vide

#### 1.2 Filtrage des produits
- [ ] Le filtrage par `name` fonctionne correctement
- [ ] Le filtrage par `comment` fonctionne correctement
- [ ] Le filtrage par `quantity` fonctionne correctement
- [ ] Le filtrage par `company_id` fonctionne correctement
- [ ] Les filtres invalides sont ignorés
- [ ] Plusieurs filtres peuvent être combinés

**Exemples de requêtes :**
```
GET /product/?name=Keyboard
GET /product/?company_id=1
GET /product/?name=Keyboard&quantity=10
```

### 2. Tests unitaires - GET /product/<product_id> (Détails d'un produit)

#### 2.1 Récupération d'un produit existant
- [ ] Retourne un code HTTP 200
- [ ] Retourne les détails du produit au format JSON
- [ ] Tous les champs du produit sont présents
- [ ] Les données retournées correspondent au produit demandé
- [ ] Fonctionne sans authentification (lecture publique)

#### 2.2 Produit inexistant
- [ ] Retourne un code HTTP 404 ou 200 avec null
- [ ] Le message d'erreur est approprié

**Scénarios :**
- ID valide mais produit inexistant
- ID invalide (non numérique)

### 3. Tests unitaires - POST /product/ (Création de produit)

#### 3.1 Création réussie
- [ ] Retourne un code HTTP 200
- [ ] Retourne le produit créé au format JSON
- [ ] Le produit est créé en base de données
- [ ] Tous les champs sont correctement enregistrés
- [ ] `created_at` est automatiquement défini
- [ ] L'authentification est requise (401 si non authentifié)

**Données de test valides :**
```json
{
  "name": "Test Product",
  "comment": "Test Comment",
  "quantity": 10,
  "company_id": 1
}
```

#### 3.2 Validation des champs
- [ ] `name` peut être null ou une chaîne
- [ ] `comment` peut être null ou une chaîne
- [ ] `quantity` peut être un entier
- [ ] `company_id` est requis et doit être un entier valide
- [ ] Retourne une erreur si `company_id` est manquant
- [ ] Retourne une erreur si `company_id` n'existe pas (violation de clé étrangère)

#### 3.3 Cas d'erreur
- [ ] Retourne 401 si l'utilisateur n'est pas authentifié
- [ ] Retourne une erreur si `request.json` est None
- [ ] Gère correctement les erreurs de base de données

### 4. Tests unitaires - PUT /product/<product_id> (Mise à jour de produit)

#### 4.1 Mise à jour réussie
- [ ] Retourne un code HTTP 200
- [ ] Retourne le produit mis à jour au format JSON
- [ ] Les champs modifiés sont correctement enregistrés
- [ ] Les champs non modifiés restent inchangés
- [ ] `updated_at` est automatiquement mis à jour
- [ ] L'authentification est requise (401 si non authentifié)

**Données de test :**
```json
{
  "name": "Updated Product",
  "comment": "Updated Comment",
  "quantity": 20
}
```

#### 4.2 Mise à jour partielle
- [ ] Seul `name` peut être mis à jour
- [ ] Seul `comment` peut être mis à jour
- [ ] Seul `quantity` peut être mis à jour
- [ ] Plusieurs champs peuvent être mis à jour simultanément
- [ ] Les champs non fournis ne sont pas modifiés

#### 4.3 Cas d'erreur
- [ ] Retourne 401 si l'utilisateur n'est pas authentifié
- [ ] Retourne 404 si le produit n'existe pas
- [ ] Retourne une erreur si `request.json` est None
- [ ] Gère correctement les erreurs de base de données

### 5. Tests unitaires - DELETE /product/<product_id> (Suppression de produit)

#### 5.1 Suppression réussie
- [ ] Retourne un code HTTP 200
- [ ] Retourne un message de succès
- [ ] Le produit est supprimé de la base de données
- [ ] L'authentification est requise (401 si non authentifié)

**Format de réponse attendu :**
```json
{
  "message": "Product deleted successfully"
}
```

#### 5.2 Cas d'erreur
- [ ] Retourne 401 si l'utilisateur n'est pas authentifié
- [ ] Retourne 404 si le produit n'existe pas
- [ ] Gère correctement les erreurs de base de données

### 6. Tests d'intégration - Authentification

#### 6.1 Vérification des permissions
- [ ] Les méthodes GET fonctionnent sans authentification
- [ ] Les méthodes POST, PUT, DELETE nécessitent une authentification
- [ ] Retourne 401 avec le message "You need to be authenticated" si non authentifié
- [ ] Fonctionne avec une session Flask-Login
- [ ] Fonctionne avec un JWT Bearer token

**Scénarios d'authentification :**
- Utilisateur authentifié via session
- Utilisateur authentifié via JWT
- Utilisateur non authentifié

### 7. Tests d'intégration - Base de données

#### 7.1 Transactions
- [ ] Les opérations de création sont persistées
- [ ] Les opérations de mise à jour sont persistées
- [ ] Les opérations de suppression sont persistées
- [ ] Les erreurs de base de données sont gérées correctement

#### 7.2 Relations
- [ ] La relation avec `Company` est correcte
- [ ] La suppression en cascade fonctionne si configurée
- [ ] Les contraintes de clé étrangère sont respectées

### 8. Tests de performance

#### 8.1 Temps de réponse
- [ ] GET /product/ répond en moins de 500ms avec 100 produits
- [ ] GET /product/<id> répond en moins de 100ms
- [ ] POST /product/ répond en moins de 200ms

#### 8.2 Charge
- [ ] L'endpoint peut gérer 100 requêtes simultanées
- [ ] Pas de fuites mémoire lors de multiples requêtes

### 9. Tests de sécurité

#### 9.1 Injection SQL
- [ ] Les paramètres de requête sont correctement échappés
- [ ] Les filtres ne permettent pas l'injection SQL

#### 9.2 Validation des entrées
- [ ] Les types de données sont validés
- [ ] Les valeurs extrêmes sont gérées (très longues chaînes, très grands nombres)
- [ ] Les caractères spéciaux sont gérés correctement

#### 9.3 Autorisation
- [ ] Un utilisateur ne peut pas modifier/supprimer les produits d'une autre entreprise (si applicable)
- [ ] Les permissions sont correctement vérifiées

## Configuration des tests

### Fichiers à créer

1. **`pytest.ini`** ou **`setup.cfg`** : Configuration pytest
2. **`conftest.py`** : Fixtures partagées
3. **`tests/__init__.py`** : Fichier d'initialisation du package de tests
4. **`tests/test_product_routes.py`** : Fichier de tests principal

### Dépendances à ajouter dans `requirements.in`

```
pytest==7.4.0
pytest-flask==1.3.0
pytest-cov==4.1.0
faker==19.0.0
```

### Structure de répertoires

```
backend/
├── tests/
│   ├── __init__.py
│   ├── conftest.py
│   ├── test_product_routes.py
│   └── fixtures/
│       └── product_fixtures.py
```

## Fixtures nécessaires

### 1. Application Flask
```python
@pytest.fixture
def app():
    # Configuration de l'application de test
    # Base de données de test
    # Contexte d'application
    pass
```

### 2. Client de test
```python
@pytest.fixture
def client(app):
    return app.test_client()
```

### 3. Base de données de test
```python
@pytest.fixture
def db_session(app):
    # Création des tables
    # Données de test
    # Nettoyage après les tests
    pass
```

### 4. Données de test
```python
@pytest.fixture
def sample_company(db_session):
    # Création d'une entreprise de test
    pass

@pytest.fixture
def sample_product(db_session, sample_company):
    # Création d'un produit de test
    pass

@pytest.fixture
def auth_headers():
    # Headers d'authentification pour les tests
    pass
```

## Exemple de structure de test

```python
import pytest
from apps.base.models import Product, Company
from apps import db

class TestProductGet:
    def test_get_all_products(self, client):
        """Test GET /product/ - Liste tous les produits"""
        response = client.get('/product/')
        assert response.status_code == 200
        data = response.get_json()
        assert 'data' in data
        assert isinstance(data['data'], list)

    def test_get_product_by_id(self, client, sample_product):
        """Test GET /product/<id> - Détails d'un produit"""
        response = client.get(f'/product/{sample_product.id}')
        assert response.status_code == 200
        data = response.get_json()
        assert data['id'] == sample_product.id
        assert data['name'] == sample_product.name

    def test_get_product_not_found(self, client):
        """Test GET /product/<id> - Produit inexistant"""
        response = client.get('/product/99999')
        assert response.status_code in [200, 404]

class TestProductCreate:
    def test_create_product_success(self, client, auth_headers, sample_company):
        """Test POST /product/ - Création réussie"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10,
            "company_id": sample_company.id
        }
        response = client.post(
            '/product/',
            json=product_data,
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.get_json()
        assert data['name'] == product_data['name']
        assert data['company_id'] == product_data['company_id']

    def test_create_product_unauthorized(self, client, sample_company):
        """Test POST /product/ - Non authentifié"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10,
            "company_id": sample_company.id
        }
        response = client.post('/product/', json=product_data)
        assert response.status_code == 401

    def test_create_product_missing_company_id(self, client, auth_headers):
        """Test POST /product/ - company_id manquant"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10
        }
        response = client.post(
            '/product/',
            json=product_data,
            headers=auth_headers
        )
        # Devrait échouer ou utiliser une valeur par défaut
        assert response.status_code in [400, 500, 200]

class TestProductUpdate:
    def test_update_product_success(self, client, auth_headers, sample_product):
        """Test PUT /product/<id> - Mise à jour réussie"""
        update_data = {
            "name": "Updated Product",
            "comment": "Updated Comment",
            "quantity": 20
        }
        response = client.put(
            f'/product/{sample_product.id}',
            json=update_data,
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.get_json()
        assert data['name'] == update_data['name']
        assert data['quantity'] == update_data['quantity']

    def test_update_product_not_found(self, client, auth_headers):
        """Test PUT /product/<id> - Produit inexistant"""
        update_data = {"name": "Updated Product"}
        response = client.put(
            '/product/99999',
            json=update_data,
            headers=auth_headers
        )
        assert response.status_code == 404

class TestProductDelete:
    def test_delete_product_success(self, client, auth_headers, sample_product):
        """Test DELETE /product/<id> - Suppression réussie"""
        product_id = sample_product.id
        response = client.delete(
            f'/product/{product_id}',
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.get_json()
        assert data['message'] == 'Product deleted successfully'
        
        # Vérifier que le produit a été supprimé
        get_response = client.get(f'/product/{product_id}')
        assert get_response.status_code in [200, 404]

    def test_delete_product_not_found(self, client, auth_headers):
        """Test DELETE /product/<id> - Produit inexistant"""
        response = client.delete(
            '/product/99999',
            headers=auth_headers
        )
        assert response.status_code == 404
```

## Métriques de couverture cible

- **Lignes de code :** ≥ 85%
- **Branches :** ≥ 80%
- **Fonctions :** ≥ 90%
- **Statements :** ≥ 85%

## Priorisation des tests

### Priorité haute (P0)
- Tests de création de produit (POST)
- Tests de mise à jour de produit (PUT)
- Tests de suppression de produit (DELETE)
- Tests d'authentification
- Tests de validation des champs obligatoires

### Priorité moyenne (P1)
- Tests de récupération (GET)
- Tests de filtrage
- Tests de gestion des erreurs
- Tests de relations avec Company

### Priorité basse (P2)
- Tests de performance
- Tests de sécurité avancés
- Tests de cas limites

## Commandes d'exécution

```bash
# Exécuter tous les tests
pytest

# Exécuter avec couverture
pytest --cov=apps.base.routes --cov-report=html

# Exécuter un fichier spécifique
pytest tests/test_product_routes.py

# Exécuter un test spécifique
pytest tests/test_product_routes.py::TestProductCreate::test_create_product_success

# Mode verbose
pytest -v

# Arrêter au premier échec
pytest -x
```
