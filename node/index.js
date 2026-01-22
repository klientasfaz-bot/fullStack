// run `node index.js` in the terminal

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs').promises;
const path = require('path');

const app = express();

// app.get('/api/best-framework', (req, res) => {
//   res.send('react');
// });

// app.listen(3000, () => {
//   console.log('listening on port 3000');
// });
const PORT = 3001;
app.use(bodyParser.json());
app.use(cors());
const DATA_FILE = path.join(__dirname, 'todos.json');
let todos = [];

// Load todos from JSON file
async function loadTodos() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    todos = JSON.parse(data);
  } catch (error) {
    // File doesn't exist or empty
    todos = [];
  }
}
// Save todos to JSON file
async function saveTodos() {
  await fs.writeFile(DATA_FILE, JSON.stringify(todos, null, 2));
}

// Initialize on startup
loadTodos();

// create: POST/ todos
app.post('/todos', async(req, res) => {
  const { title, dueDate } = req.body;

  if (!title || !dueDate) {
    return res.status(400).json({
      error: 'title and due date are required',
    });
  }
  const newTodo = {
    id: uuidv4(),
    title,
    dueDate,
    completed: false,
  };
  todos.push(newTodo);
  res.status(201).json(newTodo);
  await saveTodos();
});

// Reat: All/ todos
app.get('/todos', async(req, res) => {
  await loadTodos();// Refresh from file
  res.json(todos);
});

//Read ONE: GET / todos/:id
app.get('/todos/:id', (req, res) => {
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) {
    return res.send(404).json({
      error: 'Todo not Found',
    });
  }
  res.json(todo);
});

//UPDATE : PUT / todos/:id
app.put('/todos/:id', async(req, res) => {
  await loadTodos();
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) {
    return res.send(404).json({
      error: 'Todo not Found',
    });
  }
  todo.title = req.body.title || todo.title;
  todo.dueDate = req.body.dueDate || todo.dueDate;
  todo.completed =
    req.body.completed !== undefined ? req.body.completed : todo.completed;

  await saveTodos();
  res.json(todo);
});

////UPDATE Partial: Patch / todos/:id

app.patch('/todos/:id', async(req, res) => {
  await loadTodos();
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) {
    return res.send(404).json({
      error: 'Todo not Found',
    });
  }
  if (req.body.title !== undefined) {
    todo.title = req.body.title;
  }
  
  if (req.body.dueDate !== undefined) {
    todo.dueDate = req.body.dueDate;
  }
  
  if (req.body.completed !== undefined) {
    todo.completed = req.body.completed;
  }
  await saveTodos();
  res.json(todo);
});

//DELETE : DELETE / todos/:id
app.delete('/todos/:id', async(req, res) => {
  await loadTodos();
  const indx = todos.findIndex((t) => t.id === req.params.id);
  if (indx === -1) {
    return res.send(404).json({
      error: 'Todo not Found',
    });
  }
  todos.splice(indx, 1);
  res.send(204).send();
  await saveTodos();
});

app.listen(PORT, () => {
  console.log(`Todo Api Running on http://localhost:${PORT}`);
  console.log(`Test endpoints`);
  console.log(` POST http://localhost:${PORT}/todos`);
  console.log(`GET http://localhost:${PORT}/todos`);
});
