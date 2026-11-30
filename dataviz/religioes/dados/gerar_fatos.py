"""fatos.json do webdoc: o que o mapa não conta sozinho (precisa de município, de fiéis ou de vizinho).
Rodar depois de gerar_data_json.py:  uv run --with polars --with scipy --with numpy python gerar_fatos.py"""
import json
from pathlib import Path
import numpy as np
import polars as pl
from scipy.spatial import cKDTree

AQUI = Path(__file__).parent
t = pl.read_parquet(AQUI / "igrejas_geolocalizadas.parquet")
v = pl.read_csv(AQUI / "vertentes-religiosas.csv")
m = pl.read_csv(AQUI / "municipios.csv", infer_schema_length=9999)
r = pl.read_csv(AQUI / "resultante.csv", separator=";", infer_schema_length=9999)
pai = dict(zip(v["id"], v["id_pai"]))
RAIZES = {95265: "ev", 95264: "ev", 121096: "ev", 95263: "cat", 2827: "afro", 2828: "afro", 2829: "afro"}


def grupo(x):
    while x is not None:
        if x in RAIZES:
            return RAIZES[x]
        x = pai.get(x)
    return "outro"


g = {x: grupo(x) for x in t["vertente_id"].drop_nulls().unique()}
t = t.with_columns(pl.col("vertente_id").replace_strict(g, default="nc", return_dtype=pl.String).alias("g"))

# fiéis: linha Brasil da tabela 9537 (10 anos ou mais)
linha = next(l for l in (AQUI / "ibge_sidra_tabela_9537.csv").read_text("utf-8-sig").splitlines() if l.startswith('"BR"'))
c = [x.strip('"') for x in linha.split(";")]
fi_cat, fi_ev = int(c[4]), int(c[5])
pop10 = sum(int(x) for x in c[4:13] if x.isdigit())

por_mun = t.group_by("id_municipio").agg((pl.col("g") == "cat").sum().alias("c"), (pl.col("g") == "ev").sum().alias("e"))
j = (por_mun.with_columns(pl.col("id_municipio").cast(pl.Int64))
     .join(m.select("municipio", "uf_code", "name"), left_on="id_municipio", right_on="municipio")
     .join(r, left_on=["uf_code", "name"], right_on=["uf", "municipio"]))
maioria = j.filter(pl.col("catolica-apostolica-romana") > 50)

afro = dict(t.filter(pl.col("g") == "afro").group_by("sigla_uf").len().rows())
ad = dict(r.group_by("uf").agg((pl.col("population") * pl.col("umbanda-e-candomble") / 100).sum()).rows())

la, lo = np.radians(t["lat"].to_numpy()), np.radians(t["lon"].to_numpy())
X = 6371.0088 * np.c_[np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)]
d = cKDTree(X).query(X, k=2)[0][:, 1]

# CNPJ religioso ativo (CNAE 9491-0/00, Receita Federal, nov/2026), sem o exterior, que não está no mapa.
# Contagem inteira, sem casar CEP: com_cnae zera CEP com mais de 15 templos (as cidades de CEP único) e não serve de proporção.
CNPJ_ATIVOS = 210665 - 45
afro3 = t.filter((pl.col("g") == "afro") & pl.col("sigla_uf").is_in(["BA", "SP", "RJ"])).height

fatos = {
    "cnpj": CNPJ_ATIVOS, "afro3": round(100 * afro3 / sum(afro.values()), 1),
    "fieis_cat": fi_cat, "fieis_ev": fi_ev, "cat_pct": round(100 * fi_cat / pop10, 4),
    "mun_maj": maioria.height, "mun_ev": maioria.filter(pl.col("e") > pl.col("c")).height,
    "afro_ba": round(ad["BA"] / afro["BA"]), "afro_rs": round(ad["RS"] / afro["RS"]),
    "isolado_km": round(float(d.max()), 1), "vizinho_m": round(float(np.median(d)) * 1000),
    "municipios": t["id_municipio"].n_unique(),
}
alvo = AQUI.parent / "igrejas" / "fatos.json"
if alvo.exists() and "tempo_v" in (velho := json.loads(alvo.read_text())):
    fatos["tempo_v"] = velho["tempo_v"]   # versão do tempo.bin.gz, escrita por gerar_tempo.py
alvo.write_text(json.dumps(fatos, separators=(",", ":")))
print(fatos)
