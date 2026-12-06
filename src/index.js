import "./styles.css";
import { Storage, Todo } from "./todos.js";
import { renderTodo } from "./ui.js";

const todoObject = new Todo({
  title: "Setup Deployment",
  taskList: [
    {
      description: "Configure CI/CD pipeline",
    },
  ],
});

const todoDOM = renderTodo(todoObject);
console.log(todoDOM);
document.querySelector("body").append(todoDOM);
