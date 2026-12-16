# Automatizaciones con Playwright

Requiere Node.js 20 o superior y npm.

## Pantalla local

Antes de enviar una postulación de Hiringroom, el test siempre se pausa para
revisión manual. Revisá y corregí los datos en el navegador. **Resume confirma
el envío automático**; para cancelar, detené el test o cerrá el navegador.

Si una automatización falla, el navegador queda abierto con Playwright Inspector.
Podés completar los campos y enviar manualmente; pulsá **Resume** en Inspector
cuando hayas terminado. El fallo original se conserva en el resultado del test.
Hiringroom también cede el control si detecta campos inválidos u obligatorios
pendientes, o si Continuar no logra avanzar. Durante la intervención no hay
límite de tiempo. Usá el navegador visible (configurado por defecto).
Las nuevas grabaciones del botón y de `npm run codegen` incluyen este control.

Ejecutá `npm start` y abrí http://localhost:3000. Elegí URL, test y archivo;
el test y archivo de ejemplo aparecen seleccionados. Podés cargar otro archivo
desde tu equipo y ejecutar el test con el navegador visible.

El ejemplo selecciona el archivo en el primer `input[type="file"]` de la URL
indicada; sin URL usa un formulario local. No envía el formulario automáticamente.
Para tus tests usá `process.env.FILE_TO_UPLOAD` como ruta del archivo y
`process.env.BASE_URL` como URL (o `page.goto('/')` usando la configuración).
Las URLs escritas literalmente por codegen deben reemplazarse por esa variable
si querés cambiarlas desde la pantalla.
El botón de codegen guarda cada grabación en un test nuevo.

Al cerrar codegen, tanto desde el botón como desde `npm run codegen`, las cargas
grabadas con `setInputFiles` o `setFiles` se adaptan automáticamente: usan el
archivo elegido en el front (`FILE_TO_UPLOAD`). Sin esa selección, buscan el
nombre grabado dentro de `archivos/` y después prueban la ruta original.
Si la grabación contiene varias cargas, el archivo elegido se usa en todas ellas.
Usá esos comandos del proyecto: `npx playwright codegen` directo omite esta adaptación.

## Preparar

```sh
npm install
npx playwright install chromium
```

## Grabar desde codegen

```sh
npm run codegen -- https://tu-pagina.com
```

Interactuá con el navegador y cerralo al terminar. El código queda en
[tests/grabacion.spec.js](tests/grabacion.spec.js). Cada nueva grabación reemplaza
ese archivo: renombralo antes de grabar otra automatización que quieras conservar.

```sh
npm run test:headed
# Ejecutar solamente la grabación:
npm run test:headed -- tests/grabacion.spec.js
```

También podés usar `npm run test:ui` para ejecutar y depurar desde la interfaz.

Para validar el flujo de Hiringroom sin enviar la postulación:

```sh
VALIDATE_ONLY=1 npm run test:headed -- tests/hiringroom.spec.js
```

Este modo comprueba el cambio de paso al pulsar Continuar, las selecciones,
los radios, la aceptación de privacidad y que el botón de envío reciba clics.
No pulsa Enviar postulación. Sin `VALIDATE_ONLY=1`, el test sí envía.

## Cargar archivos locales

Playwright puede seleccionar archivos de cualquier carpeta accesible para tu usuario,
sin copiarlos al proyecto. En el test generado, usá la ruta absoluta:

```js
await page.getByLabel('Adjuntar CV').setInputFiles('/Users/tu-usuario/Documents/CV.pdf');
```

Para un selector de archivos abierto por un botón:

```js
const seleccion = page.waitForEvent('filechooser');
await page.getByRole('button', { name: 'Adjuntar' }).click();
await (await seleccion).setFiles('/Users/tu-usuario/Documents/CV.pdf');
```

Adaptá los nombres de los controles a la página. Si codegen no registra la selección,
agregá una de esas instrucciones al código generado. Luego ejecutá el paso de enviar
o guardar de la página para completar la carga al servidor.

El [ejemplo de carga](tests/carga-archivo.spec.js) prueba la selección de un archivo
en un formulario local. Para probar con tu propio archivo:

```sh
FILE_TO_UPLOAD='/Users/tu-usuario/Documents/CV.pdf' npm test -- tests/carga-archivo.spec.js
```

Podés guardar archivos de trabajo en `archivos/`; se excluyen de Git salvo el ejemplo.
No guardes contraseñas ni sesiones en los tests grabados.
