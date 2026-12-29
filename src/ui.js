import { format } from "date-fns";

function createElement({ tags, option = {}, children = [] }) {
  const element = document.createElement(tags);

  const {
    id,
    className,
    textContent,
    value,
    dataset = {},
    boolean = {},
    ...attributes
  } = option;
  if (value) element.value = value;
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

// left panel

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

function createAddProjectForm() {
  const input = createElement({
    tags: "input",
    option: { type: "text", name: "projectname", placeholder: "Project name" },
  });

  const button = createElement({
    tags: "button",
    option: { className: "enter-button", textContent: "enter", type: "submit" },
  });

  return createElement({
    tags: "form",
    option: { className: "add-project-form" },
    children: [input, button],
  });
}

export function leftPanelFn({
  onClickGroup,
  onClickProject,
  onSubmitSearch,
  onClickAddButton,
  onSubmitAddForm,
}) {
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
    children: [searchInput, searchButton],
  });

  const dynamicNode = createElement({
    tags: "div",
    option: { className: "dynamic-node" },
  });

  leftPanel.append(menuText, searchForm, dynamicNode);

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

    if (event.target.closest(".add-project-button")) {
      return onClickAddButton();
    }
  });

  leftPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const searchForm = event.target.closest(".search-container");
    const addProjectForm = event.target.closest(".add-project-form");
    if (searchForm) {
      const searchValue = new FormData(event.target).get("searchinput");
      onSubmitSearch(searchValue);
      searchForm.reset();
      return;
    }

    if (addProjectForm) {
      const addInputValue = new FormData(event.target).get("projectname");
      onSubmitAddForm(addInputValue);
      return;
    }
  });

  function render({ groupedList, projectList }) {
    if (!groupedList && !projectList) return;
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

    const addProjectContainer = createElement({
      tags: "div",
      option: { className: "add-project-container" },
    });

    // remove current grouped list and project if found
    // document.querySelector(".grouped-list-container")?.remove();
    // document.querySelector(".project-list-container")?.remove();

    dynamicNode.replaceChildren(
      groupedListNode,
      projectListNode,
      addProjectContainer,
    );
  }
  function renderAddProjectButton() {
    const container = leftPanel.querySelector(".add-project-container");
    const addButton = createElement({
      tags: "button",
      option: {
        type: "button",
        className: "add-project-button",
        textContent: "+",
      },
    });

    container.replaceChildren(addButton);
  }

  function renderAddProjectForm() {
    const container = leftPanel.querySelector(".add-project-container");
    const addForm = createAddProjectForm();

    container.replaceChildren(addForm);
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

  return {
    render,
    updateSearchDataList,
    renderAddProjectButton,
    renderAddProjectForm,
  };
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
  onClickProjectDeleteButton,
  onClickProjectEditButton,
  onSubmitEditName,
}) {
  const mainPanel = document.querySelector(".main-panel");

  mainPanel.addEventListener("submit", (event) => {
    event.preventDefault();
    const addProjectForm = event.target.closest(".add-project-form");
    if (addProjectForm) {
      const formData = new FormData(event.target);
      onSubmitForm(formData);
      addProjectForm.reset();
      return;
    }

    const editProjectName = event.target.closest(".project-edit-name-form");
    if (editProjectName) {
      const formData = new FormData(event.target);
      onSubmitEditName(formData);
      return;
    }
  });

  mainPanel.addEventListener("click", (event) => {
    // Todo List
    const label = event.target.closest(".todo-list-item label");
    const arrowButton = event.target.closest(".arrow-button");
    const checkBox = event.target.closest(
      '.todo-list-item input[type="checkbox"]',
    );

    const id = event.target.closest(".todo-list-item")?.dataset.id;

    if (label || arrowButton) return onClickLabelandButton(id);
    if (checkBox) return onClickCheckBox(id);

    // Edit and Remove Project
    const editButton = event.target.closest(".project-edit-button");
    const deleteButton = event.target.closest(".project-delete-button");

    if (editButton) return onClickProjectEditButton();
    if (deleteButton) return onClickProjectDeleteButton();
  });

  function renderProject(project) {
    if (!project) return;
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

  function renderEditProjectName(project) {
    const nameInput = createElement({
      tags: "input",
      option: { type: "text", name: "name", value: project.name },
    });

    const saveButton = createElement({
      tags: "button",
      option: {
        type: "submit",
        className: "project-save-button",
        textContent: "save",
      },
    });

    const deleteButton = createElement({
      tags: "button",
      option: {
        type: "button",
        className: "project-delete-button",
        textContent: "Delete",
      },
    });

    const editForm = createElement({
      tags: "form",
      option: { className: "project-edit-name-form" },
      children: [nameInput, saveButton, deleteButton],
    });

    const topSection = mainPanel.querySelector(".project-top-section");
    topSection.replaceWith(editForm);
  }

  function reset() {
    mainPanel.textContent = "";
  }

  return { renderProject, renderAddTodoForm, renderEditProjectName, reset };
}

function createProjectNode(project) {
  const name = createElement({
    tags: "span",
    option: { className: "project-name", textContent: project.name },
  });

  const topSection = createElement({
    tags: "div",
    option: { className: "project-top-section" },
    children: [name],
  });

  if (!project.isTempProject) {
    const deleteButton = createElement({
      tags: "button",
      option: {
        type: "button",
        className: "project-delete-button",
        textContent: "Delete",
      },
    });

    const editButton = createElement({
      tags: "button",
      option: {
        type: "button",
        className: "project-edit-button",
        textContent: "Edit",
      },
    });

    topSection.append(editButton, deleteButton);
  }

  const todoList = createElement({
    tags: "ul",
    option: { className: "todo-list" },
    children: project.todoList.map(createTodoListItem),
  });

  return createElement({
    tags: "div",
    option: { className: "project-container" },
    children: [topSection, todoList],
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
    const form = event.target.closest(".rightpanel-todo");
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
    const newTodoNode = createTodoNode(todo);

    righPanel.replaceChildren(newTodoNode);
  }

  function reset() {
    righPanel.textContent = "";
  }

  return { renderTodo, reset };
}
