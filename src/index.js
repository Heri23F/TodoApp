import "./styles.css";
import { Project, Storage } from "./todos.js";
import test from "./test.json";
import { leftPanelFn, mainPanelFn } from "./ui.js";
const defaultProject = test;

function init() {
  Storage.loadFromLocalStorage();
  console.log(Storage.projectList.length);
  if (Storage.projectList.length <= 0) Storage.loadFromArray(defaultProject);
}

function main() {
  init();

  const current = {
    groupedList: Storage.groupUpcomingTodo(),
    projectList: Storage.projectList,
    project: null,
    todo: null,
    task: null,
  };

  const leftPanelHandeler = {
    onClickGroup: (id) => {
      current.project = current.groupedList.find((group) => group.id === id);
      mainPanel.renderProject(current.project);
    },
    onClickProject: (id) => {
      current.project = Storage.findProjectById(id);
      mainPanel.renderProject(current.project);
    },
    onSubmitSearch: (searchInput) => {
      current.project = Storage.searchQuery(searchInput);
      mainPanel.renderProject(current.project);
    },
  };

  const mainPanelHandler = {
    onSubmitForm: (formData) => {
      const formDataObject = Object.fromEntries(formData.entries());
      console.log(formDataObject);
    },
    onClickLabel: (id) => {
      current.todo = current.project.findTodoById(id);
    },
    onClickCheckBox: (id) => {
      current.project.findTodoById(id).changeStatus();
      Storage.saveToLocalStorage();
    },
  };

  const leftPanel = leftPanelFn(leftPanelHandeler);
  const dataList = Storage.getDataList();
  leftPanel.render(current);
  leftPanel.updateSearchDataList(dataList, "all-todo");

  const mainPanel = mainPanelFn(mainPanelHandler);
}

main();
