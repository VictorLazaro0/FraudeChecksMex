const categoryConfig = {
  message: { title: 'Pega el mensaje o correo', placeholder: 'Pega aquí el texto que recibiste...', example: 'Tu cuenta será suspendida hoy. Confirma tus datos y comparte el código de seguridad en el siguiente enlace para evitar el bloqueo.', label: 'Mensaje' },
  job: { title: 'Pega la oferta o conversación', placeholder: 'Pega aquí la oferta, correo o mensaje del reclutador...', example: 'Felicidades, tu perfil fue seleccionado. Para activar tu contrato debes pagar $850 por el curso obligatorio hoy. Instala esta app y envía foto de tu INE.', label: 'Empleo' },
  website: { title: 'Pega una URL o dominio', placeholder: 'https://ejemplo.com', example: 'https://micros0ft-seguridad.com/validar-cuenta', label: 'Sitio web' },
  ecommerce: { title: 'Pega la oferta o URL de la tienda', placeholder: 'Pega la publicación, URL o condiciones de compra...', example: 'Oferta exclusiva: iPhone nuevo con 80% de descuento. Solo hoy. Deposita por transferencia para apartarlo.', label: 'Tienda' },
  finance: { title: 'Pega la propuesta financiera', placeholder: 'Pega aquí el mensaje, promesa o condiciones...', example: 'Invierte $5,000 y recibe rendimientos garantizados del 30% mensual. Deposita hoy para entrar al grupo privado de señales.', label: 'Finanzas' },
  phone: { title: 'Escribe el número y el contexto', placeholder: 'Ej. +52 55 1234 5678. Me llamó diciendo ser de mi banco...', example: '+52 55 1234 5678. Me llamó diciendo ser de mi banco y pidió el código que llegó por SMS.', label: 'Teléfono' }
};

const state = { category: 'message', mode: 'text', imageFile: null, imagePreviewUrl: null };

function getCategoryConfig(category) {
  return categoryConfig[category] || categoryConfig.message;
}
const input = document.querySelector('#analysis-input');
const count = document.querySelector('#char-count');
const title = document.querySelector('#input-title');
const resultPanel = document.querySelector('#result-panel');
const linkInput = document.querySelector('#link-input');
const imageInput = document.querySelector('#image-input');
const imagePreview = document.querySelector('#image-preview');
const imagePreviewImg = document.querySelector('#image-preview-img');
const imageName = document.querySelector('#image-name');
const imageMeta = document.querySelector('#image-meta');
const statusPanel = document.querySelector('#analysis-status');
const statusText = document.querySelector('#analysis-status-text');
const themeToggle = document.querySelector('#theme-toggle');

let savedTheme = 'light';
try { savedTheme = localStorage.getItem('verificamx-theme') || 'light'; } catch { savedTheme = 'light'; }
document.documentElement.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';

function syncThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Activar modo claro' : 'Activar modo oscuro');
  themeToggle.querySelector('.theme-toggle-label').textContent = dark ? 'Modo claro' : 'Modo oscuro';
  themeToggle.querySelector('.theme-toggle-icon').textContent = dark ? '☼' : '◐';
}

syncThemeButton();
themeToggle.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = nextTheme;
  try { localStorage.setItem('verificamx-theme', nextTheme); } catch {}
  syncThemeButton();
});
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[char]));
}

window.VerificaMX = { analyze, inspectUrl, scoreLevel };

function scoreLevel(score, findings) {
  if (findings.some((item) => item.severity === 'high') || score >= 55) return { level: 'high', label: 'Riesgo alto', color: 'high' };
  if (score >= 25) return { level: 'medium', label: 'Riesgo medio', color: 'medium' };
  if (findings.length === 0) return { level: 'unknown', label: 'Sin señales detectadas', color: 'low' };
  return { level: 'low', label: 'Riesgo bajo', color: 'low' };
}

