# 🎓 EduFlex - Sistema de Gestión Académica y Auditoría

**EduFlex** es una plataforma desarrollada para la asignatura **BDY1103**. Integra una arquitectura en 3NF en **Oracle Cloud Autonomous Database**, capa de servicios REST mediante **Oracle ORDS**, triggers de auditoría en tiempo real e interfaz web responsiva.

---

## 🚀 Características Principales

* **Base de Datos Relacional (3NF):** Gestión de usuarios, estudiantes, profesores, cursos, inscripciones y evaluaciones.
* **Poblado Masivo:** Generación automatizada de 500 estudiantes, 12 profesores y registros de notas/inscripciones.
* **Auditoría en Tiempo Real:** Trigger `TRG_AUDITORIA_NOTAS` que registra de forma automática cualquier modificación de puntaje en la tabla `LOG_NOTAS`.
* **Servicios REST con ORDS:**
  * Vista `V_EVALUACIONES_ALUMNO` para consultas rápidas.
  * Handler PL/SQL dedicado (`eval/actualizar`) para actualizar notas de forma segura evitando bloqueos CORS.
* **Vistas Analíticas (KPIs):**
  * `V_KPI_CURSOS`: Porcentaje de aprobación y promedios por asignatura.
  * `V_KPI_ALUMNOS_RIESGO`: Detección automática de alumnos en riesgo académico ($< 60$ pts).
  * `V_KPI_PROFESORES`: Rendimiento y efectividad por docente.
* **Portal Web Dual (HTML5/JS):** Pestañas independientes para gestión docente y consulta de estudiantes por ID o Nombre.

---

## 🛠️ Tecnologías Utilizadas

* **Base de Datos:** Oracle Cloud Autonomous Database 23c.
* **API REST:** Oracle REST Data Services (ORDS).
* **Backend:** PL/SQL / SQL.
* **Frontend:** HTML5, CSS3 (Modern Dark Theme), JavaScript ES6 (Fetch API).

---

## 📋 Instrucciones de Despliegue

1. Conectarse a **Oracle Cloud SQL Worksheet**.
2. Ejecutar íntegramente el archivo `script_despliegue_eduflex.sql` con la tecla **F5**.
3. Abrir `index.html` en cualquier navegador web moderno o servidor local (como Live Server en IntelliJ / VS Code).
