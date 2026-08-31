const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Ocultar cabecera por seguridad (Corrección de hallazgo Sonar)
app.disable('x-powered-by');

app.use(cors());
app.use(express.json());

let todos = [
  { id: 1, title: 'Implementar SonarCloud', completed: false }
];

// 1. Listar tareas
app.get('/todos', (req, res) => {
  res.status(200).json(todos);
});

// 2. Crear tarea
app.post('/todos', (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'El parámetro title es obligatorio' });
  }
  const newTodo = { id: todos.length + 1, title, completed: false };
  todos.push(newTodo);
  return res.status(201).json(newTodo);
});

// 3. Actualizar tarea
app.put('/todos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { title, completed } = req.body;
  const todo = todos.find(t => t.id === id);

  if (!todo) {
    return res.status(404).json({ error: 'Tarea no encontrada' });
  }

  if (title !== undefined) todo.title = title;
  if (completed !== undefined) todo.completed = completed;

  return res.status(200).json(todo);
});

// 4. Eliminar tarea
app.delete('/todos/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  todos = todos.filter(t => t.id !== id);
  return res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});