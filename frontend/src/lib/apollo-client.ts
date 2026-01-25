'use client';

import { ApolloClient, InMemoryCache, HttpLink, from } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import { getAuthToken } from './auth';

// Get the GraphQL endpoint from environment variable or use default
const getGraphQLEndpoint = (): string => {
  return process.env.NEXT_PUBLIC_HASURA_URL || 'http://localhost:8080/v1/graphql';
};

// HTTP link for queries and mutations
const httpLink = new HttpLink({
  uri: getGraphQLEndpoint(),
});

// Auth link to add JWT token to headers
const authLink = setContext((_, { headers }) => {
  // Get the token from localStorage
  const token = getAuthToken();
  
  // Return the headers with the token if available
  return {
    headers: {
      ...headers,
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  };
});

// Create Apollo Client instance with auth link
export const client = new ApolloClient({
  link: from([authLink, httpLink]),
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'cache-and-network',
    },
    query: {
      fetchPolicy: 'cache-first',
    },
  },
});
