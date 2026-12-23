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
  if (textContent !== undefined && textContent !== null) {
    element.textContent = textContent;
  }

  Object.entries(dataset).forEach(([name, value]) => {
    if (value !== undefined && value !== null) element.dataset[name] = value;
  });

  Object.entries(boolean).forEach(([key, value]) => {
    element[key] = value;
  });

  Object.entries(attributes).forEach(([key, value]) => {
    if (value !== undefined && value !== null) element.setAttribute(key, value);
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

function createButtonListItem(listItem) {
  return createElement({
    tags: "button",
    option: {
      className: "list-item",
      textContent: listItem.name,
      dataset: { id: listItem.id },
    },
  });
}

function createTitledList(list, title, className) {
  const titleNode = createElement({
    tags: "span",
    option: { className: "list-title", textContent: title },
  });

  const listNode = createElement({
    tags: "ul",
    option: { className: "list" },
    children: list.map((listItem) =>
      createElement({
        tags: "li",
        children: [createButtonListItem(listItem)],
      }),
    ),
  });

  return createElement({
    tags: "div",
    option: { className },
    children: [titleNode, listNode],
  });
}

export function leftPanelFn({ onClickGroup, onClickProject, onSubmitSearch }) {
  const leftPanel = document.querySelector(".left-panel");

  const menuText = createElement({
    tags: "span",
    option: { className: "menu-text", textContent: "Menu" },
  });

  const searchButton = createElement({
    tags: "button",
    option: {
      type: "submit",
      className: "search-button",
      textContent: "Search",
    },
  });

  const searchInput = createElement({
    tags: "input",
    option: {
      type: "search",
      className: "search-input",
      name: "searchinput",
      placeholder: "Search...",
    },
  });

  const searchForm = createElement({
    tags: "form",
    option: { className: "search-container" },
    children: [searchButton, searchInput],
  });

  leftPanel.append(menuText, searchForm);

  // attach handler to event listener
  leftPanel.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (event.target.closest(".grouped-list-container")) {
      return onClickGroup(button.dataset.id);
    }

    if (event.target.closest(".project-list-container")) {
      return onClickProject(button.dataset.id);
    }
  });

  leftPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target.closest(".search-container");
    if (!form) return;

    const searchValue = new FormData(event.target).get("searchinput");
    onSubmitSearch(searchValue);
    form.reset();
  });

  function render({ groupedList, projectList }) {
    const groupedListNode = createTitledList(
      groupedList,
      "task",
      "grouped-list-container",
    );

    const projectListNode = createTitledList(
      projectList,
      "Project",
      "project-list-container",
    );

    // remove current grouped list and project if found
    document.querySelector(".grouped-list-container")?.remove();
    document.querySelector(".project-list-container")?.remove();

    leftPanel.append(groupedListNode, projectListNode);
  }

  function updateSearchDataList(dataList, dataListId) {
    const datalist = createElement({
      tags: "datalist",
      option: { id: dataListId },
      children: dataList.map((value) =>
        createElement({
          tags: "option",
          option: { value },
        }),
      ),
    });

    document.getElementById(dataListId)?.remove();
    searchForm.append(datalist);
    searchInput.setAttribute("list", dataListId);
  }

  return { render, updateSearchDataList };
}

