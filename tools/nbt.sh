# naredba: nbt (ulaz u projekt + venv), nbt venv (isto), nbt status (sto se sada izvodi)
unalias nbt 2>/dev/null
nbt(){
  cd "/root/nebudi_tatu" || return 1
  [ -x .venv/bin/python ] || python3 -m venv --prompt nbt .venv || return 1
  . .venv/bin/activate
  if [ "${1:-}" = status ]; then cat .logs/status.txt 2>/dev/null; tail -n 10 .logs/korak.out 2>/dev/null; fi
}
