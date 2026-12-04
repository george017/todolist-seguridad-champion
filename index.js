const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || 'http://localhost:3000';

if (!API_KEY) {
  console.error('Falta la variable de entorno API_KEY');
  process.exit(1);
}

// Cabeceras de seguridad
app.disable('x-powered-by');
app.use(helmet());

// CORS restringido a un origen permitido
app.use(cors({
  origin: ALLOWED_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'x-api-key']
}));

// Límite de peticiones: 100 por minuto por IP
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiadas peticiones, intenta más tarde' }
}));

// Límite de tamaño del cuerpo
app.use(express.json({ limit: '10kb' }));

// Autenticación por API key
function autenticar(req, res, next) {
  const recibida = req.get('x-api-key') || '';
  const a = crypto.createHash('sha256').update(recibida).digest();
  const b = crypto.createHash('sha256').update(API_KEY).digest();
  if (!crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: 'No autorizado' });
  }
  next();
}
app.use('/todos', autenticar);

// Validaciones
function validarTitle(title) {
  if (typeof title !== 'string') return null;
  const limpio = title.trim();
  if (limpio.length < 1 || limpio.length > 100) return null;
  if (/[<>]/.test(limpio)) return null;
  return limpio;
}

function parseId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

let todos = [
  { id: 1, title: 'Implementar SonarCloud', completed: false }
];
let nextId = 2;

// 1. Listar tareas
app.get('/todos', (req, res) => {
  res.status(200).json(todos);
});

// 2. Crear tarea
app.post('/todos', (req, res) => {
  const title = validarTitle(req.body.title);
  if (!title) {
    return res.status(400).json({ error: 'title debe ser texto de 1 a 100 caracteres, sin < ni >' });
  }
  const newTodo = { id: nextId++, title, completed: false };
  todos.push(newTodo);
  return res.status(201).json(newTodo);
});

// 3. Actualizar tarea
app.put('/todos/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID inválido' });
  }
  const todo = todos.find(t => t.id === id);
  if (!todo) {
    return res.status(404).json({ error: 'Tarea no encontrada' });
  }

  const { title, completed } = req.body;
  if (title !== undefined) {
    const limpio = validarTitle(title);
    if (!limpio) {
      return res.status(400).json({ error: 'title inválido' });
    }
    todo.title = limpio;
  }
  if (completed !== undefined) {
    if (typeof completed !== 'boolean') {
      return res.status(400).json({ error: 'completed debe ser true o false' });
    }
    todo.completed = completed;
  }
  return res.status(200).json(todo);
});

// 4. Eliminar tarea
app.delete('/todos/:id', (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ error: 'ID inválido' });
  }
  todos = todos.filter(t => t.id !== id);
  return res.status(204).send();
});

// Manejo de errores (JSON inválido, cuerpo demasiado grande)
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Cuerpo demasiado grande' });
  }
  return res.status(400).json({ error: 'Solicitud inválida' });
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});