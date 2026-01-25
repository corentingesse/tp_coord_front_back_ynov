'use client';

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useSubscription, useApolloClient } from '@apollo/client';
import ProductManager from "./components/ProductManager";
import Header from "./components/Header";
import { getAuthToken } from "@/lib/auth";
import { GET_PRODUCTS } from '@/graphql/apollo-queries';
import { DELETE_PRODUCT } from '@/graphql/apollo-mutations';
import { PRODUCT_SUBSCRIPTION } from '@/graphql/apollo-subscriptions';
import { EditProduct } from './components/ProductManager';

const backendUri = process.env.NEXT_PUBLIC_BACKEND_URL;

// Define mutation types
interface DeleteProductData {
  delete_product_by_pk?: {
    id: number;
    name?: string | null;
  } | null;
}

interface DeleteProductVars {
  id: number;
}

interface GetProductsData {
  product?: EditProduct[];
}

export default function Home() {
  const router = useRouter();
  const [products, setProducts] = useState<EditProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const client = useApolloClient();

  // Fetch products using Apollo
  const { data: productsData, loading: productsLoading, error: productsError, refetch } = useQuery<GetProductsData>(GET_PRODUCTS, {
    skip: !getAuthToken(),
  });

  // Real-time subscription for product updates
  const { data: subscriptionData } = useSubscription<GetProductsData>(PRODUCT_SUBSCRIPTION, {
    skip: !getAuthToken(),
  });

  const [deleteProductMutation] = useMutation<DeleteProductData, DeleteProductVars>(DELETE_PRODUCT);

  const fetchProducts = useCallback(() => {
    // Invalider le cache et refetch
    client.cache.evict({ id: 'ROOT_QUERY', fieldName: 'product' });
    client.cache.gc();
    refetch();
  }, [refetch, client]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push('/login');
      return;
    }
  }, [router]);

  useEffect(() => {
    if (productsData?.product) {
      setProducts(productsData.product.map(p => ({
        ...p,
        company_id: p.company?.id || 0
      })) || []);
    }
    setLoading(productsLoading);
    setError(productsError?.message || null);
  }, [productsData, productsLoading, productsError]);

  // Update products when subscription data is received
  useEffect(() => {
    if (subscriptionData?.product) {
      setProducts(subscriptionData.product.map(p => ({
        ...p,
        company_id: p.company?.id || 0
      })) || []);
    }
  }, [subscriptionData]);

  const deleteProduct = async (id: number) => {
    try {
      const token = getAuthToken();
      if (!token) {
        alert('Vous devez être connecté pour supprimer un produit.');
        return;
      }

      const { data } = await deleteProductMutation({
        variables: { id },
      });
      
      if (data?.delete_product_by_pk) {
        // Invalider le cache pour forcer la mise à jour
        fetchProducts();
      } else {
        throw new Error('Erreur lors de la suppression du produit');
      }
    } catch (error: any) {
      alert(`Erreur lors de la suppression: ${error.message}`);
    }
  };

  const [editingProduct, setEditingProduct] = useState<EditProduct | null>(null);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Produits</h1>
            <p className="text-gray-600">Ajoutez, modifiez et gérez votre catalogue de produits</p>
          </div>
          
          <ProductManager 
            onChanged={fetchProducts} 
            editingProduct={editingProduct} 
            setEditingProduct={setEditingProduct} 
          />

          <div className="mt-8">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Liste des produits</h2>
            {loading && <p className="text-gray-600">Chargement…</p>}
            {error && <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">{error}</p>}

            {!loading && !error && (
              <div className="bg-white rounded-lg shadow-sm border">
                {products.length > 0 ? (
                  <ul className="divide-y divide-gray-200">
                    {products.map((product: EditProduct) => (
                      <li key={product.id} className="p-4 flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">{product.name}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {product.comment} — Qté: {product.quantity} — Entreprise: {product.company?.name ?? "—"} ({product.company_id})
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => setEditingProduct(product)}
                            className="bg-blue-500 text-white px-3 py-2 rounded hover:bg-blue-600 transition-colors"
                          >
                            Modifier
                          </button>
                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="bg-red-500 text-white px-3 py-2 rounded hover:bg-red-600 transition-colors"
                          >
                            Supprimer
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="p-8 text-center text-gray-500">
                    Aucun produit trouvé. Ajoutez votre premier produit ci-dessus.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
