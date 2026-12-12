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

// Left Panel module, helper and static variable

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
    className: "inbox task-group",
    textContent: "Inbox",
    dataset: { groupName: "inbox" },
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

    const listItem = list
      .filter((item) => item.id !== "inbox")
      .map((item) =>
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

// main panel moudul

function createTodoListItem({ title, id, isFinished }) {
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      id: `cb-${id}`,
      boolean: { checked: isFinished },
    },
  });

  const label = createElement({
    tags: "label",
    option: { for: `cb-${id}`, textContent: title },
  });

  return createElement({
    tags: "li",
    option: { dataset: { id } },
    children: [checkBox, label],
  });
}

function mainPanel({ onClickCheckBox, onClickLabel }) {
  function renderProject(project) {
    if (!project) return;

    const name = createElement({
      tags: "h2",
      option: { className: "project-name", textContent: project.name },
    });

    const todoList = createElement({
      tags: "ul",
      option: { className: "todo-list" },
      children: project.todoList.map((todo) => createTodoListItem(todo)),
    });

    todoList.addEventListener("click", (event) => {
      const checkBox = event.target.closest("input");
      const label = event.target.closest("label");
      if (!checkBox && !label) return;

      const id = event.target.closest("li").dataset.id;

      if (checkBox) {
        onClickCheckBox(id);
        return;
      }

      if (label) {
        event.preventDefault();
        onClickLabel(id);
        return;
      }
    });

    const mainPanelContainer = document.querySelector(
      `.${PANEL_CONTAINER.main}`,
    );
    mainPanelContainer.textContent = "";
    mainPanelContainer.append(name, todoList);
  }

  return { renderProject };
}

// right panel
const priorityOptionList = [
  { textContent: "None", value: "none" },
  { textContent: "Low", value: "low" },
  { textContent: "Normal", value: "normal" },
  { textContent: "High", value: "high" },
];

const todoButtonsOption = [
  {
    type: "button",
    textContent: "Edit",
    className: "edit-button",
  },
  {
    type: "button",
    textContent: "Delete",
    className: "delete-button",
  },
];

const editInterfaceButtonsOption = [
  {
    type: "submit",
    textContent: "Save",
    className: "save-button",
  },
  {
    type: "submit",
    textContent: "Cancel",
    dataset: "cancel",
  },
];

function createTask(task) {
  const taskId = `tsk-${task.id}`;
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      className: "todo-task-checkbox",
      id: taskId,
      boolean: { checked: task.isFinished },
    },
  });

  const description = createElement({
    tags: "label",
    option: { for: taskId, textContent: task.description },
  });

  return createElement({
    tags: "li",
    option: { dataset: { id: task.id } },
    children: [checkBox, description],
  });
}

function createDropdown({ name, id, optionList = [], selectedOption }) {
  return createElement({
    tags: "select",
    option: { id, name },
    children: optionList.map((option) => {
      const isSelectedOption = option.value === selectedOption;
      return createElement({
        tags: "option",
        option: {
          value: option.value,
          textContent: option.textContent,
          boolean: { selected: isSelectedOption },
        },
      });
    }),
  });
}

function createTodo(todo) {
  const checkBox = createElement({
    tags: "input",
    option: {
      type: "checkbox",
      id: `td-${todo.id}`,
      className: "todo-checkbox",
      boolean: { checked: todo.isFinished },
    },
  });

  const dueDate = createElement({
    tags: "span",
    option: {
      className: "todo-dueDate",
      textContent: format(todo.dueDate, "dd-MM-yyyy"),
    },
  });

  const priority = createDropdown({
    name: "select-priorty",
    id: "priority",
    optionList: priorityOptionList,
    selectedOption: todo.priority ?? "none",
  });

  const title = createElement({
    tags: "h1",
    option: { className: "todo-title", textContent: todo.title },
  });

  const description = createElement({
    tags: "p",
    option: { className: "todo-description", textContent: todo.description },
  });

  const taskList = createElement({
    tags: "ul",
    option: { className: "taskList" },
    children: todo.taskList.map(createTask),
  });

  const todoButtons = createButtonSet(todoButtonsOption);

  return createElement({
    tags: "div",
    option: { className: "todo-container", dataset: { id: todo.id } },
    children: [
      checkBox,
      dueDate,
      priority,
      title,
      description,
      taskList,
      todoButtons,
    ],
  });
}

function createButtonSet(buttons = []) {
  return createElement({
    tags: "div",
    option: { className: "button-container" },
    children: buttons.map((button) =>
      createElement({ tags: "button", option: button }),
    ),
  });
}

function rightPanel({
  onClickEdit,
  onClickDelete,
  onClickCheckBox,
  onClickTaskCheckBox,
  onClickSave,
  onClickCancel,
}) {
  const rightPanelContainer = document.querySelector(
    `.${PANEL_CONTAINER.right}`,
  );

  rightPanelContainer.addEventListener("click", (event) => {
    // handler for edit button;
    if (event.target.closest(".edit-button")) return onClickEdit();

    // handler for delete button;
    if (event.target.closest(".delete-button")) return onClickDelete();

    // handler for CheckBox
    if (event.target.closest(".todo-checkbox")) return onClickCheckBox();

    // handler for task checkbox
    if(event.target.closest(".todo-task-checkbox")) {
      const id = event.target.closest("li").dataset.id;
      onClickTaskCheckBox(id)
      return;
    }

    // handler for save cancel button
    if (event.target.closest(".cancel-button")) return onClickCancel();
  });


  function renderTodo(todo) {
    const todoNode = createTodo(todo);

    refresh();
    rightPanelContainer.append(todoNode);
  }

  function refresh() {
    rightPanelContainer.textContent = "";
  }
  return { renderTodo, refresh };
}

export { leftPanel, mainPanel, rightPanel };
