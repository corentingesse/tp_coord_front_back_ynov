import { gql } from "graphql-request";

export const GET_PRODUCTS = gql`
  query GetProducts {
    product {
      id
      name
      comment
      quantity
      created_at
      updated_at
      company {
        id
        name
      }
    }
  }
`;
