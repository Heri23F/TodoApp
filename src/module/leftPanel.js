import { createElement } from "../ui.js";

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
    option: { className: "enter-button", textContent: "Confirm", type: "submit" },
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
