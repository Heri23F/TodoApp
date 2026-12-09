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
  if (textContent !== (undefined || null)) element.textContent = textContent;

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

const panelContainer = {
  left: "left-panel",
  main: "main-panel",
  right: "right-panel",
};

function leftPanel() {
  const taskGroupButton = [
    {
      className: "upcoming task-group",
      textContent: "Upcoming",
      dataset: { groupName: "upcoming" },
    },
    {
      className: "today task-group",
      textContent: "Today",
      dataset: { groupName: "today" },
    },
    {
      className: "completed task-group",
      textContent: "Complete",
      dataset: { groupName: "complete" },
    },
  ].map((option) =>
    createElement({
      tags: "li",
      children: [{ tags: "button", option: option }],
    }),
  );

  const taskGroupList = createElement({
    tags: "ul",
    option: { className: "taskGroupList" },
    children: taskGroupButton,
  });

  const taskGroupName = createElement({
    tags: "span",
    option: { className: "group-name", textContent: "Task" },
  });

  const taskGroupContainer = createElement({
    tags: "div",
    option: { className: "task-group-container" },
    children: [taskGroupName, taskGroupList],
  });

  const projectList = createElement({
    tags: "ul",
    option: { className: "project-list" },
  });

  const projectListName = createElement({
    tags: "span",
    option: { className: "group-name", textContent: "Project" },
  });

  const projectListContainer = createElement({
    tags: "div",
    option: { className: "project-list-container" },
    children: [projectListName, projectList],
  });

  function renderList(list = []) {
    projectList.textContent = "";

    const listItem = list.map((item) =>
      createElement({
        tags: "li",
        children: [
          {
            tags: "button",
            option: {
              className: "project-list-item",
              textContent: item.name,
              dataset: { id: item.id },
            },
          },
        ],
      }),
    );

    projectList.append(...listItem);
  }

  function rendePanel() {
    const leftPanelContainer = document.querySelector(
      `.${panelContainer.left}`,
    );

    leftPanelContainer.append(taskGroupContainer, projectListContainer);
  }

  return { rendePanel, renderList };
}

export { leftPanel };
