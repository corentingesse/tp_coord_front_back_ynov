'use client'
import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { getAuthToken } from '@/lib/auth';
import { getUserIdFromToken } from '@/lib/jwt';
import { GET_ME } from '@/graphql/apollo-queries';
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
  const userId = getUserIdFromToken();

  // Récupérer le company_id de l'utilisateur connecté
  const { data: userData, loading: userLoading } = useQuery(GET_ME, {
    variables: { userId: userId ? parseInt(userId, 10) : undefined },
    skip: !getAuthToken() || !userId,
  });

  const [createProduct] = useMutation<CreateProductData, CreateProductVars>(CREATE_PRODUCT);
  const [updateProductMutation] = useMutation<UpdateProductData, UpdateProductVars>(UPDATE_PRODUCT);

  useEffect(() => {
    if (userData?.Users_by_pk) {
      const userInfo = userData.Users_by_pk;
      console.log('Info utilisateur:', userInfo); // Debug
      if (userInfo?.company_id) {
        setUserCompanyId(userInfo.company_id.toString());
        setNewProduct((prev: Partial<EditProduct>) => ({ ...prev, company_id: userInfo.company_id || undefined }));
      } else {
        console.warn('L\'utilisateur n\'a pas de company_id:', userInfo);
        setUserCompanyId('0');
        setNewProduct((prev: Partial<EditProduct>) => ({ ...prev, company_id: 0 }));
      }
    }
  }, [userData]);

  // Add a new product
  const addProduct = async () => {
    // Vérifier l'authentification d'abord
    const token = getAuthToken();
    if (!token) {
      alert('Vous devez être connecté pour ajouter un produit.');
      return;
    }

    if (!newProduct.name || !newProduct.comment || newProduct.quantity === undefined) {
      alert('Please fill in all fields.');
      return;
    }

    // Vérifier que company_id est valide
    if (!newProduct.company_id || newProduct.company_id === 0) {
      alert('Erreur : Aucune entreprise associée à votre compte. Veuillez contacter un administrateur.');
      return;
    }

    try {

      const variables: CreateProductVars = {
        name: newProduct.name,
        comment: newProduct.comment,
        quantity: newProduct.quantity,
        company_id: Number(newProduct.company_id)
      };

      console.log('Variables envoyées:', variables); // Debug

      const { data } = await createProduct({
        variables,
        context: {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      });
      
      if (data?.insert_product_one) {
        const currentCompanyId = Number(userCompanyId) || 0;
        setNewProduct({ 
          name: '', 
          comment: '', 
          quantity: 0, 
          company_id: currentCompanyId  // Conserver le company_id de l'utilisateur
        });
        // Invalider le cache pour forcer la mise à jour
        onChanged?.();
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
        // Invalider le cache pour forcer la mise à jour
        onChanged?.();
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
        <div className={`mb-4 p-3 border rounded-lg ${
          userCompanyId === '0' 
            ? 'bg-red-50 border-red-200' 
            : 'bg-blue-50 border-blue-200'
        }`}>
          <p className={`text-sm ${
            userCompanyId === '0' 
              ? 'text-red-800' 
              : 'text-blue-800'
          }`}>
            {userCompanyId === '0' 
              ? `❌ Erreur : Aucune entreprise associée à votre compte. Vous ne pouvez pas ajouter de produits.`
              : `Les produits seront automatiquement assignés à votre entreprise (ID: ${userCompanyId})`
            }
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
          disabled={userCompanyId === '0'}
          className={`px-4 py-2 rounded ${
            userCompanyId === '0'
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {userCompanyId === '0' ? 'Ajout impossible' : 'Ajouter le produit'}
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
