import sys
P = "/home/claude/build/sestante.jsx"
s = open(P, encoding="utf-8").read()
def rep(old, new, n=1):
    global s
    c = s.count(old)
    assert c == n, f"trovate {c} occorrenze (attese {n}) per: {old[:90]!r}"
    s = s.replace(old, new)
def save():
    open(P, "w", encoding="utf-8").write(s)
