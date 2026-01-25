# Guide d'exécution des tests

Ce document explique comment exécuter les tests pour le frontend et le backend.

## Frontend - Tests React

### Installation des dépendances

```bash
cd frontend
npm install
```

### Exécution des tests

```bash
# Exécuter tous les tests
npm test

# Exécuter en mode watch (redémarre automatiquement)
npm run test:watch

# Exécuter avec couverture de code
npm run test:coverage
```

### Structure des tests

Les tests sont situés dans :
- `frontend/src/app/components/__tests__/ProductManager.test.tsx`

### Configuration

- **Framework** : Jest + React Testing Library
- **Configuration** : `frontend/jest.config.js`
- **Setup** : `frontend/jest.setup.js`

## Backend - Tests Flask

### Installation des dépendances

```bash
cd backend
pip install -r requirements.txt
```

Les dépendances de test (pytest, pytest-flask, pytest-cov, faker) doivent être ajoutées à `requirements.in` puis compilées avec `pip-compile`.

### Exécution des tests

```bash
# Exécuter tous les tests
pytest

# Exécuter avec couverture de code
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

### Structure des tests

Les tests sont situés dans :
- `backend/tests/test_product_routes.py`
- `backend/tests/conftest.py` (fixtures partagées)

### Configuration

- **Framework** : pytest + pytest-flask
- **Configuration** : `backend/pytest.ini`
- **Fixtures** : `backend/tests/conftest.py`

### Base de données de test

Les tests utilisent une base de données SQLite en mémoire (`sqlite:///:memory:`) pour éviter d'affecter la base de données de développement.

## Notes importantes

1. **Frontend** : Les tests mockent Apollo Client et les fonctions d'authentification
2. **Backend** : Les tests utilisent une base de données SQLite en mémoire qui est réinitialisée avant chaque test
3. **Authentification** : Les tests backend incluent des fixtures pour générer des tokens JWT valides

## Résolution de problèmes

### Frontend

Si les tests échouent avec des erreurs de module :
```bash
npm install --save-dev @testing-library/react @testing-library/jest-dom @testing-library/user-event jest jest-environment-jsdom @types/jest
```

### Backend

Si les tests échouent avec des erreurs d'import :
```bash
# Vérifier que pytest est installé
pip install pytest pytest-flask pytest-cov faker

# Vérifier que les chemins Python sont corrects
export PYTHONPATH="${PYTHONPATH}:$(pwd)"
```