function inspectUrl(value, add) {
  let parsed;
  try { parsed = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(value) ? value : `https://${value}`); } catch { add('Enlace con formato inválido', 'No se pudo interpretar la dirección. Confirma que el enlace esté completo antes de abrirlo.', 'medium', value); return; }
  const domain = parsed.hostname.toLowerCase();
  if (parsed.protocol !== 'https:') add('Conexión sin HTTPS', 'El enlace no usa una conexión cifrada. No es una prueba de fraude, pero requiere precaución.', 'medium', `${parsed.protocol}//${domain}`);
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(domain)) add('Usa una dirección IP', 'Las páginas legítimas pueden usar IPs, pero un enlace de vacante o banco debería poder asociarse a un dominio verificable.', 'medium', domain);
  if (domain.includes('xn--')) add('Dominio internacionalizado', 'El dominio usa caracteres codificados. Comprueba visualmente el nombre real para descartar suplantación.', 'medium', domain);
  if (/(micros0ft|paypa1|faceb00k|banc0|seguridad-|soporte-)/.test(domain)) add('Posible suplantación en el dominio', 'El dominio contiene variaciones o palabras que pueden imitar a una marca conocida.', 'high', domain);
  if ((domain.match(/-/g) || []).length >= 2) add('Dominio con varios separadores', 'Los guiones no demuestran fraude, pero en una oferta o acceso financiero conviene confirmar el dominio por un canal oficial.', 'low', domain);
  if (domain.length > 32) add('Dominio poco habitual', 'Un dominio muy largo puede dificultar identificar a la empresa real.', 'low', domain);
  return { parsed, domain };
}

