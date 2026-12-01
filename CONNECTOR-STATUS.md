# Estado real de los adaptadores de referencia

| Adaptador | Estado en Hydra 0.6.5 |
|---|---|
| PremiumTV | Selección experimental de un canal DW, opt-in; no la lista completa |
| Nuvio Sports | Protocolo Stremio TV implementado, configurable, acotado a dos catálogos/100 entradas; probado con fixtures/SDK |
| CNCVerse | Mismo protocolo implementado, requiere URL de perfil autorizada propia; probado con fixtures/SDK |
| Caracol/Ditu | No implementado; faltan adaptación DRM/cookies, acceso válido y prueba de servicio |
| TVenVivo | No implementado; falta adaptar y validar el scraper y la procedencia de las señales |
| CablevisionHD | No implementado; faltan adaptación del scraper, dominios/redirecciones y validación de señales |
| Fútbol Libre | No implementado; faltan agenda/resolutores y fuentes deportivas autorizadas verificadas |
| DeporTV | No implementado; faltan agenda/resolutores y fuentes deportivas autorizadas verificadas |
| SuperTV 1 | No implementado; no se utiliza su bootstrap de cuentas compartidas; necesita panel y cuenta autorizados propios |
| SuperTV 2 | No implementado; mismo requisito para el slot/panel correspondiente |
| SuperTV 3 | No implementado; mismo requisito para el slot/panel correspondiente |
| Xuper/portal | No implementado; backend/sesión/firmas ajenas no reutilizados; falta interfaz que admita legítimamente a Hydra |

No todos los pendientes son bloqueos técnicos intrínsecos: algunos son trabajo de adaptación aún no realizado y otros necesitan acceso/procedencia. No se presenta la entrega como integración completa. Las dos implementaciones Stremio no tienen pruebas reales de emisión. Los catálogos de metadatos GitHub no sustituyen a los resolutores.
