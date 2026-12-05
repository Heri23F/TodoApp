import "./styles.css";
import test from "./test.json";
import { Storage } from "./todos.js";

Storage.loadFromArray(test);
console.log(Storage.projectList)
Storage.saveToLocalStorage()
