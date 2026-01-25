import { gql } from '@apollo/client';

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

export const GET_ME = gql`
  query GetMe($userId: Int!) {
    Users_by_pk(id: $userId) {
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

export const GET_PRODUCTS = gql`
  query GetProducts {
    product {
      id
      name
      comment
      quantity
      company_id
      company {
        id
        name
      }
      created_at
      updated_at
    }
  }
`;
