"""CNPJs religiosos (CNAE 9491-0/00) com abertura, saída e lugar, para a linha do tempo do mapa.
Lugar = mediana das coordenadas do CNEFE no CEP do CNPJ (o CNPJ não tem coordenada). Vertente = razão social
contra o mesmo dicionário do mapa. Exige `ssh beelink`; só SELECT, e um parquet em /tmp de lá.
Uso: python3 extrair_cnpjs_tempo.py   (grava cnpjs_religiosos_tempo.parquet)"""
import subprocess
from pathlib import Path
from gerar_igrejas_geolocalizadas import carregar_padroes, sql_literal

AQUI = Path(__file__).parent
E = "/home/polo/rodado/br_me_cnpj/estabelecimentos/*.parquet"
M = "/home/polo/rodado/br_me_cnpj/empresas/*.parquet"
C = "/home/polo/rodado/br_ibge_censo_2022/cadastro_enderecos/*.parquet"
case = "\n".join(f"WHEN razao_social ILIKE '%{sql_literal(r['padrao'])}%' THEN {r['vertente_id']}" for r in carregar_padroes()[0])
SQL = f"""
SET memory_limit='10GB';
CREATE TEMP TABLE e AS SELECT cnpj_basico, id_municipio, sigla_uf, cep, situacao_cadastral AS situacao,
  data_inicio_atividade AS abre, data_situacao_cadastral AS muda
  FROM read_parquet('{E}') WHERE cnae_fiscal_principal='9491000'
  AND (ano*100+mes)=(SELECT MAX(ano*100+mes) FROM read_parquet('{E}')) AND sigla_uf <> 'EX';
CREATE TEMP TABLE m AS SELECT cnpj_basico, any_value(razao_social) AS razao_social FROM read_parquet('{M}')
  WHERE (ano*100+mes)=(SELECT MAX(ano*100+mes) FROM read_parquet('{M}')) AND cnpj_basico IN (SELECT cnpj_basico FROM e) GROUP BY 1;
CREATE TEMP TABLE alvo AS SELECT DISTINCT id_municipio, cep FROM e WHERE cep IS NOT NULL;
CREATE TEMP TABLE lugar AS SELECT c.id_municipio, c.cep, median(TRY_CAST(c.latitude AS DOUBLE)) AS lat, median(TRY_CAST(c.longitude AS DOUBLE)) AS lon, count(*) AS n_end
  FROM read_parquet('{C}') c JOIN alvo a ON a.id_municipio=c.id_municipio AND a.cep=c.cep WHERE c.latitude IS NOT NULL GROUP BY 1,2;
COPY (SELECT e.id_municipio, e.sigla_uf, e.cep, e.situacao, e.abre, e.muda, l.lat, l.lon, l.n_end,
  CASE {case} ELSE NULL END AS vertente_id FROM e LEFT JOIN m USING(cnpj_basico) LEFT JOIN lugar l ON l.id_municipio=e.id_municipio AND l.cep=e.cep)
TO '/tmp/cnpjs_religiosos_tempo.parquet' (FORMAT PARQUET, COMPRESSION ZSTD);
SELECT count(*) AS n, count(lat) AS com_lugar FROM '/tmp/cnpjs_religiosos_tempo.parquet';
"""

if __name__ == "__main__":
    subprocess.run(["ssh", "beelink", "cat > /tmp/cnpjs_tempo.sql"], input=SQL, text=True, check=True)
    print(subprocess.run(["ssh", "beelink", '~/bin/duckdb -csv -c ".read /tmp/cnpjs_tempo.sql"'], capture_output=True, text=True, check=True).stdout[-300:])
    subprocess.run(["scp", "-q", "beelink:/tmp/cnpjs_religiosos_tempo.parquet", str(AQUI / "cnpjs_religiosos_tempo.parquet")], check=True)
