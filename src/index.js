import "./styles.css";
import { Storage } from "./todos.js";
import test from "./test.json";
import { leftPanel } from "./ui.js";

Storage.loadFromLocalStorage();

const sideBar = leftPanel({
  onSelectGroup: (groupName) => console.log(groupName),
  onSelectProject: (id) => console.log(id),
});

sideBar.rendePanel()
sideBar.renderList(Storage.projectList)

