import express, { Request, Response } from "express";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

const app = express();
const PORT = Number(process.env.PORT) || 9000;
const DATA_PATH = path.join(__dirname, "..", "data", "datos.json");

app.use(express.json());

interface Pedido {
  id: number;
  cliente: string;
  descripcion: string;
  estado: string;
}

interface Cita {
  id: number;
  cliente: string;
  direccion: string;
  fecha: string;
  estado?: string;
}

interface Datos {
  pedidos: Pedido[];
  citas: Cita[];
}

const USUARIOS = [
  { usuario: "marlon", clave: "123", nombre: "Marlon Ramos", rol: "Administrador" },
  { usuario: "ventas", clave: "123", nombre: "Sofía Mendoza", rol: "Ejecutiva de Ventas" },
  { usuario: "planta", clave: "123", nombre: "Carlos Rivera", rol: "Jefe de Planta" },
  { usuario: "tecnico", clave: "123", nombre: "Diego Morales", rol: "Técnico de Medición" }
];

function leerDatos(): Datos {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw);
}

function guardarDatos(datos: Datos): void {
  fs.writeFileSync(DATA_PATH, JSON.stringify(datos, null, 2), "utf-8");
}

app.get("/", (_req: Request, res: Response) => {
  res.json({
    servicio: "Sistema Integra — Industrias Futura",
    nodo: os.hostname(),
    rutas: ["/health", "/api/login", "/api/pedidos", "/api/citas"]
  });
});

app.get("/health", (req: Request, res: Response) => {
  if (req.query.simular === "falla") {
    return res.status(503).json({
      estado: "falla_simulada",
      nodo: os.hostname(),
      timestamp: new Date().toISOString()
    });
  }
  res.status(200).json({
    estado: "saludable",
    nodo: os.hostname(),
    timestamp: new Date().toISOString()
  });
});

// --- LOGIN OPERATIVO ---
app.post("/api/login", (req: Request, res: Response) => {
  const { usuario, clave } = req.body;
  const encontrado = USUARIOS.find(
    (u) => u.usuario === String(usuario || "").trim().toLowerCase() && u.clave === String(clave || "")
  );
  if (!encontrado) {
    return res.status(401).json({ error: "Usuario o contraseña incorrectos." });
  }
  res.json({
    usuario: encontrado.usuario,
    nombre: encontrado.nombre,
    rol: encontrado.rol,
    nodo: os.hostname()
  });
});

// --- CRUD PEDIDOS ---
app.get("/api/pedidos", (_req: Request, res: Response) => {
  res.json(leerDatos().pedidos);
});

app.post("/api/pedidos", (req: Request, res: Response) => {
  const { cliente, descripcion, estado } = req.body;
  if (!cliente || !descripcion) {
    return res.status(400).json({ error: "Cliente y descripción son obligatorios." });
  }
  const datos = leerDatos();
  const nuevoId = datos.pedidos.length > 0 ? Math.max(...datos.pedidos.map((p) => p.id)) + 1 : 101;
  const nuevo: Pedido = {
    id: nuevoId,
    cliente: String(cliente).trim(),
    descripcion: String(descripcion).trim(),
    estado: estado ? String(estado).trim() : "En corte"
  };
  datos.pedidos.push(nuevo);
  guardarDatos(datos);
  res.status(201).json(nuevo);
});

app.put("/api/pedidos/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { cliente, descripcion, estado } = req.body;
  const datos = leerDatos();
  const pedido = datos.pedidos.find((p) => p.id === id);
  if (!pedido) return res.status(404).json({ error: "Pedido no encontrado." });

  if (cliente) pedido.cliente = String(cliente).trim();
  if (descripcion) pedido.descripcion = String(descripcion).trim();
  if (estado) pedido.estado = String(estado).trim();
  guardarDatos(datos);
  res.json(pedido);
});

app.patch("/api/pedidos/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { estado } = req.body;
  if (!estado) return res.status(400).json({ error: "El campo estado es obligatorio." });
  const datos = leerDatos();
  const pedido = datos.pedidos.find((p) => p.id === id);
  if (!pedido) return res.status(404).json({ error: "Pedido no encontrado." });

  pedido.estado = String(estado).trim();
  guardarDatos(datos);
  res.json(pedido);
});

app.delete("/api/pedidos/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const datos = leerDatos();
  const idx = datos.pedidos.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: "Pedido no encontrado." });

  datos.pedidos.splice(idx, 1);
  guardarDatos(datos);
  res.json({ eliminado: id });
});

// --- CRUD CITAS ---
app.get("/api/citas", (_req: Request, res: Response) => {
  const citas = leerDatos().citas.map((c) => ({ ...c, estado: c.estado || "Programada" }));
  res.json(citas);
});

app.post("/api/citas", (req: Request, res: Response) => {
  const { cliente, direccion, fecha, estado } = req.body;
  if (!cliente || !direccion || !fecha) {
    return res.status(400).json({ error: "Cliente, dirección y fecha son obligatorios." });
  }
  const datos = leerDatos();
  const nuevoId = datos.citas.length > 0 ? Math.max(...datos.citas.map((c) => c.id)) + 1 : 1;
  const nueva: Cita = {
    id: nuevoId,
    cliente: String(cliente).trim(),
    direccion: String(direccion).trim(),
    fecha: String(fecha).trim(),
    estado: estado ? String(estado).trim() : "Programada"
  };
  datos.citas.push(nueva);
  guardarDatos(datos);
  res.status(201).json(nueva);
});

app.put("/api/citas/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { cliente, direccion, fecha, estado } = req.body;
  const datos = leerDatos();
  const cita = datos.citas.find((c) => c.id === id);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada." });

  if (cliente) cita.cliente = String(cliente).trim();
  if (direccion) cita.direccion = String(direccion).trim();
  if (fecha) cita.fecha = String(fecha).trim();
  if (estado) cita.estado = String(estado).trim();
  guardarDatos(datos);
  res.json(cita);
});

app.patch("/api/citas/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { estado } = req.body;
  const datos = leerDatos();
  const cita = datos.citas.find((c) => c.id === id);
  if (!cita) return res.status(404).json({ error: "Cita no encontrada." });

  if (estado) cita.estado = String(estado).trim();
  guardarDatos(datos);
  res.json(cita);
});

app.delete("/api/citas/:id", (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const datos = leerDatos();
  const idx = datos.citas.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: "Cita no encontrada." });

  datos.citas.splice(idx, 1);
  guardarDatos(datos);
  res.json({ eliminado: id });
});

app.listen(PORT, () => {
  console.log(`Sistema Integra activo en puerto ${PORT} (nodo: ${os.hostname()})`);
});