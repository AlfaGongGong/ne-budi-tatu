# nbt = ulaz u projekt, nbt venv = ulaz + venv, nbt status = sto se sada izvodi
unalias nbt 2>/dev/null
nbt(){
  cd "/root/nebudi_tatu" || return 1
  case "${1:-}" in
    "") ;;
    venv)
      [ -x .venv/bin/python ] || python3 -m venv --prompt nbt .venv || return 1
      . .venv/bin/activate ;;
    status) cat .logs/status.txt 2>/dev/null; tail -n 10 .logs/korak.out 2>/dev/null ;;
    *) echo "Upotreba: nbt | nbt venv | nbt status"; return 1 ;;
  esac
}
