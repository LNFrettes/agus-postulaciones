import { completar, marcar } from '../scripts/campos.js';
import { seleccionar } from '../scripts/selector.js';
import { test, expect, intervenir, revisarObligatorios } from '../scripts/control-manual.js';
import { fileURLToPath } from 'node:url';

const archivo = process.env.FILE_TO_UPLOAD || fileURLToPath(
  new URL('../archivos/Mendoza, Agustina.pdf', import.meta.url),
);

test('test', async ({ page }) => {
  test.setTimeout(120_000);
  const destino = new URL(process.env.BASE_URL || 'https://hiringroom.com/jobs/microsite/sanatoriofinochietto/6ad671307240ed9dad861bd3');
  destino.pathname = destino.pathname.replace(/\/(?:new\/?)?$/, '') + '/new';
  destino.hash = '';
  await page.goto(destino.href);
  const cargarCV = page.getByText('Haz clic aquí o arrastra y');
  if (await cargarCV.isVisible()) await cargarCV.click();
  const adjunto = page.locator('input[type="file"]').first();
  if (await adjunto.count()) await adjunto.setInputFiles(archivo);
  // Esperar el procesamiento del CV sin recargar el formulario.
  await expect(page).toHaveURL(/#step[23]$/, { timeout: 60_000 });
  await seleccionar(page, 'type_doc', 'Documento de identidad');
  await completar(page.locator('input[id="dni"]'), '40378049');
  await seleccionar(page, 'type_phone_1', 'Celular/Móvil');
  await seleccionar(page, 'gender', 'Femenino');
  await seleccionar(page, 'location.country', 'Argentina', true);
  await seleccionar(page, 'location.province', 'Buenos Aires', true);
  await seleccionar(page, 'location.city', 'Temperley', true);
  await seleccionar(page, 'bornObj.day', '20');
  await seleccionar(page, 'bornObj.month', 'Mayo');
  await seleccionar(page, 'bornObj.year', '1997', true);
  // La empresa puede desactivar el campo de domicilio para esta oferta.
  const domicilio = page.locator('input[id="permanent_address"]');
  await completar(domicilio, 'tomas guido 733');
  test.setTimeout(0);
  await revisarObligatorios(page);
  const continuar = page.getByRole('button', { name: /^Continuar/ });
  if (await continuar.isVisible()) {
    await expect(continuar).toBeEnabled();
    await continuar.click();
  }
  try {
    await expect(page).toHaveURL(/#step3$/, { timeout: 8_000 });
  } catch {
    test.setTimeout(0);
    await intervenir(page, 'No se pudo avanzar. Completá los campos pendientes y pulsá Continuar en la página.');
    await expect(page).toHaveURL(/#step3$/);
  }
  // Cada selector se identifica por el campo, nunca por IDs react-select-N.
  const estudios = [
    { institucion: 'UBA', nivel: 'Universitario', mes: 'Agosto' },
    { institucion: 'FACULTAR', nivel: 'Otro', mes: 'Agosto', fin: 'Noviembre' },
    { institucion: 'UBA', nivel: 'Otro', mes: 'Octubre', fin: 'Noviembre' },
  ];
  for (const [i, estudio] of estudios.entries()) {
    const campo = 'educations.' + i + '.';
    await seleccionar(page, campo + 'intitution', estudio.institucion, i === 2, i === 2);
    await seleccionar(page, campo + 'area_education', 'Medicina', true);
    await seleccionar(page, campo + 'study_level', estudio.nivel);
    await seleccionar(page, campo + 'from_month', estudio.mes);
    await seleccionar(page, campo + 'from_year', '2026', true);
    if (estudio.fin) await seleccionar(page, campo + 'to_month', estudio.fin);
  }
  const experiencias = [
    ['Semi-Senior', 'Financiera', 'Tecnología, Sistemas y Telecomunicaciones', 'Soporte Técnico'],
    ['Semi-Senior', 'Farmacéutica', 'Administración, Contabilidad y Finanzas', 'Administración'],
    ['Senior', 'Informática / Tecnología', 'Tecnología, Sistemas y Telecomunicaciones', 'Tecnologías de la Información'],
    ['Junior', 'Salud', 'Administración, Contabilidad y Finanzas', 'Administración'],
    ['Junior', 'Farmacéutica', 'Atención al Cliente, Call Center y Telemarketing', 'Atención al Cliente'],
  ];
  for (const [i, [nivel, industria, area, subarea]] of experiencias.entries()) {
    const campo = 'posts.' + i + '.';
    await seleccionar(page, campo + 'seniority', nivel);
    await seleccionar(page, campo + 'locality', 'Argentina', true);
    await seleccionar(page, campo + 'industry', industria, true);
    await seleccionar(page, campo + 'area', area, true);
    await seleccionar(page, campo + 'subarea', subarea, true);
  }
  await seleccionar(page, 'posts.0.to_month', 'Junio');
  await seleccionar(page, 'posts.1.from_month', 'Mayo');
  await seleccionar(page, 'posts.1.to_month', 'Octubre');
  await seleccionar(page, 'posts.2.from_month', 'Abril');
  await seleccionar(page, 'posts.2.to_month', 'Abril');
  await seleccionar(page, 'posts.3.from_month', 'Enero');
  await seleccionar(page, 'posts.3.to_month', 'Marzo');
  await seleccionar(page, 'posts.4.from_month', 'Marzo');
  await seleccionar(page, 'posts.4.to_month', 'Septiembre');
  await completar(page.locator('input[id="url_linkedin"]'), 'www.linkedin.com/in/agustina-mendoza-b162b4178');
  await marcar(
    page.locator('input[name="high_school_data"][value="si"]'),
    page.getByText('Sí', { exact: true }),
  );
  await marcar(
    page.locator('input[name="answers.0.answer"][value="Turno Tarde"]'),
    page.getByText('Turno Tarde', { exact: true }),
  );
  await marcar(
    page.locator('input[id="termsConditions.hiring"]'),
    page.locator('label[for="termsConditions.hiring"]'),
  );
  await completar(page.getByRole('textbox', { name: /^Mensaje adicional/ }), 'Soy estudiante de Medicina, con formación en Gestión y Asistencia en Quirófano, RCP, DEA y Primeros Auxilios. Cuento con experiencia en administración, recepción de pacientes, gestión de turnos y atención al público. Actualmente, también realizo un voluntariado en el Hospital de Clínicas.\n\nMe interesa especialmente desarrollarme en el ámbito de la salud y me encantaría tener la oportunidad de formar parte de su equipo, aportando mis conocimientos, experiencia, compromiso y calidez en la atención al paciente.\n\nAgradezco que puedan considerar mi perfil para las búsquedas actuales o futuras que se ajusten a mi formación y experiencia. Quedo a disposición para una entrevista.');
  const enviar = page.getByRole('button', { name: 'Enviar postulación', exact: true });
  // La intervención humana no debe agotar el tiempo del test.
  test.setTimeout(0);
  await revisarObligatorios(page);
  if (process.env.VALIDATE_ONLY === '1') {
    // Comprueba que el botón recibe clics sin enviar datos.
    await enviar.click({ trial: true });
    return;
  }
  await intervenir(page, 'Revisá toda la postulación. Pulsá Resume únicamente cuando quieras confirmar el envío automático.');
  await expect(enviar).toBeEnabled();
  await enviar.click();
  // Esperar validaciones que se muestran luego del intento de envío.
  await page.waitForTimeout(1500);
  await revisarObligatorios(page);
});
