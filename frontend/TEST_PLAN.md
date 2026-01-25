# Plan de Tests - Frontend - Composant CRUD Product

## Vue d'ensemble

Ce document décrit le plan de tests pour le composant `ProductManager` qui gère les opérations CRUD (Create, Read, Update, Delete) sur les produits.

**Composant à tester :** `src/app/components/ProductManager.tsx`

## Framework de tests recommandé

- **Jest** : Framework de test JavaScript
- **React Testing Library** : Bibliothèque pour tester les composants React
- **@testing-library/jest-dom** : Matchers personnalisés pour Jest
- **@apollo/client/testing** : Utilitaires pour tester les composants utilisant Apollo Client

## Structure des tests

### 1. Tests unitaires - Rendu du composant

#### 1.1 Affichage initial
- [ ] Le composant s'affiche correctement
- [ ] Le titre "Product Manager" est visible
- [ ] Les champs de formulaire (name, comment, quantity) sont présents
- [ ] Le bouton "Ajouter le produit" est visible
- [ ] Le message d'information sur l'entreprise s'affiche si `userCompanyId` est défini

#### 1.2 Mode édition
- [ ] Les champs d'édition s'affichent quand `editingProduct` est défini
- [ ] Les champs sont pré-remplis avec les valeurs du produit en édition
- [ ] Les boutons "Update Product" et "Cancel" sont visibles en mode édition

### 2. Tests unitaires - Gestion des états

#### 2.1 État initial
- [ ] `newProduct` est initialisé avec des valeurs par défaut
- [ ] `userCompanyId` est vide au départ
- [ ] Le formulaire d'édition n'est pas affiché si `editingProduct` est null

#### 2.2 Mise à jour de l'état
- [ ] `userCompanyId` est mis à jour après récupération des données utilisateur
- [ ] `newProduct.company_id` est mis à jour avec le `company_id` de l'utilisateur
- [ ] Les champs du formulaire se mettent à jour lors de la saisie

### 3. Tests unitaires - Interactions utilisateur

#### 3.1 Saisie dans les champs
- [ ] La saisie dans le champ "name" met à jour `newProduct.name`
- [ ] La saisie dans le champ "comment" met à jour `newProduct.comment`
- [ ] La saisie dans le champ "quantity" met à jour `newProduct.quantity`
- [ ] La saisie dans les champs d'édition met à jour `editingProduct`

#### 3.2 Bouton "Ajouter le produit"
- [ ] Le clic sur le bouton déclenche la fonction `addProduct`
- [ ] Un message d'erreur s'affiche si un champ est vide
- [ ] Un message d'erreur s'affiche si l'utilisateur n'est pas authentifié

#### 3.3 Bouton "Update Product"
- [ ] Le clic sur le bouton déclenche la fonction `updateProduct`
- [ ] Un message d'erreur s'affiche si l'utilisateur n'est pas authentifié

#### 3.4 Bouton "Cancel"
- [ ] Le clic sur le bouton déclenche la fonction `cancelEdit`
- [ ] `editingProduct` est remis à null après annulation

### 4. Tests d'intégration - Mutations GraphQL

#### 4.1 Création de produit (CREATE)
- [ ] La mutation `CREATE_PRODUCT` est appelée avec les bons paramètres
- [ ] Le token d'authentification est inclus dans les headers
- [ ] Après succès, `newProduct` est réinitialisé
- [ ] Un message de succès est affiché dans la console
- [ ] En cas d'erreur, un message d'erreur est affiché

**Données de test :**
```typescript
{
  name: "Test Product",
  comment: "Test Comment",
  quantity: 10,
  company_id: 1
}
```

**Scénarios :**
- Succès de la création
- Erreur réseau
- Erreur d'authentification (401)
- Erreur de validation (champs manquants)

#### 4.2 Mise à jour de produit (UPDATE)
- [ ] La mutation `UPDATE_PRODUCT` est appelée avec les bons paramètres
- [ ] Le token d'authentification est inclus dans les headers
- [ ] Après succès, `editingProduct` est remis à null
- [ ] Un message de succès est affiché dans la console
- [ ] En cas d'erreur, un message d'erreur est affiché

