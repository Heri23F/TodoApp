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
  const { onClickGroup, onClickProject } = handler;
  const leftPanel = document.querySelector(".left-panel");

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

    leftPanel.textContent = "";
    leftPanel.append(groupedListNode, projectListNode);
  }

  return { render };
}
