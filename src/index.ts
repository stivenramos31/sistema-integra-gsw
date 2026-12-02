import express, { Request, Response } from "express";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const app = express();
const PORT = process.env.PORT || 9000;
const DATA_FILE = path.join(__dirname, "..", "data", "datos.json");

app.use(express.json());

function leerDatos() {
  const contenido = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(contenido);
}

function guardarDatos(datos: any) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(datos, null, 2), "utf-8");
}

// Ruta principal informativa
app.get("/", (_req: Request, res: Response) => {
  res.json({
    sistema: "Sistema Integra - Industrias Futura",
    nodo: os.hostname(),
    rutas: [
      "GET /health",
      "GET /api/citas",
      "POST /api/citas",
      "GET /api/pedidos",
      "PATCH /api/pedidos/:id"
    ]
  });
});

// Ruta obligatoria de salud (Clase 28)
app.get("/health", (req: Request, res: Response) => {
  if (req.query.simular === "falla") {
    res.status(503).json({
      estado: "no saludable",
      nodo: os.hostname(),
      timestamp: new Date().toISOString(),
      mensaje: "Falla simulada"
    });
    return;
  }
  res.status(200).json({
    estado: "saludable",
    nodo: os.hostname(),
    timestamp: new Date().toISOString()
  });
});

// Módulo 1: Agendamiento de medidas
app.get("/api/citas", (_req: Request, res: Response) => {
  const datos = leerDatos();
  res.json(datos.citas);
});

app.post("/api/citas", (req: Request, res: Response) => {
  const { cliente, direccion, fecha } = req.body;
  if (!cliente || !direccion || !fecha) {
    res.status(400).json({ error: "Faltan datos: cliente, direccion y fecha son obligatorios" });
    return;
  }
  const datos = leerDatos();
  const nuevaCita = {
    id: datos.citas.length + 1,
    cliente,
    direccion,
    fecha,
    estado: "Agendada"
  };
  datos.citas.push(nuevaCita);
  guardarDatos(datos);
  res.status(201).json(nuevaCita);
});

// Módulo 2: Tablero de tracking de producción
app.get("/api/pedidos", (_req: Request, res: Response) => {
  const datos = leerDatos();
  res.json(datos.pedidos);
});

app.patch("/api/pedidos/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { estado } = req.body;
  const datos = leerDatos();
  const pedido = datos.pedidos.find((p: any) => p.id === id);

  if (!pedido) {
    res.status(404).json({ error: "Pedido no encontrado" });
    return;
  }
  if (!estado) {
    res.status(400).json({ error: "Debes enviar el nuevo estado" });
    return;
  }

  pedido.estado = estado;
  guardarDatos(datos);
  res.json(pedido);
});

app.listen(PORT, () => {
  console.log(`Sistema Integra corriendo en http://localhost:${PORT} (nodo: ${os.hostname()})`);
});