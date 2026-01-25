# -*- encoding: utf-8 -*-
import pytest
import json
from apps.base.models import Product, Company
from apps import db


def test_debug_routes(client):
    """Test de débogage pour vérifier les routes disponibles"""
    # Lister toutes les routes disponibles
    routes = [str(rule) for rule in client.application.url_map.iter_rules()]
    print("\n=== Routes disponibles ===")
    for route in sorted(routes):
        print(route)
    print("========================\n")
    
    # Vérifier que les routes product existent
    product_routes = [str(rule) for rule in client.application.url_map.iter_rules() if 'product' in str(rule)]
    print(f"\n=== Routes product ===")
    for route in product_routes:
        print(route)
    print("=====================\n")
    
    # Test direct
    response = client.get('/api/product/')
    print(f"\n=== Response /api/product/ ===")
    print(f"Status: {response.status_code}")
    print(f"Data: {response.get_data(as_text=True)}")
    print("=============================\n")


class TestProductGet:
    """Tests for GET /product/ endpoints"""

    def test_get_all_products(self, client, db_session, sample_company):
        """Test GET /product/ - Liste tous les produits"""
        # Create test products
        product1 = Product(name='Product 1', comment='Comment 1', quantity=10, company_id=sample_company.id)
        product2 = Product(name='Product 2', comment='Comment 2', quantity=20, company_id=sample_company.id)
        db_session.add(product1)
        db_session.add(product2)
        db_session.commit()

        response = client.get('/api/product/')
        assert response.status_code == 200
        data = response.get_json()
        assert 'data' in data
        assert isinstance(data['data'], list)
        assert len(data['data']) == 2

    def test_get_all_products_empty(self, client, db_session):
        """Test GET /product/ - Liste vide"""
        response = client.get('/api/product/')
        assert response.status_code == 200
        data = response.get_json()
        assert 'data' in data
        assert isinstance(data['data'], list)
        assert len(data['data']) == 0

    def test_get_product_by_id(self, client, db_session, sample_product):
        """Test GET /product/<id> - Détails d'un produit"""
        response = client.get(f'/api/product/{sample_product.id}')
        assert response.status_code == 200
        data = response.get_json()
        assert data['id'] == sample_product.id
        assert data['name'] == sample_product.name
        assert data['comment'] == sample_product.comment
        assert data['quantity'] == sample_product.quantity
        assert data['company_id'] == sample_product.company_id
        assert 'company' in data

    def test_get_product_not_found(self, client, db_session):
        """Test GET /product/<id> - Produit inexistant retourne 404"""
        response = client.get('/api/product/99999')

        assert response.status_code == 404

        data = response.get_json()
        assert data["message"] == "Product not found"

    def test_get_products_filter_by_name(self, client, db_session, sample_company):
        """Test GET /product/?name=... - Filtrage par nom"""
        product1 = Product(name='Keyboard', comment='Comment 1', quantity=10, company_id=sample_company.id)
        product2 = Product(name='Mouse', comment='Comment 2', quantity=20, company_id=sample_company.id)
        db_session.add(product1)
        db_session.add(product2)
        db_session.commit()

        response = client.get('/api/product/?name=Keyboard')
        assert response.status_code == 200
        data = response.get_json()
        assert len(data['data']) == 1
        assert data['data'][0]['name'] == 'Keyboard'

    def test_get_products_filter_by_company_id(self, client, db_session, sample_company):
        """Test GET /product/?company_id=... - Filtrage par company_id"""
        product1 = Product(name='Product 1', comment='Comment 1', quantity=10, company_id=sample_company.id)
        db_session.add(product1)
        db_session.commit()

        response = client.get(f'/api/product/?company_id={sample_company.id}')
        assert response.status_code == 200
        data = response.get_json()
        assert len(data['data']) >= 1
        assert all(p['company_id'] == sample_company.id for p in data['data'])


