const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// --- SSR setup ---
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// --- Middlewares ---
app.use(express.urlencoded({ extended: true })); // for form POST
app.use(express.static(path.join(__dirname, "public")));

// --- In-memory store (demo) ---
let todos = [
  { id: 1, text: "Aprender Express SSR", done: false },
  { id: 2, text: "Hacer un Todo List", done: true }
];
let nextId = 3;

// --- Routes ---
app.get("/", (req, res) => {
  const filter = req.query.filter || "all"; // all | active | done
  let filtered = todos;

  if (filter === "active") filtered = todos.filter(t => !t.done);
  if (filter === "done") filtered = todos.filter(t => t.done);

  res.render("index", { todos: filtered, filter });
});

app.post("/todos", (req, res) => {
  const text = (req.body.text || "").trim();
  if (text.length > 0) {
    todos.unshift({ id: nextId++, text, done: false });
  }
  res.redirect("/");
});

app.post("/todos/:id/toggle", (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find(t => t.id === id);
  if (todo) todo.done = !todo.done;

  // volver a la misma vista/filtro
  const back = req.header("Referer") || "/";
  res.redirect(back);
});

app.post("/todos/:id/delete", (req, res) => {
  const id = Number(req.params.id);
  todos = todos.filter(t => t.id !== id);

  const back = req.header("Referer") || "/";
  res.redirect(back);
});

app.listen(PORT, () => {
  console.log(`Todo SSR running on http://localhost:${PORT}`);
});

