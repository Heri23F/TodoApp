import { createElement } from "../ui.js";
import { format } from "date-fns";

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