class TestProductCreate:
    """Tests for POST /product/ endpoint"""

    def test_create_product_success(self, client, db_session, sample_company, auth_headers):
        """Test POST /product/ - Création réussie"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10,
            "company_id": sample_company.id
        }
        response = client.post(
            '/api/product/',
            json=product_data,
            headers=auth_headers
        )
        assert response.status_code == 201
        data = response.get_json()
        assert data['name'] == product_data['name']
        assert data['comment'] == product_data['comment']
        assert data['quantity'] == product_data['quantity']
        assert data['company_id'] == product_data['company_id']
        assert 'id' in data
        assert 'created_at' in data

        # Verify product was created in database
        product = Product.query.get(data['id'])
        assert product is not None
        assert product.name == product_data['name']

    def test_create_product_unauthorized(self, client, db_session, sample_company):
        """Test POST /product/ - Non authentifié"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10,
            "company_id": sample_company.id
        }
        response = client.post('/api/product/', json=product_data)
        assert response.status_code == 401
        assert "You need to be authenticated" in response.get_data(as_text=True)

    def test_create_product_missing_fields(self, client, db_session, auth_headers):
        """Test POST /product/ - Champs manquants"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10
            # company_id missing
        }
        response = client.post(
            '/api/product/',
            json=product_data,
            headers=auth_headers
        )
        assert response.status_code == 400

        data = response.get_json()
        assert "fields" in data
        assert "company_id" in data["fields"]

    def test_create_product_with_null_values(self, client, db_session, auth_headers):
        """Test POST /product/ - Valeurs null pour champs obligatoires"""
        product_data = {
            "name": None,
            "comment": "Some comment",
            "quantity": 5,
            "company_id": None  # required field missing
        }
        response = client.post(
            '/api/product/',
            json=product_data,
            headers=auth_headers
        )
        # La route renvoie maintenant 400 pour champs manquants ou null
        assert response.status_code == 400

        data = response.get_json()
        # Vérifier que les champs manquants sont listés
        assert "fields" in data
        assert "name" in data["fields"]
        assert "company_id" in data["fields"]

    def test_create_product_invalid_company_id(self, client, db_session, auth_headers):
        """Test POST /product/ - company_id invalide"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10,
            "company_id": 99999  # Non-existent company
        }
        response = client.post(
            '/api/product/',
            json=product_data,
            headers=auth_headers
        )
        # Should fail due to foreign key constraint
        assert response.status_code in [400, 500]


