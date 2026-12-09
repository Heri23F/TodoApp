import "./styles.css";
import { Storage } from "./todos.js";
import test from "./test.json";
import { leftPanel, mainPanel } from "./ui.js";

Storage.loadFromLocalStorage()

const mainDisplay = mainPanel({
  onClickCheckBox: (todoId, projecId) => {
    Storage.findProjectById(projecId).findTodoById(todoId).changeStatus();
    Storage.saveToLocalStorage();
    console.log(Storage.findProjectById(projecId).findTodoById(todoId));
  },
  onClickLabel: (todoId, projecId) => {
    console.log(Storage.findProjectById(projecId).findTodoById(todoId));
  },
});

const sideBar = leftPanel({
  onSelectGroup: (groupName) => {
    if (groupName !== "inbox") {
      const group = Storage.groupTodoBy(groupName);
      mainDisplay.renderProject(group);
      return;
    }
    const inbox = Storage.findProjectById("inbox");
    mainDisplay.renderProject(inbox);
  },
  onSelectProject: (id) => {
    const project = Storage.findProjectById(id);
    mainDisplay.renderProject(project);
  },
});

sideBar.rendePanel();
sideBar.renderList(Storage.projectList);
