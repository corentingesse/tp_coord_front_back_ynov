# -*- encoding: utf-8 -*-
import pytest
import os
from flask import Flask
from flask_login import LoginManager
from apps import create_app, db
from apps.config import DebugConfig
from apps.base.models import Product, Company
from apps.authentication.models import Users
from apps.authentication.jwt import create_access_token


@pytest.fixture(scope='session')
def app():
    """Create application for the tests."""
    # Use SQLite in-memory database for tests
    test_config = DebugConfig()
    test_config.SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    test_config.SECRET_KEY = 'test-secret-key'
    test_config.TESTING = True
    test_config.WTF_CSRF_ENABLED = False
    
    app = create_app(test_config)
    
    # Debug: Print registered routes
    print("\n=== Registered routes ===")
    for rule in app.url_map.iter_rules():
        print(f"{rule.rule} [{', '.join(rule.methods)}]")
    print("========================\n")
    
    with app.app_context():
        db.create_all()
        yield app
        db.drop_all()


@pytest.fixture
def client(app):
    """A test client for the application."""
    return app.test_client()


@pytest.fixture
def db_session(app):
    """Create a database session for tests."""
    with app.app_context():
        # Clear all tables before each test
        db.session.rollback()
        # Delete all records from all tables
        for table in reversed(db.metadata.sorted_tables):
            try:
                db.session.execute(table.delete())
            except Exception:
                pass
        db.session.commit()
        yield db.session
        # Cleanup after test
        db.session.rollback()
        for table in reversed(db.metadata.sorted_tables):
            try:
                db.session.execute(table.delete())
            except Exception:
                pass
        db.session.commit()


@pytest.fixture
def sample_company(db_session):
    """Create a sample company for testing."""
    company = Company(name='Test Company')
    db_session.add(company)
    db_session.commit()
    db_session.refresh(company)
    return company


@pytest.fixture
def sample_product(db_session, sample_company):
    """Create a sample product for testing."""
    product = Product(
        name='Test Product',
        comment='Test Comment',
        quantity=10,
        company_id=sample_company.id
    )
    db_session.add(product)
    db_session.commit()
    db_session.refresh(product)
    return product


@pytest.fixture
def sample_user(db_session, sample_company):
    """Create a sample user for testing."""
    user = Users(
        username='testuser',
        email='test@example.com',
        password='testpassword',  # hash_pass is called in __init__
        company_id=sample_company.id
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)
    return user


@pytest.fixture
def auth_token(app, sample_user):
    """Generate an auth token for testing."""
    with app.app_context():
        token = create_access_token(user=sample_user)
        return token


@pytest.fixture
def auth_headers(auth_token):
    """Return headers with authentication token."""
    return {
        'Authorization': f'Bearer {auth_token}',
        'Content-Type': 'application/json'
    }
