import { gql } from "graphql-request";

export const CREATE_PRODUCT = gql`
  mutation CreateProduct($name: String!, $comment: String!, $quantity: Int!, $company_id: Int!) {
    insert_product_one(object: {
      name: $name,
      comment: $comment,
      quantity: $quantity,
      company_id: $company_id
    }) {
      id
      name
      comment
      quantity
      company_id
      created_at
      updated_at
    }
  }
`;

export const UPDATE_PRODUCT = gql`
  mutation UpdateProduct($id: Int!, $name: String!, $comment: String!, $quantity: Int!, $company_id: Int!) {
    update_product_by_pk(
      pk_columns: { id: $id },
      _set: {
        name: $name,
        comment: $comment,
        quantity: $quantity,
        company_id: $company_id
      }
    ) {
      id
      name
      comment
      quantity
      company_id
      updated_at
    }
  }
`;

export const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: Int!) {
    delete_product_by_pk(id: $id) {
      id
      name
    }
  }
`;
