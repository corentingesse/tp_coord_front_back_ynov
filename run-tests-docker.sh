#!/bin/bash

# Script pour lancer les tests dans Docker

set -e

echo "========================================="
echo "Lancement des tests dans Docker"
echo "========================================="

# Couleurs pour les messages
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Tests Frontend dans Docker
echo -e "\n${BLUE}=== Tests Frontend (Docker) ===${NC}"
docker compose exec frontend_tp_coord_front_back npm test || \
docker compose exec frontend_tp_coord_front_back sh -c "cd /app && npm install && npm test" || \
echo -e "${RED}Les tests frontend ont échoué${NC}"

# Tests Backend dans Docker
echo -e "\n${BLUE}=== Tests Backend (Docker) ===${NC}"
docker compose exec backend_tp_coord_front_back python3 -m pytest tests/ -v || \
docker compose exec backend_tp_coord_front_back sh -c "pip install pytest pytest-flask pytest-cov faker && python3 -m pytest tests/ -v" || \
echo -e "${RED}Les tests backend ont échoué${NC}"

echo -e "\n${GREEN}========================================="
echo "Tests terminés"
echo "=========================================${NC}"
