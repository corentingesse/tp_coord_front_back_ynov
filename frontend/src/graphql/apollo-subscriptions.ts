import { gql } from '@apollo/client';

export const PRODUCT_SUBSCRIPTION = gql`
  subscription ProductSubscription {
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

export const PRODUCT_BY_ID_SUBSCRIPTION = gql`
  subscription ProductByIdSubscription($id: Int!) {
    product_by_pk(id: $id) {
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
