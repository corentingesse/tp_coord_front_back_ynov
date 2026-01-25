'use client'
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { getAuthToken } from '@/lib/auth';
import { GET_USERS } from '@/graphql/apollo-queries';
import { CREATE_PRODUCT, UPDATE_PRODUCT } from '@/graphql/apollo-mutations';

// Define a simpler product type for editing
export type EditProduct = {
  id: number;
  name?: string | null;
  comment?: string | null;
  quantity?: number | null;
  company_id: number;
  company?: {
    id: number;
    name?: string | null;
  };
};

// Define mutation types
interface CreateProductData {
  insert_product_one?: EditProduct | null;
}

interface UpdateProductData {
  update_product_by_pk?: EditProduct | null;
}

interface CreateProductVars {
  name: string;
  comment: string;
  quantity: number;
  company_id: number;
}

interface UpdateProductVars {
  id: number;
  name: string;
  comment: string;
  quantity: number;
  company_id: number;
}

const backendUri = process.env.NEXT_PUBLIC_BACKEND_URL;

type Props = {
  onChanged?: () => void;
  editingProduct?: EditProduct | null;
  setEditingProduct?: (product: EditProduct | null) => void;
}

export default function ProductManager({ onChanged, editingProduct, setEditingProduct }: Props) {
  const [newProduct, setNewProduct] = useState<Partial<EditProduct>>({
    name: '',
    comment: '',
    quantity: 0,
    company_id: 0
  });
  const [userCompanyId, setUserCompanyId] = useState<string>('');

  // Récupérer le company_id de l'utilisateur connecté
  const { data: userData, loading: userLoading } = useQuery(GET_USERS, {
    skip: !getAuthToken(),
    context: {
      headers: {
        Authorization: `Bearer ${getAuthToken()}`,
      },
    },
  });

  const [createProduct] = useMutation<CreateProductData, CreateProductVars>(CREATE_PRODUCT);
  const [updateProductMutation] = useMutation<UpdateProductData, UpdateProductVars>(UPDATE_PRODUCT);

  useEffect(() => {
    if (userData && userData.Users && userData.Users.length > 0) {
      const userInfo = userData.Users[0];
      if (userInfo?.company_id) {
        setUserCompanyId(userInfo.company_id.toString());
        setNewProduct((prev: Partial<EditProduct>) => ({ ...prev, company_id: userInfo.company_id || undefined }));
      }
    }
  }, [userData]);

  // Add a new product
  const addProduct = async () => {
    if (!newProduct.name || !newProduct.comment || newProduct.quantity === undefined) {
      alert('Please fill in all fields.');
      return;
    }

    try {
      const token = getAuthToken();
      if (!token) {
        alert('Vous devez être connecté pour ajouter un produit.');
        return;
      }

      const variables: CreateProductVars = {
        name: newProduct.name,
        comment: newProduct.comment,
        quantity: newProduct.quantity,
        company_id: Number(newProduct.company_id) || 0
      };

      const { data } = await createProduct({
        variables,
        context: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      });
      
      if (data?.insert_product_one) {
        setNewProduct({ name: '', comment: '', quantity: 0, company_id: 0 });
        // La souscription mettra automatiquement à jour la liste
        console.log('Produit créé avec succès');
      } else {
        throw new Error('Erreur lors de la création du produit');
      }
    } catch (error: any) {
      alert(`Erreur lors de l'ajout du produit: ${error.message}`);
    }
  };

  const updateProduct = async () => {
    if (!editingProduct) return;

    try {
      const token = getAuthToken();
      if (!token) {
        alert('Vous devez être connecté pour modifier un produit.');
        return;
      }

      const variables: UpdateProductVars = {
        id: editingProduct.id,
        name: editingProduct.name || '',
        comment: editingProduct.comment || '',
        quantity: editingProduct.quantity || 0,
        company_id: editingProduct.company_id
      };

      const { data } = await updateProductMutation({
        variables,
        context: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      });
      
      if (data?.update_product_by_pk) {
        setEditingProduct?.(null);
        // La souscription mettra automatiquement à jour la liste
        console.log('Produit mis à jour avec succès');
      } else {
        throw new Error('Erreur lors de la modification du produit');
      }
    } catch (error: any) {
      alert(`Erreur lors de la modification du produit: ${error.message}`);
    }
  };

  const cancelEdit = () => {
    setEditingProduct?.(null);
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Product Manager</h1>
      
      {userCompanyId && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            Les produits seront automatiquement assignés à votre entreprise (ID: {userCompanyId})
          </p>
        </div>
      )}

      {/* Add a New Product */}
      <div className="mb-4">
        <input
          type="text"
          className="border p-2 mr-2"
          placeholder="Product name"
          value={newProduct.name || ''}
          onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
        />
        <input
          type="text"
          className="border p-2 mr-2"
          placeholder="Comment"
          value={newProduct.comment || ''}
          onChange={(e) => setNewProduct({ ...newProduct, comment: e.target.value })}
        />
        <input
          type="number"
          className="border p-2 mr-2"
          placeholder="Quantity"
          value={newProduct.quantity || 0}
          onChange={(e) =>
            setNewProduct({ ...newProduct, quantity: parseInt(e.target.value, 10) })
          }
        />
        <button
          onClick={addProduct}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Ajouter le produit
        </button>
      </div>

      {/* Edit Product */}
      {editingProduct && (
        <div className="mt-4">
          <input
            type="text"
            className="border p-2 mr-2"
            placeholder="Product name"
            value={editingProduct.name || ''}
            onChange={(e) =>
              setEditingProduct?.({ ...editingProduct, name: e.target.value })
            }
          />
          <input
            type="text"
            className="border p-2 mr-2"
            placeholder="Comment"
            value={editingProduct.comment || ''}
            onChange={(e) =>
              setEditingProduct?.({ ...editingProduct, comment: e.target.value })
            }
          />
          <input
            type="number"
            className="border p-2 mr-2"
            placeholder="Quantity"
            value={editingProduct.quantity || 0}
            onChange={(e) =>
              setEditingProduct?.({
                ...editingProduct,
                quantity: parseInt(e.target.value, 10),
              })
            }
          />
          <button
            onClick={updateProduct}
            className="bg-green-500 text-white px-4 py-2 rounded mr-2"
          >
            Update Product
          </button>
          <button
            onClick={cancelEdit}
            className="bg-gray-500 text-white px-4 py-2 rounded"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
