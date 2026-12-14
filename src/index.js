import "./styles.css";
import { Project, Storage } from "./todos.js";
import test from "./test.json";
import { leftPanelFn } from "./ui.js";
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
      console.log(current.project);
    },
    onClickProject: (id) => {
      current.project = Storage.findProjectById(id);
      console.log(current.project);
    },
    onSubmitSearch: (searchInput) => {
      const cleanSearchInput = searchInput.trim().toLowerCase();
      const matchingTodo = Storage.getAllTodo().filter((todo) =>
        todo.title.toLowerCase().includes(cleanSearchInput),
      );

      console.log(matchingTodo);
    },
  };

  const leftPanel = leftPanelFn(leftPanelHandeler);
  const dataList = Storage.getDataList();

  leftPanel.render(current);
  leftPanel.updateSearchDataList(dataList, "all-todo");
}

main();
