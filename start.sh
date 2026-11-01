#!/usr/bin/env bash
# =====================================================
# 🏔️ Elaman Travel — Unified Local Runner
# =====================================================

set -e

echo ""
echo "🚀 Elaman Travel платформасын иштетүү..."
echo "====================================================="

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ python3 табылган жок. Сураныч, Python орнотуңуз."
    exit 1
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 1. Backend venv check & start
cd "$ROOT_DIR/backend"
if [ -d ".venv" ]; then
    source .venv/bin/activate
elif [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "📦 Виртуалдык чөйрө түзүлүүдө (backend/.venv)..."
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
fi

echo "⚡ 1/3 Backend API иштетилүүдө (port 8000)..."
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!

# 2. Start modern public website
cd "$ROOT_DIR"
echo "🌐 2/3 Жаңы негизги сайт иштетилүүдө (port 3000)..."
python3 -m http.server 3000 &
SITE_PID=$!

# 3. Start React Admin CRM
cd "$ROOT_DIR/frontend"
if [ ! -d "node_modules" ]; then
    echo "📦 Frontend көз карандылыктар орнотулууда (npm install)..."
    npm install
fi
echo "🔐 3/3 Админ CRM панель иштетилүүдө (port 5173)..."
npm run dev -- --host 0.0.0.0 --port 5173 &
FRONT_PID=$!

cd "$ROOT_DIR"

echo "====================================================="
echo "🎉 БАРДЫК КЫЗМАТТАР ИЙГИЛИКТҮҮ ИШТЕП ЖАТАТ!"
echo ""
echo "  🌐 Негизги заманбап сайт: http://localhost:3000"
echo "  🔐 Админ CRM панель:      http://localhost:5173/admin/login"
echo "  ⚡ FastAPI Backend & API:  http://localhost:8000/docs"
echo ""
echo "Токтотуу үчүн: Ctrl + C басыңыз"
echo "====================================================="

trap "kill $BACKEND_PID $SITE_PID $FRONT_PID 2>/dev/null || true" EXIT INT TERM
wait
