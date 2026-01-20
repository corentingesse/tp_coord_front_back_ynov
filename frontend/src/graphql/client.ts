import { gql, GraphQLClient } from "graphql-request";

export function getGraphQLClient(token: string, role: string = 'user'): GraphQLClient {
  const endpoint = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT || 'http://localhost:8080/v1/graphql';
  
  // Extraire l'user ID du token JWT
  let userId = null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    userId = payload['https://hasura.io/jwt/claims']?.['x-hasura-user-id'] || payload.sub;
  } catch (error) {
    console.error('Error extracting user ID from token:', error);
  }
  
  return new GraphQLClient(endpoint, {
    headers: {
      Authorization: `Bearer ${token}`,
      'x-hasura-role': role,
      'x-hasura-admin-secret': process.env.NEXT_PUBLIC_HASURA_ADMIN_SECRET,
      ...(userId && { 'x-hasura-user-id': userId.toString() }),
    },
  });
}

export const GET_USERS = gql`
  query GetUsers {
    Users {
      id
      username
      email
      company_id
      company {
        id
        name
      }
    }
  }
`;
