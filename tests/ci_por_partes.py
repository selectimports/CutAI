#!/usr/bin/env python3
"""Roda cada cenário em um processo próprio (cabe no limite de tempo de shells curtos), junta os resultados e aplica tests/limites.json.
Uso:  python3 tests/ci_por_partes.py [--timeout 240] [nome ...]   (log em tests/saida/ci_por_partes.log)"""
import json, os, subprocess, sys, time
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI)
import harness as H
argv = sys.argv[1:]; tmo = 240
if "--timeout" in argv:
    i = argv.index("--timeout"); tmo = int(argv[i + 1]); del argv[i:i + 2]
args = [a for a in argv if not a.startswith("--")]
# Cenários que dependem do assistente em etapas (#wz), hoje inativo: o app vai direto ao editor
# depois do upload. Ficam fora do CI até serem reescritos; rode-os por nome para ver a falha.
LEGADOS = {"nav_e_reprocessar": "usa #wzgo (assistente inativo)", "app_unico": "usa o assistente em etapas (inativo)", "alinhamento": "precisa de cortes gerados pelo assistente"}
nomes = [n for n in H.CEN if (not args and n not in LEGADOS) or n in args]
for n, m in LEGADOS.items():
    if not args or n not in args: print(f"PULADO {n}: {m}")
res, log = {}, []
for n in nomes:
    t0 = time.time()
    try:
        subprocess.run([sys.executable, os.path.join(AQUI, "harness.py"), "--only", n], capture_output=True, timeout=tmo)
        res.update(json.load(open(os.path.join(AQUI, "saida", "ultima.json"))))
    except subprocess.TimeoutExpired:
        res[n] = {"excecao": f"estourou {tmo}s"}
    log.append(f"{n}: {time.time()-t0:.0f}s" + (" EXCECAO " + res[n]["excecao"][:80] if "excecao" in res.get(n, {}) else ""))
    print(log[-1], flush=True)
lim = {k: tuple(v) for k, v in json.load(open(os.path.join(AQUI, "limites.json"))).items() if k.split(".")[0] in nomes}
f = H.checar(res, lim)
json.dump(res, open(os.path.join(AQUI, "saida", "ci_por_partes.json"), "w"), ensure_ascii=False, indent=1)
print("FALHAS:\n" + "\n".join(f) if f else f"OK: {len(lim)} limites respeitados em {len(nomes)} cenarios")
sys.exit(1 if f else 0)