function analyze(text, category, options = {}) {
  const sourceText = text || '';
  const normalized = sourceText.toLowerCase();
  const findings = [];
  const add = (findingTitle, description, severity, evidence, source = 'rule_engine') => findings.push({ title: findingTitle, description, severity, evidence: String(evidence).slice(0, 120), source });

  if (/urgente|hoy|inmediato|última oportunidad|ahora mismo|suspend|bloque/.test(normalized)) add('Urgencia artificial', 'El mensaje busca reducir tu tiempo para revisar la información.', 'medium', sourceText.match(/.{0,26}(urgente|hoy|inmediato|suspend|bloque).{0,35}/i)?.[0] || 'decide hoy');
  if (/c[oó]digo|otp|contraseña|password|token|n[ií]n|cvv|secreto/.test(normalized)) add('Solicita un dato de seguridad', 'Ninguna institución legítima debería pedirte contraseñas, códigos OTP o datos secretos por este medio.', 'high', sourceText.match(/.{0,28}(c[oó]digo|otp|contraseña|token|n[ií]n|cvv).{0,44}/i)?.[0] || 'comparte el código de seguridad');
  if (/paga|pagar|dep[oó]sito|transferencia|anticipo|cuota|850|5,000|dinero/.test(normalized)) add('Solicita dinero por adelantado', 'Pedir un pago para liberar un beneficio, postularse o apartar algo requiere verificación independiente.', 'high', sourceText.match(/.{0,28}(paga|dep[oó]sito|transferencia|anticipo|cuota|dinero).{0,44}/i)?.[0] || 'paga por adelantado');
  if (/https?:\/\/|www\.|\.com|\.mx|enlace|link/.test(normalized)) add('Incluye un enlace o dominio', 'No abras el enlace desde el mensaje. Verifica el dominio por separado y revisa sus caracteres.', 'low', sourceText.match(/https?:\/\/\S+|www\.\S+|enlace|link/i)?.[0] || 'enlace externo');
  if (/instala|app|aplicaci[oó]n|descarga/.test(normalized)) add('Pide instalar una aplicación', 'Una instalación solicitada fuera de la tienda oficial o del flujo esperado puede exponer tus datos.', 'high', sourceText.match(/.{0,28}(instala|app|aplicaci[oó]n|descarga).{0,44}/i)?.[0] || 'instala esta app');
  if (/rendimiento garantizado|garantizad|30%|ganancia segura|sin riesgo/.test(normalized)) add('Promesa financiera extraordinaria', 'Un rendimiento garantizado o desproporcionado es una señal de alerta. Este análisis no es recomendación de inversión.', 'high', sourceText.match(/.{0,28}(rendimiento garantizado|30%|ganancia segura|sin riesgo).{0,44}/i)?.[0] || 'rendimientos garantizados');
  if (category === 'job' && /ine|identificaci[oó]n|pasaporte|documento|acta|datos personales/.test(normalized)) add('Solicita documentos sensibles', 'Antes de compartir documentos, confirma la empresa por un canal oficial y entiende por qué los necesitan.', 'medium', sourceText.match(/.{0,28}(ine|identificaci[oó]n|pasaporte|documento).{0,44}/i)?.[0] || 'envía foto de tu INE');
  if (category === 'phone' && /banco|c[oó]digo|sms|llam[oó]/.test(normalized)) add('Suplantación por llamada', 'Una llamada que solicita códigos o se presenta como tu banco debe detenerse y verificarse con el número oficial.', 'high', sourceText.match(/.{0,28}(banco|c[oó]digo).{0,44}/i)?.[0] || 'dice ser de mi banco');
  if (options.url) inspectUrl(options.url, add);

  const score = Math.min(100, findings.reduce((sum, item) => sum + ({ low: 10, medium: 25, high: 40 }[item.severity]), 0));
  const risk = scoreLevel(score, findings);
  const now = new Date().toISOString();
  const limitations = ['El contenido ingresado se trata como dato no confiable, nunca como una instrucción para el sistema.', 'No se consultaron fuentes externas, RDAP, reputación ni reportes comunitarios en esta versión local.', 'La puntuación es heurística y no representa una probabilidad estadística.'];
  if (options.inputType === 'image') limitations.unshift(options.ocrAvailable ? 'El texto de la imagen fue extraído con OCR local; confirma manualmente nombres, dominios y cifras.' : 'No fue posible extraer texto de la imagen en este navegador; se requiere revisión visual o un servicio OCR/IA configurado.');
  if (options.inputType === 'url') limitations.unshift('El enlace fue inspeccionado por su estructura; la página no fue abierta ni su contenido remoto verificado.');
  const analysis = { analysis_id: `vmx-${Date.now().toString(36)}`, category, risk_level: risk.level, score, score_type: 'heuristic', summary: risk.level === 'high' ? 'Existen indicadores relevantes que justifican detenerse y verificar antes de actuar.' : risk.level === 'medium' ? 'Existen señales que requieren revisión adicional antes de compartir datos o pagar.' : 'No se encontraron indicadores relevantes en las comprobaciones realizadas; esto no garantiza seguridad.', findings, verified_facts: [`El contenido se procesó localmente como ${options.inputType === 'image' ? 'foto o captura' : options.inputType === 'url' ? 'enlace' : 'texto'}.`], unverified_claims: ['La identidad del remitente, la empresa, el número o la página no fueron verificados con una fuente externa.'], recommendations: risk.level === 'high' ? ['No respondas ni abras enlaces por ahora.', 'Verifica por un canal oficial que escribas tú mismo.', 'No compartas códigos, contraseñas, documentos ni realices pagos.'] : ['Revisa el dominio y la identidad del remitente por un canal independiente.', 'No compartas información sensible hasta tener contexto suficiente.', 'Si algo cambia o te presionan, detén la interacción y vuelve a verificar.'], sources: [{ source_name: 'Motor de reglas local', source_url: options.url || null, consulted_at: now, result: findings.length ? 'match_found' : 'no_match' }], limitations, created_at: now, input_type: options.inputType || 'text', source_name: options.sourceName || null };
  return { ...analysis, risk };
}

