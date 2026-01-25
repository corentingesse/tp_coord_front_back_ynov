#!/bin/bash

# Script pour lancer les tests backend dans Docker

set -e

echo "========================================="
echo "Lancement des tests backend dans Docker"
echo "========================================="

# Vérifier si le conteneur existe
if ! docker ps -a | grep -q backend_tp_coord_front_back; then
    echo "Le conteneur backend_tp_coord_front_back n'existe pas."
    echo "Lancez d'abord: docker compose up -d"
    exit 1
fi

# Vérifier si pytest est installé dans le conteneur
if ! docker exec backend_tp_coord_front_back python3 -m pytest --version > /dev/null 2>&1; then
    echo "pytest n'est pas installé dans le conteneur."
    echo "Installation de pytest..."
    docker exec backend_tp_coord_front_back pip install pytest pytest-flask pytest-cov faker
fi

# Lancer les tests
echo "Lancement des tests..."
docker exec backend_tp_coord_front_back python3 -m pytest tests/ -v

echo "========================================="
echo "Tests terminés"
echo "========================================="
