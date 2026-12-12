#!/bin/bash
set -e

echo "🚀 SendaOps CI/CD Setup Script"
echo "================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check directory
if [ ! -f "amplify.jsonc" ]; then
    echo -e "${RED}❌ Error: No estás en el directorio sendaops${NC}"
    echo "Ejecutá: cd /Users/jdev/directori-worspace/my-stuff-dev/svelte/sendaops"
    exit 1
fi

echo -e "${GREEN}✅ Directorio correcto${NC}"
echo ""

# Check GitHub CLI
echo "📦 Paso 1: Verificando GitHub CLI..."
if ! command -v gh &> /dev/null; then
    echo -e "${RED}❌ GitHub CLI no instalado${NC}"
    echo "Instalando..."
    brew install gh
fi
echo -e "${GREEN}✅ GitHub CLI: $(gh --version | head -1)${NC}"
echo ""

# Check auth
echo "🔐 Paso 2: Verificando autenticación..."
if ! gh auth status &> /dev/null; then
    echo -e "${YELLOW}⚠️  No autenticado en GitHub${NC}"
    echo ""
    echo "Ejecutá manualmente:"
    echo -e "${YELLOW}gh auth login${NC}"
    echo ""
    exit 0
fi
echo -e "${GREEN}✅ Autenticado en GitHub${NC}"
gh auth status
echo ""

# Check SSH key
echo "🔑 Paso 3: Verificando SSH key..."
SSH_KEY="$HOME/.ssh/sendaops-deploy-2026.pem"
if [ ! -f "$SSH_KEY" ]; then
    echo -e "${RED}❌ SSH key no encontrada: $SSH_KEY${NC}"
    exit 1
fi
echo -e "${GREEN}✅ SSH key encontrada${NC}"
echo ""

# Test connection
echo "🔌 Paso 4: Probando conexión SSH..."
if ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no -o ConnectTimeout=5 ec2-user@3.145.211.61 "echo 'OK'" &> /dev/null; then
    echo -e "${GREEN}✅ Conexión SSH OK${NC}"
else
    echo -e "${RED}❌ No se puede conectar al EC2${NC}"
    exit 1
fi
echo ""

# Configure secrets
echo "🔐 Paso 5: Configurando GitHub Secrets..."
echo ""

echo "→ EC2_SSH_KEY..."
if gh secret set EC2_SSH_KEY < "$SSH_KEY"; then
    echo -e "${GREEN}  ✅ OK${NC}"
else
    echo -e "${RED}  ❌ Error${NC}"
    exit 1
fi

echo "→ EC2_HOST..."
if gh secret set EC2_HOST -b "3.145.211.61"; then
    echo -e "${GREEN}  ✅ OK${NC}"
else
    echo -e "${RED}  ❌ Error${NC}"
    exit 1
fi

echo "→ EC2_USER..."
if gh secret set EC2_USER -b "ec2-user"; then
    echo -e "${GREEN}  ✅ OK${NC}"
else
    echo -e "${RED}  ❌ Error${NC}"
    exit 1
fi

echo ""
echo "🎉 ${GREEN}¡Secretos configurados!${NC}"
echo ""

# Verify
echo "🔍 Verificando secretos..."
gh secret list
echo ""

echo "🚀 ¿Querés probar el auto-deploy?"
echo ""
echo "Ejecutá:"
echo -e "${YELLOW}  echo '<!-- Test $(date +%Y-%m-%d) -->' >> README.md${NC}"
echo -e "${YELLOW}  git add README.md${NC}"
echo -e "${YELLOW}  git commit -m 'test: CI/CD'${NC}"
echo -e "${YELLOW}  git push origin main${NC}"
echo -e "${YELLOW}  gh run watch${NC}"
echo ""
echo -e "${GREEN}✅ CI/CD configurado completamente!${NC}"