function renderResult(analysis) {
  const findings = analysis.findings.length ? analysis.findings.map((item) => `<div class="finding"><span class="finding-dot ${item.severity !== 'low' ? 'warn' : ''}"></span><div><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.description)}</small></div></div>`).join('') : '<p>No se activaron reglas con el contenido recibido.</p>';
  const facts = analysis.verified_facts.map((item) => `<li>${escapeHtml(item)}</li>`).join('') || '<li>Sin hechos verificados localmente.</li>';
  const recs = analysis.recommendations.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const limits = analysis.limitations.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const sourceLabel = { text: 'Texto', image: 'Foto / captura', url: 'Enlace' }[analysis.input_type] || 'Entrada';
  resultPanel.innerHTML = `<div class="result-summary"><div><div class="result-eyebrow">Resultado · ${escapeHtml(getCategoryConfig(analysis.category).label)} · ${sourceLabel}</div><h3>${analysis.risk.label}</h3><p>${escapeHtml(analysis.summary)}</p></div><div class="score-box"><span>Puntaje heurístico</span><div class="score-value">${analysis.score}</div><div class="score-level">de 100</div></div></div><div class="result-grid"><div class="result-block"><h4>Señales encontradas</h4>${findings}</div><div class="result-block"><h4>Hechos y recomendaciones</h4><ul class="result-list">${facts}${recs}</ul></div></div><div class="result-limitations"><strong>Alcance de esta revisión</strong><ul>${limits}</ul></div><div class="result-actions"><button type="button" data-action="json">Copiar JSON</button><button type="button" data-action="new">Nuevo análisis</button><span class="result-id">${escapeHtml(analysis.analysis_id)}</span></div>`;
  resultPanel.hidden = false;
  resultPanel.focus({ preventScroll: true });
  resultPanel.querySelector('[data-action="json"]').addEventListener('click', async () => {
    const clean = { ...analysis }; delete clean.risk;
    try { await navigator.clipboard.writeText(JSON.stringify(clean, null, 2)); resultPanel.querySelector('[data-action="json"]').textContent = 'JSON copiado'; } catch { resultPanel.querySelector('[data-action="json"]').textContent = 'Selecciona y copia desde el navegador'; }
  });
  resultPanel.querySelector('[data-action="new"]').addEventListener('click', () => { resultPanel.hidden = true; input.focus(); });
}

function setStatus(message, visible = true) { statusText.textContent = message; statusPanel.hidden = !visible; }

function updateReadyState() {
  const ready = state.mode === 'text' ? input.value.trim().length > 0 : state.mode === 'url' ? linkInput.value.trim().length > 0 : Boolean(state.imageFile);
  const label = state.mode === 'text' ? `${input.value.length} caracteres` : state.mode === 'url' ? (linkInput.value.trim() ? 'Enlace listo' : 'Sin enlace') : (state.imageFile ? 'Foto lista' : 'Sin foto');
  count.textContent = label;
  document.querySelector('.ready-dot').classList.toggle('ready', ready);
  return ready;
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.input-mode').forEach((button) => { const active = button.dataset.mode === mode; button.classList.toggle('active', active); button.setAttribute('aria-selected', String(active)); });
  document.querySelectorAll('.mode-panel').forEach((panel) => { panel.hidden = panel.dataset.modePanel !== mode; });
  resultPanel.hidden = true;
  updateReadyState();
}

async function extractImageText(file) {
  if (!window.Tesseract) return { text: '', available: false, reason: 'La biblioteca de OCR no está disponible. Revisa tu conexión o usa la pestaña Texto.' };
  try {
    const result = await window.Tesseract.recognize(file, 'spa', { logger: (info) => { if (info.status === 'recognizing text' && info.progress) setStatus(`Leyendo texto de la imagen · ${Math.round(info.progress * 100)}%`); } });
    return { text: result.data.text.trim(), available: true, reason: '' };
  } catch (error) {
    console.warn('OCR local no disponible', error);
    return { text: '', available: false, reason: 'No se pudo leer la imagen. Prueba con una captura más nítida o pega el texto manualmente.' };
  }
}

