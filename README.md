<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de DataVision" />
  <h1>DataVision</h1>
  <p><b>Análisis exploratorio de datos en el navegador: sube un CSV o Excel y obtén estadísticas, correlaciones y gráficas interactivas.</b></p>
  <img src="https://img.shields.io/badge/estado-prototipo-orange?style=for-the-badge" alt="Estado: prototipo" />
  <img src="https://img.shields.io/badge/python-3.9%2B-blue?style=for-the-badge&logo=python&logoColor=white" alt="Python 3.9+" />
  <img src="https://img.shields.io/badge/streamlit-%E2%89%A51.28-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white" alt="Streamlit 1.28+" />
  <img src="https://img.shields.io/badge/tests-ninguno-lightgrey?style=for-the-badge" alt="Sin tests" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="Licencia MIT" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

DataVision es una aplicación web local hecha con **Streamlit, pandas y Plotly** para explorar un
dataset tabular sin escribir código: carga de archivo, estadísticas descriptivas, matriz de
correlación, gráficas y limpieza básica. **No** es un servicio en la nube, no guarda datos en
ningún servidor y, hoy, es un prototipo sin tests ni CI.

## 🎬 Vista rápida

Capturas reales de la app en el navegador con el dataset de ejemplo `datos/ejemplos/empleados.csv`.

<table>
  <tr>
    <td align="center" valign="top" width="100%"><a href="docs/screenshots/inicio.png"><img src="docs/screenshots/inicio.png" width="100%" alt="Pantalla de inicio con la barra lateral de carga y el botón Iniciar con datos de ejemplo" /></a><br /><sub>Pantalla de inicio</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/vista-general.png"><img src="docs/screenshots/vista-general.png" width="100%" alt="Vista General con 30 filas, 9 columnas y vista previa de la tabla" /></a><br /><sub>Vista General: métricas y vista previa</sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/estadisticas.png"><img src="docs/screenshots/estadisticas.png" width="100%" alt="Tabla de estadísticas descriptivas y detalle de la columna edad" /></a><br /><sub>Estadísticas descriptivas y detalle por columna</sub></td>
  </tr>
  <tr>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/correlaciones.png"><img src="docs/screenshots/correlaciones.png" width="100%" alt="Mapa de calor de correlaciones entre edad, salario, experiencia y desempeño" /></a><br /><sub>Matriz de correlación</sub></td>
    <td align="center" valign="top" width="50%"><a href="docs/screenshots/graficas.png"><img src="docs/screenshots/graficas.png" width="100%" alt="Histograma de la columna edad con selectores de columna, subtipo y tipo de gráfica" /></a><br /><sub>Gráficas interactivas: distribución de la edad</sub></td>
  </tr>
</table>

> Se tomaron con el navegador en modo oscuro. En modo claro, varios botones y avisos de la app quedan con texto blanco sobre fondo claro y no se leen.

