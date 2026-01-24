'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@apollo/client';
import { getAuthToken } from '@/lib/auth';
import { getUserIdFromToken } from '@/lib/jwt';
import { GET_ME } from '@/graphql/apollo-queries';

interface User {
  username: string;
  company?: string;
}

export default function Header() {
  console.log('Header - Component mounting');
  
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const userId = getUserIdFromToken();

  const { data: meData, loading: meLoading, error: meError } = useQuery(GET_ME, {
    variables: { userId: userId ? parseInt(userId, 10) : undefined },
    skip: !getAuthToken() || !userId,
  });

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      router.push('/login');
      return;
    }

    if (!meLoading && meData?.Users_by_pk) {
      setUser({
        username: meData.Users_by_pk.username || 'Utilisateur',
        company: meData.Users_by_pk.company?.name || undefined
      });
      setLoading(false);
    }

    if (meError) {
      console.error('Error fetching user info:', meError);
      setUser({
        username: 'Utilisateur'
      });
      setLoading(false);
    }
  }, [meData, meLoading, meError, router]);

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    router.push('/login');
  };

  if (loading) {
    return (
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="w-32 h-8 bg-gray-200 animate-pulse"></div>
            <div className="w-32 h-8 bg-gray-200 animate-pulse"></div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">{user?.company?.charAt(0) || 'C'}</span>
            </div>
            <span className="text-xl font-semibold text-gray-800">
              {user?.company || 'Company'}
            </span>
          </div>

          {/* User info and logout */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              {/* Profile picture */}
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
                  <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              
              {/* Username */}
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{user?.username}</p>
                <p className="text-xs text-gray-500">Connecté</p>
              </div>
            </div>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Se déconnecter"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}