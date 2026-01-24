# -*- encoding: utf-8 -*-

import os
from datetime import datetime, timedelta, timezone
from functools import wraps

import jwt
from flask import current_app, jsonify, request, g

from apps.authentication.models import Users


def _jwt_secret() -> str:
    """
    Secret used to sign JWTs.
    Priority:
      1) app.config.SECRET_KEY (existing Flask config)
      2) env JWT_SECRET
    """
    secret = getattr(current_app.config, "SECRET_KEY", None) or os.getenv("JWT_SECRET")
    if not secret:
        # Dev-friendly fallback. In production you MUST set SECRET_KEY or JWT_SECRET.
        secret = "change-me"
    return secret


def create_access_token(*, user: Users, expires_in_seconds: int = 3600) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user.id),
        "username": user.username,
        "iat": int(now.timestamp()),
        "exp": int((now + timedelta(seconds=expires_in_seconds)).timestamp()),
        # Hasura-specific claims
        "https://hasura.io/jwt/claims": {
            "x-hasura-user-id": str(user.id),
            "x-hasura-default-role": "user",
            "x-hasura-allowed-roles": ["user"],
            "x-hasura-company-id": str(user.company_id) if user.company_id else None
        }
    }
    return jwt.encode(payload, _jwt_secret(), algorithm="HS256")


def _decode_token(token: str) -> dict:
    return jwt.decode(token, _jwt_secret(), algorithms=["HS256"])


def _bearer_token() -> str | None:
    auth = request.headers.get("Authorization", "")
    if not auth:
        return None
    parts = auth.split(" ", 1)
    if len(parts) != 2:
        return None
    scheme, token = parts[0], parts[1]
    if scheme.lower() != "bearer" or not token:
        return None
    return token


def get_user_from_jwt() -> Users | None:
    token = _bearer_token()
    if not token:
        return None
    try:
        payload = _decode_token(token)
    except Exception:
        return None
    user_id = payload.get("sub")
    if not user_id:
        return None
    return Users.query.filter_by(id=int(user_id)).first()


def jwt_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _bearer_token()
        if not token:
            return jsonify({"error": "missing_authorization_header"}), 401
        try:
            payload = _decode_token(token)
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "token_expired"}), 401
        except Exception:
            return jsonify({"error": "invalid_token"}), 401

        user_id = payload.get("sub")
        user = Users.query.filter_by(id=int(user_id)).first() if user_id else None
        if not user:
            return jsonify({"error": "user_not_found"}), 401

        g.jwt_user = user
        return fn(*args, **kwargs)

    return wrapper

