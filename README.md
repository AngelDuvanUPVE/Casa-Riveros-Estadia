# Proyecto de Estadía — Casa Riveros / Culiacán Participa

Repositorio académico que reúne los principales entregables desarrollados durante la estadía profesional en **Casa Riveros, Culiacán, Sinaloa**, dentro de actividades de recopilación, almacenamiento, organización y visualización de información.

## Descripción general

El trabajo se desarrolló en tres componentes principales:

1. **Encuesta web de percepción de seguridad pública.** Desarrollo y mantenimiento de una página web para capturar información mediante un formulario digital.
2. **Almacenamiento y visualización de datos.** Integración de la encuesta con Firebase Firestore, preparación/consulta de información mediante BigQuery y visualización en Data Studio / Looker Studio.
3. **Consolidación histórica de información del IMSS.** Integración en Excel de archivos anuales correspondientes al periodo 2019–2025 para disponer de una base histórica unificada por año, mes y municipio.

## Tecnologías y herramientas

- HTML5
- CSS
- JavaScript
- Visual Studio Code
- Firebase SDK 10.8.0
- Cloud Firestore
- LocalStorage e IndexedDB
- Google BigQuery
- Google Data Studio / Looker Studio
- Microsoft Excel

## Arquitectura general

`Página web → Firebase Firestore → BigQuery → Looker Studio`

La encuesta web recopila las respuestas. JavaScript valida y estructura la información antes de enviarla a Firestore. Los datos pueden prepararse posteriormente en BigQuery para consulta y análisis, y Looker Studio permite representarlos mediante indicadores, tablas y gráficos.

![Flujo general](evidencias/arquitectura/flujo_web_firestore_bigquery_looker.png)

## Funcionalidades de la encuesta

La aplicación incluye, entre otras funciones:

- validación de campos obligatorios;
- barra de progreso;
- autocompletado de colonias/localidades;
- límites de selección en preguntas específicas;
- campos dinámicos para la opción “Otro”;
- envío de registros a Cloud Firestore;
- almacenamiento temporal en LocalStorage cuando no existe conexión;
- sincronización posterior de registros pendientes.

### Incidente documentado en Firestore

Durante el desarrollo se detectó que una instrucción de almacenamiento utilizaba un nombre de colección incorrecto. Esto ocasionó que algunos registros se guardaran en una colección adicional dentro de la misma base de Firestore. El nombre fue corregido en el código y los registros generados durante el incidente se trasladaron manualmente a la colección correcta para mantener la información concentrada.

> La configuración real del proyecto Firebase no se publica en este repositorio. El archivo `encuesta-web/firebase-config.js` contiene únicamente valores de ejemplo.

## Dashboard de resultados

El tablero desarrollado en Data Studio / Looker Studio permitió presentar resultados de la encuesta mediante indicadores y gráficos. Una de las evidencias documentadas muestra **248 encuestas aplicadas** y **120 colonias encuestadas**.

![Dashboard](evidencias/looker-studio/dashboard_encuestas.png)

## Consolidación IMSS 2019–2025

Se integraron siete archivos anuales en una sola base de Excel. Los archivos originales estaban organizados de forma horizontal, con municipios en filas y meses en columnas. La base consolidada permite consultar la serie histórica mediante una estructura uniforme.

La hoja `Base_larga` contiene campos como:

- Año
- Número_mes
- Mes
- Municipio
- Nivel_geográfico
- Trabajadores_asegurados
- Cobertura
- Indicador_fuente
- Archivo_origen

La base consolidada incluye **1,596 registros** en formato largo y **133 filas** en la hoja anual, cubriendo el periodo **2019–2025**.

El procedimiento aplicado durante la estadía fue principalmente manual mediante **copiar, pegar y sumar**, conservando la información original y concentrándola en una estructura única. Las sumas mensuales permitieron disponer y verificar los totales estatales correspondientes a los municipios.

### Antes

![Archivo anual original](evidencias/excel/archivo_imss_original.webp)

### Después

![Base consolidada](evidencias/excel/base_imss_consolidada.webp)

## Estructura del repositorio

```text
Casa-Riveros-Estadia/
├── encuesta-web/
│   ├── index.html
│   ├── app.js
│   ├── styles.css
│   ├── firebase-config.js
│   ├── cp_in.png
│   ├── nau2.png
│   └── NOTA_ARCHIVOS_ORIGINALES.md
├── datos/
│   ├── base_imss_consolidada_2019_2025.xlsx
│   └── fuentes-originales/
│       ├── imss_2019.xls
│       ├── ...
│       └── imss_2025.xls
├── documentacion/
│   └── Reporte_Estadia_Casa_Riveros_Final.pdf
├── evidencias/
│   ├── arquitectura/
│   ├── excel/
│   ├── firebase/
│   └── looker-studio/
├── .gitignore
└── README.md
```

## Ejecución de la encuesta web

1. Abrir la carpeta `encuesta-web` en Visual Studio Code.
2. Utilizar una extensión de servidor local, por ejemplo **Live Server**, o ejecutar la carpeta mediante cualquier servidor HTTP local.
3. Si se requiere conexión real con Firebase, reemplazar los valores de ejemplo de `firebase-config.js` únicamente con la configuración autorizada del proyecto correspondiente.
4. Abrir `index.html` desde el servidor local.

## Privacidad y seguridad

Este repositorio no debe contener respuestas personales identificables de los encuestados, contraseñas, claves privadas, cuentas de servicio ni archivos `.env`. Antes de hacerlo público, se recomienda revisar nuevamente los archivos y la configuración de seguridad de Firestore.

## Documentación

El reporte completo de estadía se encuentra en:

`documentacion/Reporte_Estadia_Casa_Riveros_Final.pdf`

## Autoría y uso

Proyecto realizado como parte de una estadía profesional de Ingeniería en Sistemas Computacionales. No se incluye una licencia de software abierta, ya que la titularidad y condiciones de uso deben respetar los acuerdos establecidos con la organización sede.
