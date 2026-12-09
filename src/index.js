import "./styles.css";
import { Storage } from "./todos.js";
import test from "./test.json";
import { leftPanel } from "./ui.js";

Storage.loadFromLocalStorage()

const uiLeftPanel = leftPanel()
uiLeftPanel.rendePanel()
uiLeftPanel.renderList(Storage.projectList)