**Données de test :**
```typescript
{
  id: 1,
  name: "Updated Product",
  comment: "Updated Comment",
  quantity: 20,
  company_id: 1
}
```

**Scénarios :**
- Succès de la mise à jour
- Erreur réseau
- Erreur d'authentification (401)
- Produit non trouvé (404)

### 5. Tests d'intégration - Query GraphQL

#### 5.1 Récupération des données utilisateur
- [ ] La query `GET_USERS` est appelée au montage du composant
- [ ] La query est ignorée si aucun token n'est présent (`skip: !getAuthToken()`)
- [ ] Le token d'authentification est inclus dans les headers
- [ ] `userCompanyId` est mis à jour après récupération des données

**Scénarios :**
- Succès de la récupération
- Utilisateur non authentifié
- Erreur réseau

### 6. Tests de validation

#### 6.1 Validation des champs obligatoires
- [ ] `name` est requis
- [ ] `comment` est requis
- [ ] `quantity` est requis
- [ ] Un message d'alerte s'affiche si un champ est manquant

#### 6.2 Validation des types
- [ ] `quantity` doit être un nombre
- [ ] `company_id` doit être un nombre

### 7. Tests de sécurité

#### 7.1 Authentification
- [ ] Les mutations échouent si aucun token n'est présent
- [ ] Les mutations incluent le token dans les headers
- [ ] Un message d'erreur approprié est affiché en cas d'échec d'authentification

### 8. Tests d'accessibilité

#### 8.1 Accessibilité de base
- [ ] Les champs de formulaire ont des labels appropriés
- [ ] Les boutons ont des textes descriptifs
- [ ] La navigation au clavier fonctionne correctement

## Configuration des tests

### Fichiers à créer

1. **`jest.config.js`** : Configuration Jest pour Next.js
2. **`setupTests.ts`** : Configuration initiale des tests
3. **`__tests__/ProductManager.test.tsx`** : Fichier de tests principal

### Dépendances à ajouter

```json
{
  "devDependencies": {
    "@testing-library/react": "^14.0.0",
    "@testing-library/jest-dom": "^6.1.0",
    "@testing-library/user-event": "^14.5.0",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0",
    "@apollo/client/testing": "^3.8.8"
  }
}
```

### Scripts à ajouter dans `package.json`

```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

## Mocks nécessaires

### 1. Mock d'Apollo Client
- Mock de `useQuery` pour `GET_USERS`
- Mock de `useMutation` pour `CREATE_PRODUCT` et `UPDATE_PRODUCT`

### 2. Mock de l'authentification
- Mock de `getAuthToken()` pour simuler différents états d'authentification

### 3. Mock des fonctions de callback
- Mock de `onChanged`
- Mock de `setEditingProduct`

## Exemple de structure de test

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import ProductManager from '@/app/components/ProductManager';
import { GET_USERS, CREATE_PRODUCT } from '@/graphql/apollo-queries';

describe('ProductManager', () => {
  const mockOnChanged = jest.fn();
  const mockSetEditingProduct = jest.fn();

  const defaultProps = {
    onChanged: mockOnChanged,
    editingProduct: null,
    setEditingProduct: mockSetEditingProduct,
  };

  const mocks = [
    {
      request: {
        query: GET_USERS,
      },
      result: {
        data: {
          Users: [{ company_id: 1 }],
        },
      },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the component', () => {
    render(
      <MockedProvider mocks={mocks}>
        <ProductManager {...defaultProps} />
      </MockedProvider>
    );
    expect(screen.getByText('Product Manager')).toBeInTheDocument();
  });

  // ... autres tests
});
```

## Métriques de couverture cible

- **Lignes de code :** ≥ 80%
- **Branches :** ≥ 75%
- **Fonctions :** ≥ 80%
- **Statements :** ≥ 80%

## Priorisation des tests

### Priorité haute (P0)
- Tests de création de produit
- Tests de mise à jour de produit
- Tests de validation des champs obligatoires
- Tests d'authentification

### Priorité moyenne (P1)
- Tests de récupération des données utilisateur
- Tests d'affichage conditionnel
- Tests de gestion des erreurs

### Priorité basse (P2)
- Tests d'accessibilité
- Tests de cas limites
