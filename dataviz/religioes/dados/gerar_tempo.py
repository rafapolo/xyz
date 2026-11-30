"""tempo.bin.gz: a linha do tempo dos CNPJs religiosos. Rodar depois de extrair_cnpjs_tempo.py:
  uv run --with polars --with numpy --with zopfli python gerar_tempo.py
Formato (little-endian, gzip por zopfli): u32 tamanho do cabeçalho, cabeçalho JSON, e por registro, na ordem de Morton:
  dlat, dlon (delta zigzag de 1e-4 grau, 4 planos de bytes cada), abre u16 e fecha u16 (2 planos; meses desde jan/1900, 65535 = nunca), cat u8 (vertente)."""
import hashlib, json, struct
from datetime import date
from pathlib import Path
import numpy as np
import polars as pl
import zopfli.gzip
from gerar_data_json import COARSE_ANCHORS, _morton, _planos, _zigzag_delta, carregar_vertentes, coarse_bucket

AQUI = Path(__file__).parent
df = pl.read_parquet(AQUI / "cnpjs_religiosos_tempo.parquet")
total = df.height
mun = pl.read_csv(AQUI / "municipios.csv", infer_schema_length=9999).select(pl.col("municipio").cast(pl.String).alias("id_municipio"), pl.col("lat").alias("mlat"), pl.col("lon").alias("mlon"))
df = df.join(mun, on="id_municipio", how="left").with_columns(pl.col("lat").is_not_null().alias("no_cep"), pl.coalesce("lat", "mlat").alias("lat"), pl.coalesce("lon", "mlon").alias("lon"))
sem_lugar = df.filter(pl.col("lat").is_null()).height
df = df.filter(pl.col("lat").is_not_null())
by_id = carregar_vertentes()
ancora = {a["id"]: i for i, a in enumerate(COARSE_ANCHORS)}
cat = {v: ancora.get(coarse_bucket(v, by_id), len(COARSE_ANCHORS)) for v in df["vertente_id"].drop_nulls().unique()}
mes = lambda c: (pl.col(c).dt.year() - 1900) * 12 + pl.col(c).dt.month() - 1
df = df.with_columns(pl.col("vertente_id").replace_strict(cat, default=len(COARSE_ANCHORS) + 1, return_dtype=pl.UInt8).alias("cat"),
    mes("abre").clip(0).alias("o"), pl.when(pl.col("situacao") == "2").then(65535).otherwise(mes("muda")).fill_null(65535).alias("c"))
df = df.with_columns(pl.when(pl.col("c") < pl.col("o")).then(pl.col("o")).otherwise(pl.col("c")).alias("c"))
# registros no mesmo ponto (CEP único) abrem em girassol, por ordem de abertura: sem isso empilham num ponto só
df = df.sort("o").with_columns(pl.int_range(pl.len()).over("lat", "lon").alias("k"), pl.len().over("lat", "lon").alias("kn"))
k, lat, lon = (df[x].to_numpy().astype(float) for x in ("k", "lat", "lon"))
raio = 0.0006 * np.sqrt(k)                       # ~65 m × √ordem
lat, lon = lat + raio * np.sin(k * 2.399963), lon + raio * np.cos(k * 2.399963) / np.cos(np.radians(lat))
la, lo = np.round(lat * 1e4).astype(np.int64), np.round(lon * 1e4).astype(np.int64)
ordem = np.argsort(_morton(lo - lo.min(), la - la.min()), kind="stable")
u16 = lambda a: a.to_numpy().astype(np.uint16)[ordem]
ativos = int((df["c"] == 65535).sum())
cab = {"n": df.height, "total": total, "semLugar": sem_lugar, "noCep": int(df["no_cep"].sum()), "ativos": ativos, "ultimo": int(df["o"].max())}
cj = json.dumps(cab, separators=(",", ":")).encode()
bruto = struct.pack("<I", len(cj)) + cj + _planos(_zigzag_delta(la[ordem])) + _planos(_zigzag_delta(lo[ordem])) + _planos(u16(df["o"])) + _planos(u16(df["c"])) + df["cat"].to_numpy()[ordem].tobytes()
gz = zopfli.gzip.compress(bruto, numiterations=5)
(AQUI.parent / "igrejas" / "tempo.bin.gz").write_bytes(gz)
f = AQUI.parent / "igrejas" / "fatos.json"
d = json.loads(f.read_text()); d["tempo_v"] = hashlib.sha1(gz).hexdigest()[:10]; f.write_text(json.dumps(d, separators=(",", ":")))
print(cab, len(gz))
