# REA 0.6.2

Ejecución nueva real de rea-agents 6.10.1 (lockfile histórico, npm ci --ignore-scripts --omit=optional). Se analizó JS/manifiesto como texto inerte.

```json
{
  "evidenceId": "ev_8f2e6b422c490e4b4cd1245b2b2f4c7b7cd6b26bad0e3e3ca5fe9585f1ce46f0",
  "statistics": {
    "findings": 21,
    "invalid_utf8_files": 0,
    "modules": 0,
    "nested_asar_containers": 0,
    "parse_failures": 0,
    "parsed_javascript_files": 1,
    "relevant_files": 2,
    "skipped_javascript_files": 0,
    "text_bytes_read": 129916,
    "visited_ast_nodes": 19581
  },
  "semanticCounts": {
    "nodes": 13550,
    "relations": 13037,
    "unknowns": 8122
  },
  "coverage": {
    "limits": [],
    "omitted_nodes": 0,
    "omitted_relations": 0,
    "status": "unknown",
    "truncated": false
  },
  "exitCode": 0
}
```

Grafo parcial y semántica unknown, sin truncamiento. Cero fallos de parseo no certifica seguridad/Android; findings no son vulnerabilidades verificadas. hNasaAssetUrl, CineInfo, Kino.fetch y reproducción requieren además revisión y pruebas funcionales. No se hicieron nuevas trazas focalizadas en esta versión. Inputs/summary/timing/bundle completos en evidence/rea.

Comando: `rea analyze-javascript-application evidence/rea/input --detail summary --evidence_output /ruta/nueva.bundle.json --json --timings`. No sobrescribir bundles retenidos. En GitHub se conserva metrics/summary; el bundle grande está en el ZIP completo.
