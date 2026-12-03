# 🎓 EduFlex - Sistema de Gestión Académica, Auditoría y Telemetría

**EduFlex** es una plataforma académica desarrollada para la asignatura **Taller de Base de Datos (BDY1103)** bajo una arquitectura de **persistencia políglota**. Integra un núcleo transaccional en 3NF en **Oracle Cloud Autonomous Database** (para datos oficiales, notas y auditoría) junto a una extensión documental en **MongoDB** (para telemetría de aprendizaje en tiempo real), conectados mediante servicios REST (**Oracle ORDS** y **Node.js / Express**) y una interfaz web responsiva.

---

## 🚀 Características Principales

### 1. Núcleo Relacional Oficial (Oracle Database — Ev. 1 y 2)
* **Base de Datos Relacional (3NF):** Gestión de usuarios, estudiantes, profesores, cursos, inscripciones y evaluaciones.
* **Poblado Masivo:** Generación automatizada de 500 estudiantes, 12 profesores y registros de notas/inscripciones.
* **Auditoría en Tiempo Real:** Trigger `TRG_AUDITORIA_NOTAS` que registra automáticamente cualquier modificación de puntaje en la tabla `LOG_NOTAS`.
* **Servicios REST con ORDS:**
  * Vista `V_EVALUACIONES_ALUMNO` para consultas rápidas.
  * Handler PL/SQL dedicado (`eval/actualizar`) para actualizar calificaciones de forma segura evitando bloqueos CORS.
* **Vistas Analíticas (KPIs):**
  * `V_KPI_CURSOS`: Porcentaje de aprobación y promedios por asignatura.
  * `V_KPI_ALUMNOS_RIESGO`: Detección automática de alumnos en riesgo académico (`< 60` pts).
  * `V_KPI_PROFESORES`: Rendimiento y efectividad por docente.

### 2. Extensión NoSQL y Telemetría de Aprendizaje (MongoDB — Ev. 3)
* **Modelo Documental Híbrido (`eduflex_telemetria`):** Colección `eventos` con subdocumentos embebidos (`metadatos` variables por tipo de evento y `contexto_tecnico` con IP anonimizada) y referencia extendida al estudiante de Oracle (`id_estudiante` + `nombre_completo`) para evitar documentos ilimitados.
* **API REST CRUD en Node.js (`server.js`):** Endpoints completos (`GET`, `POST`, `PUT`, `DELETE`) sobre el puerto `3000` para registrar actividad, filtrar por rango de fechas, marcar eventos como revisados, corregir puntajes (sincronizando con Oracle) y ejecutar políticas de retención.
* **Panel de Actividad del Estudiante:** Vista docente integrada en el portal web que cruza en una sola pantalla las notas oficiales de Oracle con el historial de eventos de MongoDB para detectar rezago estudiantil de forma temprana[cite: 3, 4, 7, 13, 15, 16, 17].

---

## 🛠️ Tecnologías Utilizadas

* **Base de Datos Relacional:** Oracle Cloud Autonomous Database 23c (SQL / PL/SQL)[cite: 4].
* **Base de Datos No Relacional:** MongoDB 7.x+ & MongoDB Compass (`>_MONGOSH`)[cite: 4].
* **APIs REST:** Oracle REST Data Services (ORDS) y Node.js + Express (`server.js`)[cite: 15, 23].
* **Frontend:** HTML5, CSS3, JavaScript ES6 (Fetch API)[cite: 10].

---

## 📋 Instrucciones de Despliegue

### 1. Despliegue de Oracle Database (Núcleo Académico)
1. Conectarse a **Oracle Cloud SQL Worksheet**.
2. Ejecutar íntegramente el archivo `script_despliegue_eduflex.sql` con la tecla `F5`.

### 2. Despliegue de MongoDB y API Node.js (Telemetría)
1. Abrir **MongoDB Compass**, conectarse a `mongodb://localhost:27017` y ejecutar el script maestro de `mongosh` para inicializar la base `eduflex_telemetria`, su índice compuesto y los eventos de prueba en la colección `eventos`[cite: 14, 15].
2. En la terminal dentro de la carpeta del proyecto, instalar dependencias y levantar la API REST:
   ```bash
   npm install
   node server.js
