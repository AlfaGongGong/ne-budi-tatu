#!/usr/bin/env bash
# source tools/prati.sh ; korak "naziv" MAX_SEKUNDI naredba...
PRATI_DIR="${PRATI_DIR:-.logs}"
_ubij(){ local p; for p in $(pgrep -P "$1" 2>/dev/null); do _ubij "$p"; done; kill -9 "$1" 2>/dev/null || true; }
korak(){
  local ime="$1" max="$2" out="$PRATI_DIR/korak.out" t=0 tiho=0 prije=0 vel rc=0 isteklo=0 pid
  shift 2
  mkdir -p "$PRATI_DIR"; : > "$out"
  echo ">> $ime (najvise ${max}s)"
  echo "RADI: $ime, pocetak $(date +%T), najvise ${max}s" > "$PRATI_DIR/status.txt"
  "$@" </dev/null >"$out" 2>&1 &
  pid=$!
  while kill -0 "$pid" 2>/dev/null; do
    sleep 1; t=$((t+1))
    vel=$(wc -c < "$out")
    if [ "$vel" = "$prije" ]; then tiho=$((tiho+1)); else tiho=0; prije=$vel; fi
    if [ $((t % 10)) = 0 ]; then
      if [ "$tiho" -ge 60 ]; then echo "   ! radi ${t}s, bez novog ispisa ${tiho}s (mozda je zapelo)"
      else echo "   ... radi ${t}s | $(tail -n 1 "$out" | cut -c1-50)"; fi
    fi
    if [ "$t" -ge "$max" ]; then isteklo=1; _ubij "$pid"; break; fi
  done
  wait "$pid" 2>/dev/null && rc=0 || rc=$?
  [ "$isteklo" = 1 ] && rc=124
  tail -n 15 "$out" | sed 's/^/   /'
  if [ "$rc" = 0 ]; then echo "   OK (${t}s)"; echo "GOTOVO: $ime (${t}s)" > "$PRATI_DIR/status.txt"
  else echo "   FAIL: $ime, kod $rc$([ "$isteklo" = 1 ] && echo ' (isteklo vrijeme)')"; echo "FAIL: $ime (kod $rc)" > "$PRATI_DIR/status.txt"; fi
  return "$rc"
}
