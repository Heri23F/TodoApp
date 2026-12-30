import { createElement } from "../ui.js";
import { format } from "date-fns";

function createTodoNode(todo) {
  const heading = createElement({
    tags: "span",
    option: { className: "right-panel-heading", textContent: "Todo" },
  });

  const title = createElement({
    tags: "input",
    option: {
      type: "text",
      className: "rightpanel-title",
      name: "title",
      value: todo.title,
    },
  });

  const description = createElement({
    tags: "textarea",
    option: {
      className: "rightpanel-description",
      name: "description",
      value: todo.description ?? "",
      placeholder: "Description",
    },
  });

  const dueDateLabel = createElement({
    tags: "label",
    option: {
      for: "due-date",
      className: "rightpanel-due-date-label",
      textContent: "Due date",
    },
  });

  const dueDateInput = createElement({
    tags: "input",
    option: {
      type: "date",
      id: "due-date",
      className: "rightpanel-due-date",
      name: "dueDate",
      value: todo.dueDate ? format(todo.dueDate, "yyyy-MM-dd") : "",
    },
  });

  const dueDate = createElement({
    tags: "div",
    option: { className: "rightpanel-due-date" },
    children: [dueDateLabel, dueDateInput],
  });

  // task list
  const taskHeader = createElement({
    tags: "span",
    option: { textContent: "Sub Task" },
  });

  const taskList = createElement({
    tags: "ul",
    option: { className: "rightpanel-task-list" },
    children: todo.taskList.map((task) => createTask(task)),
  });

  const taskListContainer = createElement({
    tags: "div",
    option: { className: "task-list-container" },
    children: [taskHeader, taskList],
  });

  // save and delete button
  const deleteButton = createElement({
    tags: "button",
    option: {
      type: "button",
      className: "rightpanel-delete-button",
      textContent: "Delete",
    },
  });

  const saveButton = createElement({
    tags: "button",
    option: {
      type: "submit",
      className: "rightpanel-save-button",
      textContent: "Save",
    },
  });

  const buttonContainer = createElement({
    tags: "div",
    option: { className: "button-container" },
    children: [deleteButton, saveButton],
  });

  return createElement({
    tags: "form",
    option: { className: "rightpanel-todo" },
    children: [
      heading,
      title,
      description,
      dueDate,
      taskListContainer,
      buttonContainer,
    ],
  });
}

function createTask(task) {
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      id: `task-${task.id}`,
      boolean: { checked: task.isFinished },
    },
  });

  const label = createElement({
    tags: "label",
    option: { for: `task-${task.id}`, textContent: task.description },
  });

  const deleteButton = createElement({
    tags: "button",
    option: {
      type: "button",
      className: "task-delete-button",
      textContent: "Delete",
    },
  });

  return createElement({
    tags: "li",
    option: { className: "todo-task", dataset: { id: task.id } },
    children: [checkBox, label, deleteButton],
  });
}

export function rightPanelFn({ onSubmitSave, onClickDelete }) {
  const righPanel = document.querySelector(".right-panel");

  // Handler
  righPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target.closest(".rightpanel-todo-form");
    if (!form) return;

    const formData = new FormData(event.target);
    onSubmitSave(formData);
  });

  righPanel.addEventListener("click", (event) => {
    const deleteButton = event.target.closest(".rightpanel-delete-button");
    if (deleteButton) return onClickDelete();
  });

  function renderTodo(todo) {
    if (!todo) return;
    // const newTodoNode = createTodoNode(todo);
    const todoFormSection = createTodoForm(todo);
    const taskListSection = createTaskLIst(todo);
    const bottomButton = createBottomButton();

    righPanel.replaceChildren(todoFormSection, taskListSection, bottomButton);
  }

  function reset() {
    righPanel.textContent = "";
  }

  return { renderTodo, reset };
}

function createTodoForm(todo) {
  const heading = createElement({
    tags: "span",
    option: { className: "right-panel-heading", textContent: "Todo" },
  });

  const title = createElement({
    tags: "input",
    option: {
      type: "text",
      className: "rightpanel-title",
      name: "title",
      value: todo.title,
    },
  });

  const description = createElement({
    tags: "textarea",
    option: {
      className: "rightpanel-description",
      name: "description",
      value: todo.description ?? "",
      placeholder: "Description",
    },
  });

  const dueDateLabel = createElement({
    tags: "label",
    option: {
      for: "due-date",
      className: "rightpanel-due-date-label",
      textContent: "Due date",
    },
  });

  const dueDateInput = createElement({
    tags: "input",
    option: {
      type: "date",
      id: "due-date",
      className: "rightpanel-due-date",
      name: "dueDate",
      value: todo.dueDate ? format(todo.dueDate, "yyyy-MM-dd") : "",
    },
  });

  const dueDate = createElement({
    tags: "div",
    option: { className: "rightpanel-due-date" },
    children: [dueDateLabel, dueDateInput],
  });

  const todoForm = createElement({
    tags: "form",
    option: { className: "rightpanel-todo-form", id: "todo-form" },
    children: [title, description, dueDateInput, dueDate],
  });

  return createElement({
    tags: "div",
    option: { className: "todo-form-container" },
    children: [heading, todoForm],
  });
}

function createTaskLIst(todo) {
  const taskHeader = createElement({
    tags: "span",
    option: { textContent: "Sub Task" },
  });

  const taskList = createElement({
    tags: "ul",
    option: { className: "rightpanel-task-list" },
    children: todo.taskList.map((task) => createTask(task)),
  });

  const addButton = createElement({
    tags: "button",
    option: { type: "button", className: "add-task-button", textContent: "+" },
  });

  return createElement({
    tags: "div",
    option: { className: "task-list-container" },
    children: [taskHeader, taskList, addButton],
  });
}

function createBottomButton() {
  const deleteButton = createElement({
    tags: "button",
    option: {
      type: "button",
      className: "rightpanel-delete-button",
      textContent: "Delete",
    },
  });

  const saveButton = createElement({
    tags: "button",
    option: {
      type: "submit",
      className: "rightpanel-save-button",
      textContent: "Save",
      form: "todo-form",
    },
  });

  return createElement({
    tags: "div",
    option: { className: "button-container" },
    children: [deleteButton, saveButton],
  });
}
