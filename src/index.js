import "./styles.css";
import { Storage } from "./todos.js";
import test from "./test.json";
import { leftPanel, mainPanel, rightPanel } from "./ui.js";

function main() {
  Storage.loadFromLocalStorage();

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

      mainDisplay.renderProject(state.currentProject);
    },
    onSelectProject: (id) => {
      if (state.currentProject?.id !== id) rightBar.refresh();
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
      const project = state.currentProject.findTodoById(id);
      rightBar.renderTodo(project);
    },
  });

  const rightBar = rightPanel();

  sideBar.rendePanel();
  sideBar.renderList(Storage.projectList);
}

main();
