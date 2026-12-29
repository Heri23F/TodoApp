import { nanoid } from "nanoid";
import { isToday, isThisWeek, isTomorrow, formatISO, parseISO } from "date-fns";

class Project {
  constructor({ id, name, todoList }) {
    this.id = id ?? nanoid();
    this.name = name;
    this.todoList = [];
    if (todoList) this.addTodo(...todoList);
  }

  findTodoById(id) {
    return this.todoList.find((todoList) => todoList.id === id);
  }

  removeTodoById(id) {
    this.todoList = this.todoList.filter((todo) => todo.id !== id);
  }

  editName(newName) {
    this.name = newName;
  }

  addTodo(...todos) {
    todos.forEach((todo) => {
      const todoInstance = todo instanceof Todo ? todo : new Todo(todo);
      this.todoList.push(todoInstance);
    });
  }
}

class Todo {
  constructor({
    id,
    title,
    description,
    dueDate,
    taskList,
    priority,
    isFinished,
  }) {
    this.id = id ?? nanoid();
    this.title = title;
    this.description = description ?? null;
    this.dueDate = dueDate ? parseISO(dueDate) : null;
    this.priority = priority ?? "none";
    this.taskList = [];
    this.isFinished = isFinished ?? false;
    if (taskList) this.addTask(...taskList);
  }

  addTask(...tasks) {
    tasks.forEach((task) => {
      if (task instanceof Task) this.taskList.push(task);
      else this.taskList.push(new Task(task));
    });
  }

  editContent({ title, description, dueDate, priority }) {
    this.title = title ?? this.title;
    this.description = description ?? this.description;
    this.dueDate = dueDate ? parseISO(dueDate) : this.dueDate;
    this.priority = priority ?? this.priority;
  }

  changeStatus() {
    this.isFinished = !this.isFinished;
  }

  findTaskById(id) {
    return this.taskList.find((task) => task.id === id);
  }

  removeTaskById(id) {
    this.taskList = this.taskList.filter((task) => task.id !== id);
  }
}

class Task {
  constructor({ id, description, isFinished }) {
    this.id = id ?? nanoid();
    this.description = description;
    this.isFinished = isFinished ?? false;
  }

  editDescription(newDescription) {
    this.description = newDescription;
  }

  changeStatus() {
    this.isFinished = !this.isFinished;
  }
}

class Storage {
  static #STORAGE_KEY = "storage";
  static projectList = [];

  static addProject(...projects) {
    projects.forEach((project) => {
      if (project instanceof Project) this.projectList.push(project);
      else this.projectList.push(new Project(project));
    });
  }

  static findProjectById(id) {
    return this.projectList.find((project) => project.id === id);
  }

  static findProjectByTodoId(id) {
    return this.projectList.find((project) =>
      project.todoList.some((todo) => todo.id === id),
    );
  }

  static removeProjectById(id) {
    this.projectList = this.projectList.filter((project) => project.id !== id);
  }

  static groupUpcomingTodo() {
    const today = new Project({
      id: "today",
      name: "Today",
      todoList: this.getAllTodo().filter((todo) => isToday(todo.dueDate)),
    });

    const tomorrow = new Project({
      id: "tomorrow",
      name: "Tomorrow",
      todoList: this.getAllTodo().filter((todo) => isTomorrow(todo.dueDate)),
    });

    const thisWeek = new Project({
      id: "thisWeek",
      name: "This Week",
      todoList: this.getAllTodo().filter((todo) => isThisWeek(todo.dueDate)),
    });

    today.isTempProject = true;
    tomorrow.isTempProject = true;
    thisWeek.isTempProject = true;

    return [today, tomorrow, thisWeek];
  }

  static getAllTodo() {
    return this.projectList.flatMap((project) => project.todoList);
  }

  static getDataList() {
    return this.getAllTodo().map((todo) => todo.title);
  }

  static searchQuery(query) {
    const result = this.getAllTodo().filter((todo) => {
      const cleanQuery = query.trim().toLowerCase();
      return todo.title.toLowerCase().includes(cleanQuery);
    });

    const searchResult = new Project({
      id: "searchResult",
      name: "result",
      todoList: result,
    });

    searchResult.isTempProject = true;
    return searchResult;
  }

  static loadFromJSON(json) {
    const projectList = JSON.parse(json);
    this.projectList = projectList.map((project) => new Project(project));
  }

  static loadFromArray(array) {
    array.forEach((project) => this.projectList.push(new Project(project)));
  }

  static saveToLocalStorage() {
    const jsonFormat = JSON.stringify(this.projectList);
    localStorage.setItem(this.#STORAGE_KEY, jsonFormat);
  }

  static loadFromLocalStorage() {
    try {
      const raw = localStorage.getItem(this.#STORAGE_KEY);
      if (!raw) return;
      this.loadFromJSON(raw);
    } catch (error) {
      console.error("Failed to load from local storage", error.message);
    }
  }
}

export { Storage, Project, Todo, Task };
