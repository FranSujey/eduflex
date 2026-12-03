// EduFlex - API MongoDB (CRUD completo). Requiere: npm i express mongodb cors
const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const client = new MongoClient("mongodb://localhost:27017");

async function main() {
  await client.connect();
  const eventos = client.db("eduflex_telemetria").collection("eventos");
  console.log("✅ Conectado a MongoDB (eduflex_telemetria)");

  // READ: todos o por estudiante
  app.get('/api/eventos', async (req, res) => {
    try {
      const id = Number(req.query.id_estudiante);
      const filtro = id ? { "estudiante.id_estudiante": id } : {};
      const { desde, hasta } = req.query;           // filtro por fecha (YYYY-MM-DD)
      if (desde || hasta) {
        filtro.fecha_hora = {};
        if (desde) filtro.fecha_hora.$gte = new Date(desde);
        if (hasta) filtro.fecha_hora.$lte = new Date(hasta + "T23:59:59Z");
      }
      res.set('Cache-Control', 'no-store');
      res.json(await eventos.find(filtro).sort({ fecha_hora: -1 }).limit(200).toArray());
    } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
  });

  // CREATE
  app.post('/api/eventos', async (req, res) => {
    try {
      if (!req.body.tipo_evento || !Number(req.body.estudiante?.id_estudiante))
        return res.status(400).json({ ok: false, error: "tipo_evento y estudiante.id_estudiante (ID de Oracle) son obligatorios" });
      const b = req.body;   // minimización: solo campos necesarios (IP ya anonimizada, dispositivo genérico)
      const r = await eventos.insertOne({
        tipo_evento: b.tipo_evento,
        puntaje_evaluacion: b.puntaje_evaluacion,
        estudiante: { id_estudiante: Number(b.estudiante.id_estudiante), nombre_completo: b.estudiante.nombre_completo },
        contexto_tecnico: { ip_anonimizada: b.contexto_tecnico?.ip_anonimizada, tipo_dispositivo: b.contexto_tecnico?.tipo_dispositivo },
        metadatos: b.metadatos || {},
        etiquetas: b.etiquetas || [],
        fecha_hora: isNaN(new Date(b.fecha_hora)) ? new Date() : new Date(b.fecha_hora), // fecha opcional (carga histórica)
        revisado: false });
      res.status(201).json({ ok: true, insertedId: r.insertedId });
    } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
  });

  // UPDATE: marcar como revisados (updateMany)
  app.put('/api/eventos/revisar/:id_estudiante', async (req, res) => {
    try {
      const r = await eventos.updateMany(
        { "estudiante.id_estudiante": Number(req.params.id_estudiante), revisado: false },
        { $set: { revisado: true, fecha_revision: new Date() } });
      res.json({ ok: true, modificados: r.modifiedCount });
    } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
  });

  // DELETE: política de retención (deleteMany) - borra eventos anteriores a una fecha
  app.delete('/api/eventos/retencion', async (req, res) => {
    try {
      const corte = new Date(req.query.antes_de || "");
      if (isNaN(corte)) return res.status(400).json({ ok: false, error: "antes_de inválido (YYYY-MM-DD)" });
      const r = await eventos.deleteMany({ fecha_hora: { $lt: corte } });
      res.json({ ok: true, eliminados: r.deletedCount });
    } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
  });

  // UPDATE: corregir la evaluación de un evento puntual (updateOne)
  app.put('/api/eventos/:id', async (req, res) => {
    try {
      const evaluacion = Number(req.body.puntaje_evaluacion);
      if (!ObjectId.isValid(req.params.id) || isNaN(evaluacion) || evaluacion < 0 || evaluacion > 100)
        return res.status(400).json({ ok: false, error: "ID o puntaje (0-100) inválido" });
      const r = await eventos.updateOne(
        { _id: new ObjectId(req.params.id) },
        {
          $set: {
            puntaje_evaluacion: evaluacion,
            "metadatos.puntaje_oracle": evaluacion,
            fecha_correccion: new Date()
          },
          $push: { etiquetas: "corregido" }
        }
      );
      if (r.matchedCount === 0) return res.status(404).json({ ok: false, error: "Evento no encontrado" });
      res.json({ ok: true, modificados: r.modifiedCount });
    } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
  });

  // DELETE: eliminar un evento puntual (deleteOne). Va después de /retencion.
  app.delete('/api/eventos/:id', async (req, res) => {
    try {
      if (!ObjectId.isValid(req.params.id)) return res.status(400).json({ ok: false, error: "ID inválido" });
      const r = await eventos.deleteOne({ _id: new ObjectId(req.params.id) });
      res.json({ ok: true, eliminados: r.deletedCount });
    } catch (e) { res.status(500).json({ ok: false, error: e.message }); }
  });

  app.listen(3000, () => console.log("🚀 API MongoDB en http://localhost:3000"));
}
main().catch(console.error);