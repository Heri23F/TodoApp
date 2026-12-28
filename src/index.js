import "./styles.css";
import { Project, Storage } from "./todos.js";
import test from "./test.json";
import { leftPanelFn, mainPanelFn, rightPanelFn } from "./ui.js";
const defaultProject = test;

function init() {
  Storage.loadFromLocalStorage();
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
      mainPanel.renderAddTodoForm(current.projectList, current.project);
      righPanel.reset();
    },

    onClickProject: (id) => {
      current.project = Storage.findProjectById(id);
      mainPanel.renderProject(current.project);
      mainPanel.renderAddTodoForm(current.projectList, current.project);
      righPanel.reset();
    },

    onClickAddButton: () => leftPanel.renderAddProjectForm(),

    onSubmitSearch: (searchInput) => {
      current.project = Storage.searchQuery(searchInput);
      mainPanel.renderProject(current.project);
    },

    onSubmitAddForm: (addInput) => {
      if (!addInput.trim()) return;
      const newProject = new Project({ name: addInput });
      Storage.addProject(newProject);
      Storage.saveToLocalStorage();
      leftPanel.render(current);
      leftPanel.renderAddProjectButton();
    },
  };

  const mainPanelHandler = {
    onSubmitForm: (formData) => {
      const formDataObject = Object.fromEntries(formData.entries());

      if (!formDataObject.title.trim()) return;
      Storage.findProjectById(formDataObject.projectId).addTodo(formDataObject);
      Storage.saveToLocalStorage();
      current.groupedList = Storage.groupUpcomingTodo();

      if (current.project.isTempProject) {
        current.project = current.groupedList.find(
          (project) => project.id === current.project.id,
        );
      }

      mainPanel.renderProject(current.project);
      mainPanel.renderAddTodoForm(current.projectList, current.project);
    },
    onClickLabelandButton: (id) => {
      current.todo = current.project.findTodoById(id);
      righPanel.renderTodo(current.todo);
    },
    onClickCheckBox: (id) => {
      current.project.findTodoById(id).changeStatus();
      Storage.saveToLocalStorage();
    },
  };

  const rightPanelHandler = {
    onSubmitSave: (formData) => {
      const formDataObject = Object.fromEntries(formData);
      current.todo.editContent(formDataObject);
      current.groupedList = Storage.groupUpcomingTodo();
      Storage.saveToLocalStorage();
    },

    onClickDelete: () => {
      const todoId = current.todo.id;
      // if project temp also remove the todo from the actual project
      if (current.project.isTempProject) {
        Storage.findProjectByTodoId(todoId).removeTodoById(todoId);
      }
      // remove todo from current project and save it to local storage and update groupedList
      current.project.removeTodoById(todoId);
      Storage.saveToLocalStorage();
      current.groupedList = Storage.groupUpcomingTodo();

      // update main panel to render current project and add todo form
      mainPanel.renderProject(current.project);
      mainPanel.renderAddTodoForm(current.projectList, current.project);

      // reset right panel
      righPanel.reset();
    },
  };

  const leftPanel = leftPanelFn(leftPanelHandeler);
  const mainPanel = mainPanelFn(mainPanelHandler);
  const righPanel = rightPanelFn(rightPanelHandler);
  const dataList = Storage.getDataList();

  leftPanel.render(current);
  leftPanel.updateSearchDataList(dataList, "all-todo");
  leftPanel.renderAddProjectButton();
}

main();
