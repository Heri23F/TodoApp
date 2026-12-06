import "./styles.css";
import { Storage } from "./todos.js";
import { renderProject } from "./ui.js";
import test from "./test.json";

Storage.loadFromArray(test);

const savedProjectDom = Storage.projectList.map((project) =>
  renderProject(project),
);

document.querySelector("body").append(...savedProjectDom);
