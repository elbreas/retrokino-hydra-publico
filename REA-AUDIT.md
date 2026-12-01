# REA del entry final Hydra 0.6.3

REA 6.10.1, análisis nuevo de entry/manifiesto finales como texto inerte.

```json
{
  "evidenceId": "ev_0343c4ae828bed2eb9c2e86de26632ab269b531443f68bdeac5f976e9de6fb4f",
  "statistics": {
    "findings": 21,
    "invalid_utf8_files": 0,
    "modules": 0,
    "nested_asar_containers": 0,
    "parse_failures": 0,
    "parsed_javascript_files": 1,
    "relevant_files": 2,
    "skipped_javascript_files": 0,
    "text_bytes_read": 137684,
    "visited_ast_nodes": 20771
  },
  "semanticCounts": {
    "nodes": 14403,
    "relations": 13934,
    "unknowns": 8585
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

Comparación exacta con inputs: release-checks.json. El grafo es parcial y la semántica conserva incógnitas; cero parse failures no demuestra seguridad total ni compatibilidad Android. No se hicieron trazas focalizadas nuevas de Hydra. Las nueve trazas y ambos análisis de Xuper son una revisión distinta, detallada en reports/xuper/. No se copian sus grafos completos al código del plugin.

Comando reproducible: `rea analyze-javascript-application evidence/rea/input --detail summary --evidence_output /ruta/nueva.bundle.json --json --timings`. Usar salida nueva; lockfile/licencia en evidence/tooling. El bundle propio completo está en el source ZIP; GitHub puede conservar solo resumen/metrics.
