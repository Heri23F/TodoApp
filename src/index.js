import "./styles.css";
import { Storage } from "./todos.js";
import test from "./test.json";
import { leftPanel, mainPanel, rightPanel } from "./ui.js";

const defaultProject = test;

function init() {
  Storage.loadFromLocalStorage();
  console.log(Storage.projectList.length);
  if (Storage.projectList.length <= 0) Storage.loadFromArray(defaultProject);
}

function main() {
  init();

  const state = {
    currentProject: null,
    currentTodo: null,
  };

  const sideBar = leftPanel({
    onSelectGroup: (groupName) => {
      if (state.currentProject?.id !== groupName) rightBar.refresh();
      state.currentProject =
        groupName === "today" || groupName === "upcoming"
          ? Storage.groupTodoBy(groupName)
          : Storage.findProjectById("inbox");
      if (!state.currentProject) return;
      mainDisplay.renderProject(state.currentProject);
    },
    onSelectProject: (id) => {
      if (state.currentProject?.id !== id) rightBar.refresh();
      state.currentProject = Storage.findProjectById(id);
      if (!state.currentProject) return;
      mainDisplay.renderProject(state.currentProject);
    },
  });

  const mainDisplay = mainPanel({
    onClickCheckBox: (id) => {
      state.currentProject.findTodoById(id).changeStatus();
      Storage.saveToLocalStorage();
    },
    onClickLabel: (id) => {
      state.currentTodo = state.currentProject.findTodoById(id);
      rightBar.renderTodo(state.currentTodo);
    },
  });

  const rightBar = rightPanel({
    onClickCheckBox: () => {
      state.currentTodo.changeStatus();
      Storage.saveToLocalStorage();
    },
    onClickTaskCheckBox: (taskId) => {
      state.currentTodo.findTaskById(taskId).changeStatus();
      Storage.saveToLocalStorage();
    },
    onClickEdit: () => {
      return;
    },
    onClickDelete: () => {
      // Initialize current projet and todo id
      const currentProject = state.currentProject;
      const currentTodoId = state.currentTodo.id;

      // check if and handle if current project is smart view
      if (currentProject.id === "upcoming" || currentProject.id === "today") {
        Storage.findProjectByToId(currentTodoId)?.removeTodoById(currentTodoId);
      }

      // remove the project from current project(reference of the original project), update current todo and save to local storage
      currentProject.removeTodoById(currentTodoId);
      state.currentTodo = null;
      Storage.saveToLocalStorage();

      // update main display and refresh right bar
      mainDisplay.renderProject(currentProject);
      rightBar.refresh();
    },
    onClickCancel: () => {
      rightBar.renderTodo(currentTodo);
    },
  });

  sideBar.rendePanel();
  sideBar.renderList(Storage.projectList);

  Storage.saveToLocalStorage();
}

main();
