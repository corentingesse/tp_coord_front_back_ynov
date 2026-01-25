#!/bin/bash

# Script pour lancer les tests frontend et backend

set -e

echo "========================================="
echo "Lancement des tests"
echo "========================================="

# Couleurs pour les messages
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Tests Frontend
echo -e "\n${BLUE}=== Tests Frontend ===${NC}"
cd frontend

if [ ! -d "node_modules" ]; then
    echo "Installation des dépendances frontend..."
    npm install
fi

echo "Lancement des tests frontend..."
npm test || echo -e "${RED}Les tests frontend ont échoué${NC}"

cd ..

# Tests Backend
echo -e "\n${BLUE}=== Tests Backend ===${NC}"
cd backend

# Vérifier si pytest est installé
if ! python3 -m pytest --version > /dev/null 2>&1; then
    echo "Installation des dépendances backend (pytest)..."
    pip3 install pytest pytest-flask pytest-cov faker || echo -e "${RED}Impossible d'installer pytest${NC}"
fi

echo "Lancement des tests backend..."
python3 -m pytest tests/ -v || echo -e "${RED}Les tests backend ont échoué${NC}"

cd ..

echo -e "\n${GREEN}========================================="
echo "Tests terminés"
echo "=========================================${NC}"
