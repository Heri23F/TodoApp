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

export function leftPanelFn(handler) {
  // hanlder for left panel
  const { onClickGroup, onClickProject, onSubmitSearch } = handler;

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
