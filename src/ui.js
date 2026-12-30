export { leftPanelFn } from "./module/leftPanel.js";
export { mainPanelFn } from "./module/mainPanel.js";
export { rightPanelFn } from "./module/rightPanel.js";

export function createElement({ tags, option = {}, children = [] }) {
  const element = document.createElement(tags);

  const {
    id,
    className,
    textContent,
    value,
    dataset = {},
    boolean = {},
    ...attributes
  } = option;
  if (value) element.value = value;
  if (id) element.id = id;
  if (className) element.className = className;
  if (textContent !== undefined && textContent !== null) {
    element.textContent = textContent;
  }

  Object.entries(dataset).forEach(([name, value]) => {
    if (value !== undefined && value !== null) element.dataset[name] = value;
  });

  Object.entries(boolean).forEach(([key, value]) => {
    element[key] = value;
  });

  Object.entries(attributes).forEach(([key, value]) => {
    if (value !== undefined && value !== null) element.setAttribute(key, value);
  });

  const processedChild = children
    .filter((child) => child !== undefined && child !== null)
    .map((child) => {
      if (child instanceof Node || typeof child === "string") return child;
      if (typeof child === "object") return createElement(child);
    });

  element.append(...processedChild);

  return element;
}
