import "./styles.css";
import { Storage } from "./todos.js";
import test from "./test.json";
import { leftPanel, mainPanel } from "./ui.js";

function main() {
  Storage.loadFromLocalStorage();

  const state = {
    currentProject: null,
    currentTodo: null,
  };

  const sideBar = leftPanel({
    onSelectGroup: (groupName) => {
      if (groupName === "today" || groupName === "upcoming") {
        state.currentProject = Storage.groupTodoBy(groupName);
        mainDisplay.renderProject(state.currentProject);
        return
      }

      state.currentProject = Storage.findProjectById("inbox");
      mainDisplay.renderProject(state.currentProject);
    },
    onSelectProject: (id) => {
      state.currentProject = Storage.findProjectById(id);
      mainDisplay.renderProject(state.currentProject);
    },
  });

  const mainDisplay = mainPanel({
    onClickCheckBox: (id) => {
      state.currentProject.findTodoById(id).changeStatus();
      Storage.saveToLocalStorage();
    },
    onClickLabel: (id) => {
      console.log(state.currentProject.findTodoById(id));
    },
  });

  sideBar.rendePanel();
  sideBar.renderList(Storage.projectList);
}

main();
