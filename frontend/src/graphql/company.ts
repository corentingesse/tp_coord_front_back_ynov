import { gql } from "graphql-request";

export const GET_COMPANIES = gql`
  query GetCompanies {
    company {
      id
      name
      created_at
      updated_at
      Users {
        id
        username
      }
      products {
        id
        name
      }
    }
  }
`;
