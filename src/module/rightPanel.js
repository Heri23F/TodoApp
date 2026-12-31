import { createElement, mainPanelFn } from "../ui.js";
import { format } from "date-fns";

// Todo Form Section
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

  const priority = createSelectPriority(todo.priority);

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
    children: [title, description, dueDateInput, priority, dueDate],
  });

  return createElement({
    tags: "div",
    option: { className: "todo-form-container" },
    children: [heading, todoForm],
  });
}

function createSelectPriority(todoPriority) {
  const priortyOption = ["None", "Low", "Normal", "High"].map((option) => {
    const value = option.charAt(0).toLowerCase() + option.slice(1);
    return createElement({
      tags: "option",
      option: {
        value: value,
        textContent: option,
        boolean: { selected: todoPriority === value ? true : false },
      },
    });
  });

  return createElement({
    tags: "select",
    option: { id: "rightpanel-select-priority", name: "priority" },
    children: priortyOption,
  });
}

// Task List Section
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

function createTask(task) {
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      id: `task-${task.id}`,
      boolean: { checked: task.isFinished },
      className: "task-checkbox",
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

// Bottom Button Section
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

// Main Function
export function rightPanelFn({
  onSubmitSave,
  onClickDelete,
  onClickAddTask,
  onSubmitAddTask,
  onClickDeletTask,
  onClickTaskCheckBox,
}) {
  const righPanel = document.querySelector(".right-panel");

  // Handler
  righPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const todoForm = event.target.closest(".rightpanel-todo-form");
    const taskForm = event.target.closest(".add-task-form");

    if (todoForm) {
      const formData = new FormData(event.target);
      onSubmitSave(formData);
      return;
    }

    if (taskForm) {
      const formData = new FormData(event.target);
      onSubmitAddTask(formData);
      return;
    }
  });

  righPanel.addEventListener("click", (event) => {
    const deleteButton = event.target.closest(".rightpanel-delete-button");
    const addTaskbutton = event.target.closest(".add-task-button");
    const taskDeleteButton = event.target.closest(".task-delete-button");
    const taskCheckBox = event.target.closest(".task-checkbox");

    if (deleteButton) return onClickDelete();

    if (addTaskbutton) return onClickAddTask();

    if (taskDeleteButton) {
      const taskId = event.target.closest(".todo-task").dataset.id;
      onClickDeletTask(taskId);
      return;
    }

    if (taskCheckBox) {
      const taskId = event.target.closest(".todo-task").dataset.id;
      onClickTaskCheckBox(taskId);
      return;
    }
  });

  function renderTodo(todo) {
    if (!todo) return;
    // const newTodoNode = createTodoNode(todo);
    const todoFormSection = createTodoForm(todo);
    const taskListSection = createTaskLIst(todo);
    const bottomButton = createBottomButton();

    righPanel.replaceChildren(todoFormSection, taskListSection, bottomButton);
  }

  function togleAddTaskButton() {
    const lastChild = righPanel.querySelector(
      ".task-list-container",
    ).lastElementChild;

    const addTaskButton = createElement({
      tags: "button",
      option: {
        type: "button",
        className: "add-task-button",
        textContent: "+",
      },
    });

    const addTaskForm = createAddTaskForm();

    if (lastChild.className === "add-task-button") {
      lastChild.replaceWith(addTaskForm);
      return;
    }

    if (lastChild.className === "add-task-form") {
      lastChild.replaceWith(addTaskButton);
      return;
    }
  }

  function reset() {
    righPanel.textContent = "";
  }

  return { renderTodo, reset, togleAddTaskButton };
}

function createAddTaskForm() {
  const input = createElement({
    tags: "input",
    option: { type: "text", name: "description" },
  });
  const button = createElement({
    tags: "button",
    option: {
      type: "submit",
      className: "add-task-confirm-button",
      textContent: "Confirm",
    },
  });

  return createElement({
    tags: "form",
    option: { className: "add-task-form", id: "task-form" },
    children: [input, button],
  });
}
