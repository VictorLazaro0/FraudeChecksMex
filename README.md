# FraudeChecksMex

Prototipo funcional de FraudeChecksMex, una plataforma de prevención y análisis de posibles estafas para México (`es-MX`).

## Ejecutar

No requiere instalación de dependencias. Desde esta carpeta:

```bash
python3 -m http.server 4173
```

Después abre `http://localhost:4173`.

Para ejecutar las pruebas deterministas del motor en el navegador, abre `http://localhost:4173/tests.html`. El resultado muestra cada caso y marca error si alguna prueba falla.

## Alcance de esta versión

- SPA responsive con las áreas de Analizador, Método, Comunidad y Aprende.
- Tres guías informativas accesibles desde Aprende: búsqueda de empleo, phishing y pasos posteriores a un posible fraude.
- Categorías `message`, `job`, `website`, `ecommerce`, `finance` y `phone`.
- Tres fuentes de entrada: texto de correo/mensaje, foto o captura y enlace de vacante/página.
- OCR local opcional para extraer texto de capturas con Tesseract.js; si no está disponible, el resultado declara la limitación.
- Inspección estructural de URLs sin abrir la página: HTTPS, IP, punycode, suplantación de marca, longitud y separadores del dominio.
- Motor de reglas determinista local con urgencia artificial, solicitudes de códigos, pagos anticipados, enlaces, apps, promesas financieras, documentos sensibles y suplantación de dominios.
- Puntaje heurístico `0-100`, niveles de riesgo y recomendaciones preventivas.
- Salida JSON compatible con el contrato de la especificación y botón para copiarla.
- El texto y los enlaces se analizan localmente; OCR descarga Tesseract.js desde jsDelivr y puede descargar datos de idioma externos. Consulta `privacy.html` para conocer el alcance y las limitaciones.
- La sección Comunidad es ilustrativa; el envío real de reportes todavía no está habilitado.

La evaluación disponible en este MVP es heurística y local: OCR opcional para leer capturas más un motor de reglas para detectar señales. No usa un modelo generativo ni verifica identidades o el contenido remoto de una página. Consulta `privacy.html` para detalles de privacidad.

## Próximo paso técnico

Para producción habría que conectar un backend con adaptadores aislados para RDAP, reputación, Safe Browsing, VirusTotal y reportes comunitarios, registrar `unavailable` cuando una fuente no responda y añadir un proveedor de IA multimodal con OCR/visión bajo políticas de privacidad explícitas.