class TestProductUpdate:
    """Tests for PUT /product/<id> endpoint"""

    def test_update_product_success(self, client, db_session, sample_product, auth_headers):
        """Test PUT /product/<id> - Mise à jour réussie"""
        update_data = {
            "name": "Updated Product",
            "comment": "Updated Comment",
            "quantity": 20
        }
        response = client.put(
            f'/api/product/{sample_product.id}',
            json=update_data,
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.get_json()
        assert data['name'] == update_data['name']
        assert data['comment'] == update_data['comment']
        assert data['quantity'] == update_data['quantity']
        assert data['id'] == sample_product.id

        # Verify product was updated in database
        updated_product = Product.query.get(sample_product.id)
        assert updated_product.name == update_data['name']
        assert updated_product.comment == update_data['comment']
        assert updated_product.quantity == update_data['quantity']

    def test_update_product_partial(self, client, db_session, sample_product, auth_headers):
        """Test PUT /product/<id> - Mise à jour partielle"""
        original_name = sample_product.name
        update_data = {
            "quantity": 30
        }
        response = client.put(
            f'/api/product/{sample_product.id}',
            json=update_data,
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.get_json()
        assert data['quantity'] == update_data['quantity']
        # Name should remain unchanged if not provided
        assert data['name'] == original_name

    def test_update_product_unauthorized(self, client, db_session, sample_product):
        """Test PUT /product/<id> - Non authentifié"""
        update_data = {"name": "Updated Product"}
        response = client.put(
            f'/api/product/{sample_product.id}',
            json=update_data
        )
        assert response.status_code == 401
        assert "You need to be authenticated" in response.get_data(as_text=True)

    def test_update_product_not_found(self, client, db_session, auth_headers):
        """Test PUT /product/<id> - Produit inexistant"""
        update_data = {"name": "Updated Product"}
        response = client.put(
            '/api/product/99999',
            json=update_data,
            headers=auth_headers
        )
        assert response.status_code == 404

    def test_update_product_with_null_values(self, client, db_session, sample_product, auth_headers):
        """Test PUT /product/<id> - Mise à jour avec valeurs null"""
        update_data = {
            "name": None,
            "comment": None
        }
        response = client.put(
            f'/api/product/{sample_product.id}',
            json=update_data,
            headers=auth_headers
        )
        # Should handle null values (might keep original or set to null)
        assert response.status_code in [200, 400]


class TestProductDelete:
    """Tests for DELETE /product/<id> endpoint"""

    def test_delete_product_success(self, client, db_session, sample_product, auth_headers):
        """Test DELETE /product/<id> - Suppression réussie"""
        product_id = sample_product.id
        response = client.delete(
            f'/api/product/{product_id}',
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.get_json()
        assert data['message'] == 'Product deleted successfully'

        # Verify product was deleted from database
        deleted_product = Product.query.get(product_id)
        assert deleted_product is None

    def test_delete_product_unauthorized(self, client, db_session, sample_product):
        """Test DELETE /product/<id> - Non authentifié"""
        response = client.delete(f'/api/product/{sample_product.id}')
        assert response.status_code == 401
        assert "You need to be authenticated" in response.get_data(as_text=True)

    def test_delete_product_not_found(self, client, db_session, auth_headers):
        """Test DELETE /product/<id> - Produit inexistant"""
        response = client.delete(
            '/api/product/99999',
            headers=auth_headers
        )
        assert response.status_code == 404
        data = response.get_json()
        assert data['message'] == 'Product not found'

    def test_delete_product_twice(self, client, db_session, sample_product, auth_headers):
        """Test DELETE /product/<id> - Suppression d'un produit déjà supprimé"""
        product_id = sample_product.id
        
        # First deletion
        response1 = client.delete(
            f'/api/product/{product_id}',
            headers=auth_headers
        )
        assert response1.status_code == 200

        # Second deletion should fail
        response2 = client.delete(
            f'/api/product/{product_id}',
            headers=auth_headers
        )
        assert response2.status_code == 404


class TestProductPermissions:
    """Tests for authentication and permissions"""

    def test_get_products_no_auth_required(self, client, db_session, sample_product):
        """Test GET /product/ - Pas besoin d'authentification"""
        response = client.get('/api/product/')
        assert response.status_code == 200

    def test_get_product_by_id_no_auth_required(self, client, db_session, sample_product):
        """Test GET /product/<id> - Pas besoin d'authentification"""
        response = client.get(f'/api/product/{sample_product.id}')
        assert response.status_code == 200

    def test_create_product_requires_auth(self, client, db_session, sample_company):
        """Test POST /product/ - Authentification requise"""
        product_data = {
            "name": "Test Product",
            "comment": "Test Comment",
            "quantity": 10,
            "company_id": sample_company.id
        }
        response = client.post('/api/product/', json=product_data)
        assert response.status_code == 401

    def test_update_product_requires_auth(self, client, db_session, sample_product):
        """Test PUT /product/<id> - Authentification requise"""
        update_data = {"name": "Updated Product"}
        response = client.put(f'/api/product/{sample_product.id}', json=update_data)
        assert response.status_code == 401

    def test_delete_product_requires_auth(self, client, db_session, sample_product):
        """Test DELETE /product/<id> - Authentification requise"""
        response = client.delete(f'/api/product/{sample_product.id}')
        assert response.status_code == 401