// main panel
function createAddTodoForm(projectList, currentProject) {
  const inputProjectTitle = createElement({
    tags: "input",
    option: { type: "text", className: "input-project-title", name: "title" },
  });

  const selectDueDate = createElement({
    tags: "input",
    option: { type: "date", className: "select-due-date", name: "dueDate" },
  });

  const selectPriority = createElement({
    tags: "select",
    option: { id: "priority", name: "priority" },
    children: [
      {
        tags: "option",
        option: {
          textContent: "None",
          value: "none",
          boolean: { selected: true },
        },
      },
      { tags: "option", option: { textContent: "Low", value: "low" } },
      { tags: "option", option: { textContent: "Normal", value: "Normal" } },
      { tags: "option", option: { textContent: "High", value: "high" } },
    ],
  });

  const selectProject = createElement({
    tags: "select",
    option: { id: "select-project", name: "projectId" },
    children: projectList.map((project, index) => {
      let isSelected;
      if (currentProject.isTempProject && index === 0) isSelected = true;
      if (!currentProject.isTempProject && currentProject.name === project.name)
        isSelected = true;

      return createElement({
        tags: "option",
        option: {
          textContent: project.name,
          value: project.id,
          boolean: { selected: isSelected ?? false },
        },
      });
    }),
  });

  return createElement({
    tags: "form",
    option: { className: "add-project-form" },
    children: [inputProjectTitle, selectDueDate, selectProject, selectPriority],
  });
}

export function mainPanelFn({
  onSubmitForm,
  onClickCheckBox,
  onClickLabelandButton,
}) {
  const mainPanel = document.querySelector(".main-panel");

  mainPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.target.closest(".add-project-form");
    if (!form) return;

    const formData = new FormData(event.target);
    onSubmitForm(formData);
    form.reset();
  });

  mainPanel.addEventListener("click", (event) => {
    const label = event.target.closest(".todo-list-item label");
    const arrowButton = event.target.closest(".arrow-button");
    const checkBox = event.target.closest(
      '.todo-list-item input[type="checkbox"]',
    );

    if (!label && !arrowButton && !checkBox) return;
    const id = event.target.closest(".todo-list-item").dataset.id;

    if (label || arrowButton) return onClickLabelandButton(id);
    if (checkBox) return onClickCheckBox(id);
  });

  function renderProject(project) {
    const currentProjectNode = mainPanel.querySelector(".project-container");
    const newProjectNode = createProjectNode(project);

    currentProjectNode?.remove();
    mainPanel.append(newProjectNode);
  }

  function renderAddTodoForm(projectList, currentProject) {
    const projectContainer = document.querySelector(".project-container");
    const addTodoForm = createAddTodoForm(projectList, currentProject);

    projectContainer.insertBefore(addTodoForm, projectContainer.children[1]);
  }

  return { renderProject, renderAddTodoForm };
}

function createProjectNode(project) {
  const name = createElement({
    tags: "span",
    option: { className: "project-name", textContent: project.name },
  });

  const todoList = createElement({
    tags: "ul",
    option: { className: "todo-list" },
    children: project.todoList.map(createTodoListItem),
  });

  return createElement({
    tags: "div",
    option: { className: "project-container" },
    children: [name, todoList],
  });
}

function createTodoListItem(item) {
  const checkBox = createElement({
    tags: "input",
    option: { type: "checkbox", boolean: { checked: item.isFinished } },
  });

  const label = createElement({
    tags: "label",
    option: { textContent: item.title },
  });

  const dueDate = createElement({
    tags: "span",
    option: {
      textContent: item.dueDate ? format(item.dueDate, "dd-MM-yyyy") : "",
    },
  });

  const arrowButton = createElement({
    tags: "button",
    option: { type: "button", className: "arrow-button", textContent: ">" },
  });

  return createElement({
    tags: "li",
    option: { className: "todo-list-item", dataset: { id: item.id } },
    children: [checkBox, label, dueDate, arrowButton],
  });
}

// right panel

function createTodoNode(todo) {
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

  return createElement({
    tags: "div",
    className: "rightpanel-todo",
    children: [title, description, dueDate],
  });
}

export function rightPanelFn(handler) {
  const righPanel = document.querySelector(".right-panel");
  const heading = createElement({
    tags: "span",
    option: { className: "right-panel-heading", textContent: "Todo" },
  });

  function renderTodo(todo) {
    const newTodoNode = createTodoNode(todo);

    righPanel.replaceChildren(heading, newTodoNode);
  }

  function reset() {
    righPanel.textContent = "";
  }

  return { renderTodo, reset };
}
