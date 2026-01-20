# GraphQL Queries & Mutations

Ce dossier contient les queries et mutations GraphQL utilisées par le frontend.

## Structure

- `queries/` - Fichiers `.graphql` contenant les queries et mutations
- `client.ts` - Client GraphQL configuré pour Hasura

## Génération des types

Les types TypeScript sont générés automatiquement depuis ces fichiers GraphQL :

```bash
npm run codegen
```

Les types générés se trouvent dans `src/generated/graphql.ts`.

## Exemple d'utilisation

```typescript
import { getGraphQLClient } from '@/graphql/client';
import { GetProductsQuery, GetProductsDocument } from '@/generated/graphql';

// Dans un composant React
const client = getGraphQLClient(userToken, 'user');
const { products } = await client.request<GetProductsQuery>(GetProductsDocument);

// products est typé automatiquement !
products.forEach(product => {
  console.log(product.name); // autocomplétion ✅
});
```

## Ajouter une nouvelle query

1. Créez un fichier `.graphql` dans `queries/`
2. Écrivez votre query/mutation
3. Exécutez `npm run codegen`
4. Importez les types générés depuis `@/generated/graphql`
