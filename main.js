/* Calculadora de plan — aplica las reglas de la propuesta:
   topes por plan, +1,5 UF por cada 20 docs sobre el tope,
   0,18 UF por trabajador sobre el tope y +45% del plan por razón social adicional. */

const PLANES = [
  { nombre: 'Básico',   base: 5,  topeDocs: 20, topeTrab: 3,  onboarding: 2.5 },
  { nombre: 'Crece',    base: 9,  topeDocs: 40, topeTrab: 5,  onboarding: 3.5 },
  { nombre: 'Integral', base: 15, topeDocs: 60, topeTrab: 10, onboarding: 6 },
];

const UF_POR_BLOQUE_DOCS = 1.5;   // por cada 20 documentos sobre el tope
const DOCS_POR_BLOQUE = 20;
const UF_POR_TRABAJADOR = 0.18;   // por persona sobre el tope
const RECARGO_RAZON_SOCIAL = 0.45; // 45% del plan por cada razón social adicional

const form = document.getElementById('calc-form');
const salida = {
  plan: document.getElementById('out-plan'),
  uf: document.getElementById('out-uf'),
  clp: document.getElementById('out-clp'),
  lineas: document.getElementById('out-lines'),
  onboarding: document.getElementById('out-onboarding'),
  cta: document.getElementById('out-cta'),
};
const numeroUF = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const numeroCLP = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });

const uf = (valor) => `${numeroUF.format(valor)} UF`;
const clp = (valor) => numeroCLP.format(Math.round(valor));

function leerEntero(id, minimo, porDefecto) {
  const valor = Number.parseInt(document.getElementById(id).value, 10);
  return Number.isFinite(valor) && valor >= minimo ? valor : porDefecto;
}

function elegirPlan(docs, trabajadores) {
  return PLANES.find((p) => docs <= p.topeDocs && trabajadores <= p.topeTrab)
      ?? PLANES[PLANES.length - 1];
}

function cotizar() {
  const docs = leerEntero('docs', 0, 0);
  const trabajadores = leerEntero('trabajadores', 0, 0);
  const razones = Math.max(1, leerEntero('razones', 1, 1));
  const valorUF = Number.parseFloat(document.getElementById('uf').value) || 40820;

  const plan = elegirPlan(docs, trabajadores);

  const docsExtra = Math.max(0, docs - plan.topeDocs);
  const bloquesDocs = Math.ceil(docsExtra / DOCS_POR_BLOQUE);
  const ufDocs = bloquesDocs * UF_POR_BLOQUE_DOCS;

  const trabajadoresExtra = Math.max(0, trabajadores - plan.topeTrab);
  const ufTrabajadores = trabajadoresExtra * UF_POR_TRABAJADOR;

  const razonesExtra = razones - 1;
  const ufRazones = razonesExtra * RECARGO_RAZON_SOCIAL * plan.base;

  const totalUF = plan.base + ufDocs + ufTrabajadores + ufRazones;

  const lineas = [
    { texto: `Plan ${plan.nombre} · hasta ${plan.topeDocs} docs y ${plan.topeTrab} trabajadores`, valor: uf(plan.base) },
  ];
  if (bloquesDocs > 0) {
    lineas.push({
      texto: `${docsExtra} ${docsExtra === 1 ? 'documento' : 'documentos'} sobre el tope · ${bloquesDocs} ${bloquesDocs === 1 ? 'bloque' : 'bloques'} de 20`,
      valor: `+ ${uf(ufDocs)}`,
    });
  }
  if (trabajadoresExtra > 0) {
    lineas.push({
      texto: `${trabajadoresExtra} ${trabajadoresExtra === 1 ? 'trabajador' : 'trabajadores'} sobre el tope · 0,18 UF c/u`,
      valor: `+ ${uf(ufTrabajadores)}`,
    });
  }
  if (razonesExtra > 0) {
    lineas.push({
      texto: `${razonesExtra} ${razonesExtra === 1 ? 'razón social adicional' : 'razones sociales adicionales'} · +45% del plan c/u`,
      valor: `+ ${uf(ufRazones)}`,
    });
  }

  salida.plan.textContent = plan.nombre;
  salida.uf.textContent = numeroUF.format(totalUF);
  salida.clp.textContent = `${clp(totalUF * valorUF)} aprox. al mes`;
  salida.onboarding.textContent = `${uf(plan.onboarding)} (${clp(plan.onboarding * valorUF)})`;

  salida.lineas.replaceChildren(...lineas.map(({ texto, valor }) => {
    const li = document.createElement('li');
    li.append(texto);
    const monto = document.createElement('span');
    monto.textContent = valor;
    li.append(monto);
    return li;
  }));

  const mensaje =
    `Hola Tatiana, quiero agendar un diagnóstico. Mi operación: ${docs} docs/mes, ` +
    `${trabajadores} ${trabajadores === 1 ? 'trabajador' : 'trabajadores'} y ` +
    `${razones} ${razones === 1 ? 'razón social' : 'razones sociales'}. ` +
    `La calculadora me sugiere el plan ${plan.nombre} (${uf(totalUF)}/mes).`;
  const enlace = `https://wa.me/56973327384?text=${encodeURIComponent(mensaje)}`;
  salida.cta.href = enlace;
  salida.cta.textContent = `Agenda tu diagnóstico por WhatsApp`;
}

if (form) {
  form.addEventListener('input', cotizar);
  cotizar();
}

/* Año del footer */
const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

/* Reveal al hacer scroll */
const animables = document.querySelectorAll(
  '.section .h2, .section__lede, .card, .plan, .mod, .row, .term, .step, .cta-card, .calc__form, .calc__out, .note'
);

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
  animables.forEach((el) => el.classList.add('is-in'));
} else {
  animables.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 45}ms`;
  });
  const observer = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('is-in');
        observer.unobserve(entrada.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
  animables.forEach((el) => observer.observe(el));
}
