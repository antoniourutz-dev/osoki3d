# osoki3d

Plano en 3D de los edificios del Hospital Universitario Araba en Vitoria-Gasteiz: Txagorritxu, Santiago y Consultas Externas. Tiene buscador de servicios, vuelo de cámara y viaje guiado, en castellano y euskera.

**Es un prototipo no oficial.** No depende de Osakidetza. Los recorridos son orientativos: hay que seguir la señalización y la cita.

## Verlo en local

No hay compilación ni dependencias que instalar:

```sh
cd public
python3 -m http.server 8000
```

Después, abre http://localhost:8000.

## Archivos

| Archivo | Qué contiene |
| --- | --- |
| `public/js/datos.js` | Servicios por edificio y planta, paradas, datos añadidos y sus fuentes |
| `public/js/app.js` | Textos, buscador, fichas y pasos del recorrido |
| `public/js/escena.js` | Geometría de los edificios, calles, paradas, vehículos, cámara y viaje guiado |
| `public/css/estilos.css` | Estilos |
| `public/vendor/` | three.js 0.160.1 |

## Cambiar un servicio

En `datos.js`, cada zona tiene una lista de servicios:

```js
B6: [['Neurología y Unidad de Ictus', 'Neurologia eta Iktus Unitatea', '', 'cerebro cabeza']]
//    castellano                       euskera                         marca  sinónimos de búsqueda
```

Claves de zona:

- `A`–`E`: áreas de Txagorritxu.
- `a`–`d`: pabellones de Santiago. `-1` es S1 (o PB en el pabellón C) y `-2` es S2.
- `K`: plantas de Consultas Externas.

Marcas:

- `p`: previsto.
- `c`: puede haber cambiado de sitio.
- `v`: está en el vestíbulo.
- `n`: sin sitio exacto.
- `d`: planta según el panel de Consultas Externas de 2013.
- `o`: solo en el reparto previsto en 2011.
- `i`: aviso que no sale en el buscador.

En Consultas Externas hay un quinto valor opcional, `0` o `1`: la columna del panel de 2013, es decir, el ala. No consta qué columna es cada ala.

## Cambiar una parada

`PARADAS`, en `datos.js`, guarda el nombre, las líneas, la frecuencia y la fuente de cada parada. Su posición en el mapa y el camino a pie están en `stops` y `walk`, dentro de `escena.js`.

## De dónde salen los datos

- **Txagorritxu y Santiago:** plano «Servicios por planta», borrador del 31-12-2026.
- **Consultas Externas:** panel del dossier de la inauguración (4-11-2013). Si hay un documento posterior, manda ese: Hematología va en la planta 4. La forma del edificio y el interior salen de la presentación del 23-9-2011.
- **Interior de Txagorritxu:** esquema a partir de los planos de noviembre de 2009 del plan especial.
- **Calles, paradas y entradas:** © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL.
- **Horarios, teléfonos y accesos:** la lista de fuentes está en `SRC`, dentro de `datos.js`, y en la propia página.

## Pendiente de confirmar

- Plantas de Consultas Externas marcadas con `d` u `o`, y qué ala corresponde a cada columna.
- Sitio exacto de la parada de la línea 11 junto a Consultas Externas.
- Interior actual de Txagorritxu, posterior a las reformas.
- Ascensores y pasillos de Santiago.
- Puerta de entrada actual de Diálisis (Santiago) y de Oncología Radioterápica (Txagorritxu).
- Accesibilidad de los recorridos para silla de ruedas.

La página lleva `noindex` para que no aparezca en buscadores mientras sea un borrador. Para quitarlo, borra esa línea de `public/index.html`.