Este es el flujo de uso (imágenes en [Capturas](#-vista-rápida)), tal como lo implementa `interfaz/interfaz_streamlit.py`:

```text
streamlit run interfaz/interfaz_streamlit.py  ->  http://localhost:8501
 |
 |- Barra lateral: subir .csv / .xlsx / .xls, o "Datos Demo", o descargar una plantilla CSV
 |- Pantalla de inicio: botón "Iniciar con datos de ejemplo" (datos/ejemplos/empleados.csv)
 `- Con datos cargados, 5 pestañas:
      Vista General | Estadísticas | Correlaciones | Gráficas | Limpieza
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Carga de datos | Subida de `.csv`, `.xlsx` y `.xls`; para CSV prueba las codificaciones `utf-8`, `latin-1`, `iso-8859-1` y `cp1252`. |
| Datos de ejemplo | `datos/ejemplos/empleados.csv` y `ventas.csv`, más un dataset demo y una plantilla CSV descargable. |
| Vista general | Métricas de filas/columnas y vista previa de 5, 10, 20 o 50 filas. |
| Estadísticas | `describe()` de las columnas numéricas y, por columna, promedio, mediana, desviación estándar, mínimo, máximo y rango. |
| Correlaciones | Matriz de correlación (Pearson vía `DataFrame.corr()`) entre columnas numéricas. |
| Gráficas | Distribución, barras por columna categórica, correlación y dispersión (Plotly). Descarga en HTML; en PNG solo si instalas `kaleido`. |
| Limpieza | Eliminar duplicados y tratar nulos por columna: eliminar filas, rellenar con media, con mediana o con un valor propio. |
| Ajustes | Selector de tema de color y precisión decimal en la barra lateral. |

## 🏗️ Arquitectura

La interfaz actual es un solo archivo con la clase `AnalizadorDatos`. El paquete `src/` contiene
módulos más completos (análisis, exportación, validación) que **la interfaz todavía no importa**.

```mermaid
flowchart LR
    U["Usuario en el navegador"] --> UI["interfaz/interfaz_streamlit.py"]
    UI --> AD["AnalizadorDatos: carga, gráficos, limpieza básica"]
    AD --> PD["pandas / numpy"]
    AD --> PL["Plotly"]
    M["main.py"] -->|"lanza streamlit en :8501"| UI
    subgraph SRC["src/ (sin conectar a la interfaz)"]
        A1["analisis"]
        A2["visualizacion"]
        A3["exportacion: Excel y PDF"]
        A4["utilidades: cargador y validaciones"]
    end
```

<details>
<summary>Estructura de carpetas</summary>

```text
main.py                      Punto de entrada (lanza Streamlit; --help, --version, --info, --check)
interfaz/interfaz_streamlit.py   Interfaz completa (~1400 líneas)
src/analisis/                correlaciones, estadisticas, limpieza_datos
src/visualizacion/           graficos, tablas
src/exportacion/             exportar_excel, exportar_pdf
src/utilidades/              cargador_datos (csv/excel/json/parquet/tsv), validaciones
datos/ejemplos/              empleados.csv, ventas.csv
Dockerfile, docker-compose.yml, install.bat/.sh, run.bat, check_system.py
docs/tutorial-ejecucion.md, QUICKSTART.md, CHANGELOG.md
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Python | 3.9 o superior (lo valida `main.py`) |
| Dependencias | `requirements.txt` (streamlit, pandas, numpy, matplotlib, seaborn, plotly, openpyxl, etc.) |

1. Clona el repositorio y entra en la carpeta:
   ```bash
   git clone https://github.com/Luiss2080/DataVision.git
   cd DataVision
   ```
2. Crea un entorno virtual e instala dependencias:
   ```bash
   python -m venv .venv
   source .venv/bin/activate      # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Arranca la app (abre `http://localhost:8501`):
   ```bash
   streamlit run interfaz/interfaz_streamlit.py
   ```

> Verificado en Linux con Python 3.12, Streamlit 1.69.0, pandas 2.3.3, NumPy 1.26.4 y pyarrow 20.0.0.
>
> - `python main.py` también arranca la aplicación.
> - Si las tablas muestran `pyarrow requires NumPy 2.0 or newer`, ejecuta `pip install "pyarrow<21"`:
>   es el límite que ya fijan `requirements.txt` y `requirements_simple.txt`.

<details>
<summary>Docker</summary>

El repo trae `Dockerfile` (Python 3.11-slim) y `docker-compose.yml` que exponen el puerto 8501:

```bash
docker compose up --build
```

El `HEALTHCHECK` usa `curl`, que la imagen `python:3.11-slim` no incluye por defecto; puede
marcar el contenedor como no saludable aunque la app funcione. No se probó.

</details>

## 🧪 Pruebas

No hay pruebas. La carpeta `tests/` solo contiene `__init__.py` y no hay flujo de CI.
`requirements.txt` lista pytest, pytest-cov, black y flake8, pero no hay nada que ejecutar.

## 🔒 Seguridad

No hay autenticación ni almacenamiento remoto: los archivos se procesan en la sesión local de
Streamlit. Si expones el puerto 8501 (p. ej. con Docker), cualquiera con acceso a la URL podrá usar
la app y subir archivos.

## 🚧 Lo que todavía no existe

- **`src/` no está conectado a la interfaz**: las exportaciones a Excel/PDF, la detección de
  outliers, las validaciones de calidad y la carga de JSON/Parquet existen como código en `src/`,
  pero la UI no las usa. La UI solo acepta CSV y Excel.
- **El selector "formato de exportación"** de la barra lateral guarda la preferencia pero no exporta
  datos; lo único descargable hoy son las gráficas (HTML/PNG) y la plantilla CSV.
- **Cifras de marketing sin medir**: la pantalla de inicio muestra "< 2 seg" y "1M+ filas" como
  texto fijo; nunca se midieron. Quedan fuera de este README.
- La descarga PNG requiere `kaleido`, que no figura en `requirements.txt`.
- Sin tests, sin CI, y `requirements.txt` mezcla dependencias de ejecución con herramientas de
  desarrollo. La versión aparece como 2.0.1 en `main.py`/`CHANGELOG.md` y como 1.0.0 en el texto de
  `--info`.

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Para errores o ideas, abre un [issue](../../issues/new). Para cambios de código, haz un fork, crea una rama y envía un pull request explicando qué cambia y cómo lo probaste.

## 📄 Licencia

MIT, ver [`LICENSE`](LICENSE).

<div align="center"><sub>Hecho por Luiss2080 · Streamlit + pandas + Plotly</sub></div>
