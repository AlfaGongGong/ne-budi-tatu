# pocetne postavke ljuske kad se nbt pokrene iz Termuxa
[ -f /etc/profile ] && . /etc/profile
[ -f ~/.bashrc ] && . ~/.bashrc
. /root/nebudi_tatu/tools/nbt.sh
nbt $NBT_MOD
unset NBT_MOD
