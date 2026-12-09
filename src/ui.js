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

const PANEL_CONTAINER = {
  left: "left-panel",
  main: "main-panel",
  right: "right-panel",
};

const TASK_GROUP = [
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
];

// Helper for creating list button

function createListButton({ className, textContent, dataset }) {
  return createElement({
    tags: "li",
    children: [
      {
        tags: "button",
        option: { type: "button", className, textContent, dataset },
      },
    ],
  });
}

// Helper for Creating Section

function createSection(className, groupName, list) {
  const heading = createElement({
    tags: "span",
    option: { className: "group-name", textContent: groupName },
  });

  return createElement({
    tags: "div",
    option: { className: className },
    children: [heading, list],
  });
}

function leftPanel({ onSelectGroup, onSelectProject }) {
  const taskGroupList = createElement({
    tags: "ul",
    option: { className: "task-group-list" },
    children: TASK_GROUP.map(createListButton),
  });

  const taskSection = createSection("task-section", "Task", taskGroupList);

  const projectList = createElement({
    tags: "ul",
    option: { className: "project-list" },
  });

  const projectSection = createSection(
    "project-section",
    "Project",
    projectList,
  );

  taskSection.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    onSelectGroup(button.dataset.groupName);
  });

  projectSection.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    onSelectProject(button.dataset.id);
  });

  function renderList(list = []) {
    projectList.textContent = "";

    const listItem = list.map((item) =>
      createListButton({
        className: "project-list-item",
        textContent: item.name,
        dataset: { id: item.id },
      }),
    );

    projectList.append(...listItem);
  }

  function rendePanel() {
    const leftPanelContainer = document.querySelector(
      `.${PANEL_CONTAINER.left}`,
    );
    leftPanelContainer.textContent = "";
    leftPanelContainer.append(taskSection, projectSection);
  }

  return { rendePanel, renderList };
}

export { leftPanel };
