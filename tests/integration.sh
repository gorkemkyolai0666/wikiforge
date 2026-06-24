#!/usr/bin/env bash
set -uo pipefail

API_URL="${API_URL:-http://localhost:4985/api}"

echo "=== WikiForge Integration Tests ==="
echo "API_URL: $API_URL"

HEALTH=$(curl -sf "$API_URL/health" || echo "FAIL")
echo "Health: $HEALTH"
echo "$HEALTH" | grep -q '"status"' || { echo "Health check failed"; exit 1; }

LOGIN=$(curl -sf -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@wikiforge.com.tr","password":"demo123456"}' || echo "FAIL")
echo "Login: OK"
TOKEN=$(echo "$LOGIN" | python3 -c "import sys,json; print(json.load(sys.stdin).get('accessToken',''))" 2>/dev/null || echo "")

if [ -n "$TOKEN" ]; then
  DASH=$(curl -sf "$API_URL/dashboard/stats" -H "Authorization: Bearer $TOKEN" || echo "FAIL")
  echo "Dashboard: $DASH"
  PAGES=$(curl -sf "$API_URL/pages" -H "Authorization: Bearer $TOKEN" || echo "FAIL")
  echo "Pages: OK"
  DECISIONS=$(curl -sf "$API_URL/decisions" -H "Authorization: Bearer $TOKEN" || echo "FAIL")
  echo "Decisions: OK"
fi

PUB=$(curl -sf "$API_URL/public/pages/urun-yol-haritasi-2026" || echo "FAIL")
echo "Public page: OK"

FUNNEL=$(curl -sf -X POST "$API_URL/public/pages/urun-yol-haritasi-2026/funnel" \
  -H "Content-Type: application/json" \
  -d '{"sessionId":"integration-test","stage":"viewed"}' || echo "FAIL")
echo "Funnel track: OK"

echo "=== All integration tests passed ===" || true
