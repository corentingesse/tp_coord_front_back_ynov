# -*- encoding: utf-8 -*-
from flask import render_template, request, jsonify
from flask_login import current_user
from flasgger.utils import swag_from

from apps import db, login_manager
from apps.authentication.forms import LoginForm
from apps.base import blueprint
import re, os

from apps.base.models import Company, Product
from apps.authentication.jwt import get_user_from_jwt

basedir = os.path.abspath(os.path.dirname(__file__))


@blueprint.route('/')
def route_default():
    login_form = LoginForm(request.form)
    if not current_user.is_authenticated:
        return render_template('accounts/login.html', form=login_form)
    return 'API Root - Should return template with active routes'


def to_pascal_case(s):
    return re.sub(r"(?:^|_)(.)", lambda m: m.group(1).upper(), s)


def has_permission(model, method):
    """Lecture publique sur Company/Product, écriture protégée par auth."""
    if method in ['POST', 'PUT', 'PATCH', 'DELETE']:
        # Compat: session flask-login ou JWT Bearer
        if current_user and getattr(current_user, "is_authenticated", False):
            return True
        return get_user_from_jwt() is not None
    return True


# ---------------- COMPANY ROUTES ----------------
@blueprint.route('/company/', endpoint='company-without-id', methods=['GET'])
@swag_from('swagger/company_without_id_specs.yml', endpoint='base_blueprint.company-without-id', methods=['GET'])
@blueprint.route('/company/<int:cmp_id>', endpoint='company-with-id', methods=['GET'])
@swag_from('swagger/company_with_id_specs.yml', endpoint='base_blueprint.company-with-id', methods=['GET'])
@blueprint.route('/company/', endpoint='company-create', methods=['POST'])
@swag_from('swagger/company_create_specs.yml', endpoint='base_blueprint.company-create', methods=['POST'])
def company(cmp_id=None):
    if not has_permission('Company', request.method):
        return "You need to be authenticated", 401

    if request.method == 'GET':
        qs = Company.query
        filter_fields = [f for f in request.args if hasattr(Company, f)]
        for field in filter_fields:
            qs = qs.filter(getattr(Company, field) == request.args.get(field))
        if cmp_id:
            instance = Company.query.get(cmp_id)
            if not instance:
                return jsonify({"message": "Company not found"}), 404
            return jsonify(instance.serialize)
        return jsonify({"data": [c.serialize for c in qs.all()]})

    if request.method == 'POST':
        name = request.form.get('name')
        if not name:
            return jsonify({"message": "name is required"}), 400
        cmp_instance = Company(name=name)
        db.session.add(cmp_instance)
        db.session.commit()
        return jsonify(cmp_instance.serialize), 201


# ---------------- PRODUCT ROUTES ----------------
@blueprint.route('/product/', endpoint='product-without-id', methods=['GET'])
@swag_from('swagger/product_without_id_specs.yml', endpoint='base_blueprint.product-without-id', methods=['GET'])
@blueprint.route('/product/<int:product_id>', endpoint='product-with-id', methods=['GET'])
@swag_from('swagger/product_with_id_specs.yml', endpoint='base_blueprint.product-with-id', methods=['GET'])
@blueprint.route('/product/', endpoint='product-create', methods=['POST'])
@swag_from('swagger/product_create_specs.yml', endpoint='base_blueprint.product-create', methods=['POST'])
@blueprint.route('/product/<int:product_id>', endpoint='product-update', methods=['PUT', 'PATCH'])
@swag_from('swagger/product_create_specs.yml', endpoint='base_blueprint.product-update', methods=['PUT', 'PATCH'])
@blueprint.route('/product/<int:product_id>', endpoint='product-delete', methods=['DELETE'])
@swag_from('swagger/product_with_id_specs.yml', endpoint='base_blueprint.product-delete', methods=['DELETE'])
def product(product_id=None):
    if not has_permission('Product', request.method):
        return "You need to be authenticated", 401

    # ---------- GET ----------
    if request.method == 'GET':
        qs = Product.query
        filter_fields = [f for f in request.args if hasattr(Product, f)]
        for field in filter_fields:
            qs = qs.filter(getattr(Product, field) == request.args.get(field))

        if product_id:
            product_instance = Product.query.get(product_id)
            if not product_instance:
                return jsonify({"message": "Product not found"}), 404
            return jsonify(product_instance.serialize)

        return jsonify({"data": [p.serialize for p in qs.all()]})

    # ---------- POST ----------
    if request.method == 'POST' and request.json:
        name = request.json.get('name')
        comment = request.json.get('comment')
        quantity = request.json.get('quantity')
        company_id = request.json.get('company_id')

        # Vérification des champs obligatoires
        missing_fields = []
        if not name:
            missing_fields.append('name')
        if not company_id:
            missing_fields.append('company_id')

        if missing_fields:
            return jsonify({
                "message": "Missing required fields",
                "fields": missing_fields
            }), 400

        # Vérifie que la company existe
        company = Company.query.get(company_id)
        if not company:
            return jsonify({
                "message": "Invalid company_id",
                "company_id": company_id
            }), 400

        product_instance = Product(
            name=name,
            comment=comment,
            quantity=quantity,
            company_id=company_id
        )
        db.session.add(product_instance)
        db.session.commit()

        return jsonify(product_instance.serialize), 201

    # ---------- PUT / PATCH ----------
    if request.method in ['PUT', 'PATCH'] and request.json:
        product_instance = Product.query.get(product_id)
        if not product_instance:
            return jsonify({"message": "Product not found"}), 404

        product_instance.name = request.json.get('name', product_instance.name)
        product_instance.comment = request.json.get('comment', product_instance.comment)
        product_instance.quantity = request.json.get('quantity', product_instance.quantity)

        db.session.commit()
        return jsonify(product_instance.serialize)

    # ---------- DELETE ----------
    if request.method == 'DELETE' and product_id:
        product_instance = Product.query.get(product_id)
        if not product_instance:
            return jsonify({"message": "Product not found"}), 404

        db.session.delete(product_instance)
        db.session.commit()
        return jsonify({"message": "Product deleted successfully"}), 200


# ---------------- ERROR HANDLERS ----------------
@login_manager.unauthorized_handler
def unauthorized_handler():
    return render_template('home/page-403.html'), 403


@blueprint.errorhandler(403)
def access_forbidden(error):
    return render_template('home/page-403.html'), 403


@blueprint.errorhandler(404)
def not_found_error(error):
    return render_template('home/page-404.html'), 404


@blueprint.errorhandler(500)
def internal_error(error):
    return render_template('home/page-500.html'), 500
