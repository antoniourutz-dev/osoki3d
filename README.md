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
| `public/js/datos.js` | Servicios por edificio y planta, datos añadidos y sus fuentes |
| `public/js/app.js` | Textos, buscador, fichas y pasos del recorrido |
| `public/js/escena.js` | Geometría de los edificios, calles, cámara y viaje guiado |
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
- `u`: planta sin confirmar.
- `i`: aviso que no sale en el buscador.

## De dónde salen los datos

- **Txagorritxu y Santiago:** plano «Servicios por planta», borrador del 31-12-2026.
- **Consultas Externas:** no está en el plano. Solo se colocan en planta los servicios que cita una fuente; el resto lleva la marca `u`.
- **Calles, paradas y entradas:** © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL.
- **Horarios, teléfonos y accesos:** la lista de fuentes está en `SRC`, dentro de `datos.js`, y en la propia página.

## Pendiente de confirmar

- Planta de Traumatología, Dermatología, Urología, Digestivo y otras consultas en Consultas Externas.
- Ascensores y pasillos de Santiago.
- Puerta de entrada actual de Diálisis (Santiago) y de Oncología Radioterápica (Txagorritxu).
- Accesibilidad de los recorridos para silla de ruedas.

La página lleva `noindex` para que no aparezca en buscadores mientras sea un borrador. Para quitarlo, borra esa línea de `public/index.html`.
