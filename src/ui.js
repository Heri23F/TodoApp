import { format } from "date-fns";

function createElement({ tags, option = {}, children = [] }) {
  const element = document.createElement(tags);

  const {
    id,
    className,
    textContent,
    dataset = {},
    boolean = {},
    ...attributes
  } = option;

  if (id) element.id = id;
  if (className) element.className = className;
  if (textContent) element.textContent = textContent;

  Object.entries(dataset).forEach(([name, value]) => {
    if (value) element.dataset[name] = value;
  });

  Object.entries(boolean).forEach(([key, value]) => {
    if (value) element[key] = value;
  });

  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value);
  });

  const processedChild = children
    .filter((child) => child !== undefined && child !== null)
    .map((child) => {
      if (child instanceof Node || typeof child === "string") return child;
      if (typeof child === "object") return createElement(child);
    });

  element.append(...processedChild);

  return element;
}

function renderTask(task) {
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      id: `task-${task.id}`,
      dataset: { id: task.id },
      boolean: { checked: task.isFinished },
    },
  });

  const label = createElement({
    tags: "label",
    option: {
      for: `task-${task.id}`,
      textContent: task.description,
    },
  });

  const editButton = createElement({
    tags: "button",
    option: {
      className: "edit-button",
      textContent: "edit",
    },
  });

  const deleteButton = createElement({
    tags: "button",
    option: {
      className: "delete-button",
      textContent: "delete",
    },
  });

  const buttonContainer = createElement({
    tags: "div",
    option: {
      className: "button-container",
    },
    children: [editButton, deleteButton],
  });

  const taskContainer = createElement({
    tags: "div",
    option: { className: "task-container" },
    children: [checkBox, label, buttonContainer],
  });

  return taskContainer;
}

function renderFullTodo(todo) {
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      id: `todo-${todo.id}`,
      boolean: { checked: todo.isFinished },
      dataset: { id: todo.id },
    },
  });

  const title = createElement({
    tags: "h2",
    option: {
      className: "todo-title",
      textContent: todo.title,
    },
  });

  const description = createElement({
    tags: "p",
    option: {
      className: "todo-description",
      textContent: todo.description ?? "",
    },
  });

  const dueDate = createElement({
    tags: "span",
    option: {
      className: "duedate",
      textContent: format(todo.dueDate, "dd-MM-yyyy"),
    },
  });

  const taskList = createElement({
    tags: "ul",
    option: { className: "todo-tasklist" },
    children: todo.taskList.map((task) => renderTask(task)),
  });

  const todoContainer = createElement({
    tags: "div",
    option: { className: "todo-container" },
    children: [checkBox, title, description, dueDate, taskList],
  });

  return todoContainer;
}

function renderMinimizeTodo(todo) {
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      id: `todo-${todo.id}`,
      boolean: { checked: todo.isFinished },
      dataset: { id: todo.id },
    },
  });

  const label = createElement({
    tags: "label",
    option: {
      for: `todo-${todo.id}`,
      textContent: todo.description,
    },
  });

  const container = createElement({
    tags: "li",
    option: {
      className: "minimize-todo-container",
    },
    children: [checkBox, label],
  });

  return container;
}

function renderProject(project) {
  const name = createElement({
    tags: "h1",
    option: {
      className: "project-name",
      textContent: project.name,
    },
  });

  const todoList = createElement({
    tags: "ul",
    option: { className: "todo-list" },
    children: project.todoList.map((todo) => renderMinimizeTodo(todo)),
  });

  const container = createElement({
    tags: "div",
    option: { className: "project-container" },
    children: [name, todoList],
  });

  return container;
}

export { renderProject };
