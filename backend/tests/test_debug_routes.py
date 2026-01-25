# Test de débogage pour vérifier les routes disponibles
import pytest

def test_routes_registered(client):
    """Test pour vérifier que les routes sont bien enregistrées"""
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
    
    assert len(product_routes) > 0, f"Aucune route product trouvée. Routes disponibles: {routes}"

def test_api_root(client):
    """Test pour vérifier que l'API root fonctionne"""
    response = client.get('/api/')
    print(f"\n=== Response /api/ ===")
    print(f"Status: {response.status_code}")
    print(f"Data: {response.get_data(as_text=True)}")
    print("=====================\n")

def test_product_route_direct(client):
    """Test direct de la route product"""
    response = client.get('/api/product/')
    print(f"\n=== Response /api/product/ ===")
    print(f"Status: {response.status_code}")
    print(f"Data: {response.get_data(as_text=True)}")
    print("=============================\n")