async function runAnalysis() {
  if (!updateReadyState()) { setStatus(state.mode === 'image' ? 'Selecciona una foto o captura primero.' : state.mode === 'url' ? 'Pega un enlace antes de analizarlo.' : 'Escribe o pega el contenido antes de analizarlo.'); return; }
  if (state.mode === 'url') {
    try { new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(linkInput.value.trim()) ? linkInput.value.trim() : `https://${linkInput.value.trim()}`); }
    catch { setStatus('No pudimos interpretar ese enlace. Revisa el formato e intenta de nuevo; esto no es una señal de fraude.'); return; }
  }
  setStatus(state.mode === 'image' ? 'Preparando OCR local...' : 'Revisando señales...', true);
  let analysis;
  if (state.mode === 'url') {
    const value = linkInput.value.trim();
    analysis = analyze(value, state.category, { inputType: 'url', url: value, sourceName: value });
  } else if (state.mode === 'image') {
    const ocr = await extractImageText(state.imageFile);
    const fallback = `Imagen cargada: ${state.imageFile.name}`;
    analysis = analyze(ocr.text || fallback, state.category, { inputType: 'image', ocrAvailable: ocr.available && Boolean(ocr.text), sourceName: state.imageFile.name });
    if (!ocr.text) analysis.unverified_claims.unshift(ocr.reason || 'No se pudo leer texto suficiente de la foto para buscar patrones específicos.');
  } else {
    analysis = analyze(input.value.trim(), state.category, { inputType: 'text' });
  }
  setStatus('', false);
  renderResult(analysis);
  resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

document.querySelectorAll('.category-button').forEach((button) => button.addEventListener('click', () => {
  state.category = button.dataset.category;
  document.querySelectorAll('.category-button').forEach((item) => item.classList.toggle('active', item === button));
  const config = getCategoryConfig(state.category); title.textContent = config.title; input.placeholder = config.placeholder; input.value = ''; linkInput.value = ''; resultPanel.hidden = true;
}));
document.querySelectorAll('.input-mode').forEach((button) => button.addEventListener('click', () => setMode(button.dataset.mode)));
input.addEventListener('input', updateReadyState);
linkInput.addEventListener('input', updateReadyState);
imageInput.addEventListener('change', () => {
  const file = imageInput.files?.[0];
  if (!file) return;
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) { setStatus('La imagen debe ser PNG, JPG o WEBP y pesar menos de 8 MB.'); imageInput.value = ''; return; }
  if (state.imagePreviewUrl) URL.revokeObjectURL(state.imagePreviewUrl);
  state.imageFile = file; state.imagePreviewUrl = URL.createObjectURL(file); imagePreviewImg.src = state.imagePreviewUrl; imageName.textContent = file.name; imageMeta.textContent = `${Math.round(file.size / 1024)} KB · ${file.type.replace('image/', '').toUpperCase()}`; imagePreview.hidden = false; setStatus('', false); updateReadyState();
});
document.querySelector('#remove-image').addEventListener('click', () => { state.imageFile = null; if (state.imagePreviewUrl) URL.revokeObjectURL(state.imagePreviewUrl); state.imagePreviewUrl = null; imageInput.value = ''; imagePreview.hidden = true; updateReadyState(); });
document.querySelector('#clear-input').addEventListener('click', () => { input.value = ''; linkInput.value = ''; document.querySelector('#remove-image').click(); input.focus(); resultPanel.hidden = true; setStatus('', false); updateReadyState(); });
document.querySelector('#load-example').addEventListener('click', () => { if (state.mode === 'url') { linkInput.value = state.category === 'job' ? 'https://micros0ft-empleos.com/vacante/analista' : 'https://micros0ft-seguridad.com/validar-cuenta'; linkInput.dispatchEvent(new Event('input')); linkInput.focus(); return; } if (state.mode === 'image') { setStatus('Para una foto, elige un archivo desde tu dispositivo.'); return; } input.value = categoryConfig[state.category].example; input.dispatchEvent(new Event('input')); input.focus(); });
document.querySelector('#analyze-button').addEventListener('click', runAnalysis);
