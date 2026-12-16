"use strict";

const initialBookmarks = [
  { title: "YouTube", url: "https://www.youtube.com" },
  { title: "Wikipedia", url: "https://www.wikipedia.org" },
  { title: "GitHub", url: "https://github.com" },
  { title: "BBC Mundo", url: "https://www.bbc.com/mundo" },
];

const tabsElement = document.querySelector("#tabs");
const addressInput = document.querySelector("#address");
const homePage = document.querySelector("#home-page");
const webPage = document.querySelector("#web-page");
const webFrame = document.querySelector("#web-frame");
const statusMessage = document.querySelector("#status-message");
const openExternal = document.querySelector("#open-external");
const secureMark = document.querySelector("#secure-mark");
let tabs = [{ id: 1, title: "Nueva pestaña", url: "", history: [""], historyIndex: 0 }];
let activeTabId = 1;
let nextTabId = 2;
let bookmarks = loadBookmarks();

document.querySelector("#year").textContent = new Date().getFullYear();

function loadBookmarks() {
  try {
    const saved = localStorage.getItem("scanbrowser-bookmarks");
    if (!saved) return [...initialBookmarks];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) throw new Error("Los marcadores guardados no son una lista.");
    return parsed.filter((item) => item && typeof item.title === "string" && isWebUrl(item.url));
  } catch (error) {
    console.error("No se pudieron cargar los marcadores de ScanBrowser.", error);
    return [...initialBookmarks];
  }
}

function saveBookmarks() {
  try {
    localStorage.setItem("scanbrowser-bookmarks", JSON.stringify(bookmarks));
  } catch (error) {
    console.error("No se pudieron guardar los marcadores de ScanBrowser.", error);
    setStatus("No se pudieron guardar los marcadores");
  }
}

function isWebUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function currentTab() {
  return tabs.find((tab) => tab.id === activeTabId);
}

function displayTitle(tab) {
  if (!tab.url) return "Nueva pestaña";
  try {
    const parsed = new URL(tab.url);
    if (parsed.hostname === "www.bing.com" && parsed.pathname === "/search") {
      return `Bing: ${parsed.searchParams.get("q") || "Búsqueda"}`;
    }
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "Página";
  }
}

function setStatus(message) {
  statusMessage.textContent = message;
}

function renderTabs() {
  tabsElement.replaceChildren();
  for (const tab of tabs) {
    const button = document.createElement("button");
    button.className = `tab${tab.id === activeTabId ? " active" : ""}`;
    button.type = "button";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", String(tab.id === activeTabId));
    button.setAttribute("aria-label", displayTitle(tab));

    const favicon = document.createElement("span");
    favicon.className = "tab-favicon";
    favicon.textContent = tab.url ? displayTitle(tab).slice(0, 1).toUpperCase() : "✦";
    const title = document.createElement("span");
    title.className = "tab-title";
    title.textContent = displayTitle(tab);
    button.append(favicon, title);

    const close = document.createElement("span");
    close.className = "tab-close";
    close.setAttribute("role", "button");
    close.setAttribute("aria-label", `Cerrar ${displayTitle(tab)}`);
    close.textContent = "×";
    close.addEventListener("click", (event) => {
      event.stopPropagation();
      closeTab(tab.id);
    });
    button.append(close);
    button.addEventListener("click", () => activateTab(tab.id));
    tabsElement.append(button);
  }
}

function renderBookmarks() {
  const bar = document.querySelector("#bookmark-bar");
  bar.replaceChildren();
  if (!bookmarks.length) {
    const empty = document.createElement("span");
    empty.className = "bookmark-empty";
    empty.textContent = "Tus marcadores aparecerán aquí";
    bar.append(empty);
    return;
  }
  for (const bookmark of bookmarks) {
    const link = document.createElement("a");
    link.className = "bookmark-link";
    link.href = bookmark.url;
    link.title = bookmark.title;
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigate(bookmark.url);
    });
    const icon = document.createElement("span");
    icon.className = "bookmark-favicon";
    icon.textContent = new URL(bookmark.url).hostname.replace(/^www\./, "").slice(0, 1).toUpperCase();
    const title = document.createElement("span");
    title.textContent = bookmark.title;
    link.append(icon, title);
    bar.append(link);
  }
}

function updateNavigationControls() {
  const tab = currentTab();
  document.querySelector("#back").disabled = tab.historyIndex <= 0;
  document.querySelector("#forward").disabled = tab.historyIndex >= tab.history.length - 1;
  const starred = bookmarks.some((bookmark) => bookmark.url === tab.url);
  document.querySelector("#bookmark-current").classList.toggle("is-bookmarked", starred);
  document.querySelector("#bookmark-current").setAttribute("aria-label", starred ? "Quitar marcador" : "Añadir marcador");
}

function renderActiveTab(reloadFrame = false) {
  const tab = currentTab();
  renderTabs();
  updateNavigationControls();
  const hasPage = Boolean(tab.url);
  homePage.hidden = hasPage;
  webPage.classList.toggle("visible", hasPage);
  if (hasPage) {
    addressInput.value = tab.url;
    openExternal.href = tab.url;
    secureMark.classList.toggle("searching", new URL(tab.url).hostname === "www.bing.com");
    if (reloadFrame || webFrame.dataset.url !== tab.url) {
      webFrame.dataset.url = tab.url;
      webFrame.src = tab.url;
    }
    setStatus(`Abriendo ${new URL(tab.url).hostname.replace(/^www\./, "")}`);
  } else {
    addressInput.value = "";
    secureMark.classList.remove("searching");
    webFrame.removeAttribute("src");
    webFrame.dataset.url = "";
    setStatus("Listo para explorar");
  }
}

function activateTab(id) {
  activeTabId = id;
  renderActiveTab();
}

function newTab(url = "") {
  const tab = { id: nextTabId++, title: "Nueva pestaña", url, history: [url], historyIndex: 0 };
  tabs.push(tab);
  activeTabId = tab.id;
  renderActiveTab();
  if (url) navigate(url, true);
}

function closeTab(id) {
  if (tabs.length === 1) {
    tabs = [{ id: nextTabId++, title: "Nueva pestaña", url: "", history: [""], historyIndex: 0 }];
    activeTabId = tabs[0].id;
  } else {
    const index = tabs.findIndex((tab) => tab.id === id);
    tabs = tabs.filter((tab) => tab.id !== id);
    if (activeTabId === id) activeTabId = tabs[Math.max(0, index - 1)].id;
  }
  renderActiveTab();
}

function resolveInput(value) {
  const text = value.trim();
  if (!text) return "";
  if (/^(https?:\/\/)/i.test(text)) {
    try {
      const url = new URL(text);
      return isWebUrl(url.href) ? url.href : "";
    } catch {
      return "";
    }
  }
  if (!/\s/.test(text) && /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}(?::\d+)?(?:\/.*)?$/i.test(text)) {
    return `https://${text}`;
  }
  return `https://www.bing.com/search?q=${encodeURIComponent(text)}`;
}

function navigate(input, replace = false) {
  const url = resolveInput(input);
  if (!url || !isWebUrl(url)) {
    setStatus("Escribe una dirección web o una búsqueda");
    return;
  }
  const tab = currentTab();
  if (replace) {
    tab.history[tab.historyIndex] = url;
  } else {
    tab.history = tab.history.slice(0, tab.historyIndex + 1);
    tab.history.push(url);
    tab.historyIndex++;
  }
  tab.url = url;
  renderActiveTab(true);
}

function goHistory(direction) {
  const tab = currentTab();
  const newIndex = tab.historyIndex + direction;
  if (newIndex < 0 || newIndex >= tab.history.length) return;
  tab.historyIndex = newIndex;
  tab.url = tab.history[newIndex];
  renderActiveTab(true);
}

document.querySelector("#address-form").addEventListener("submit", (event) => {
  event.preventDefault();
  navigate(addressInput.value);
});
document.querySelector("#hero-search").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = document.querySelector("#hero-query").value;
  navigate(query);
});
document.querySelector("#new-tab").addEventListener("click", () => newTab());
document.querySelector("#back").addEventListener("click", () => goHistory(-1));
document.querySelector("#forward").addEventListener("click", () => goHistory(1));
document.querySelector("#reload").addEventListener("click", () => {
  if (currentTab().url) renderActiveTab(true);
});
document.querySelector("#bookmark-current").addEventListener("click", () => {
  const tab = currentTab();
  if (!tab.url) {
    setStatus("Abre una página para guardarla en marcadores");
    return;
  }
  const existing = bookmarks.findIndex((bookmark) => bookmark.url === tab.url);
  if (existing >= 0) {
    bookmarks.splice(existing, 1);
    setStatus("Marcador eliminado");
  } else {
    const url = new URL(tab.url);
    bookmarks.push({ title: displayTitle(tab), url: tab.url });
    setStatus(`${url.hostname.replace(/^www\./, "")} guardado en marcadores`);
  }
  saveBookmarks();
  renderBookmarks();
  updateNavigationControls();
});
document.querySelector("#theme-toggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("scanbrowser-theme", document.body.classList.contains("dark") ? "dark" : "light");
});
document.querySelectorAll(".quick-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    navigate(link.dataset.url);
  });
});
openExternal.addEventListener("click", () => setStatus("Abriendo página en una pestaña nueva"));
addressInput.addEventListener("focus", () => addressInput.select());
window.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "l") {
    event.preventDefault();
    addressInput.focus();
    addressInput.select();
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "t") {
    event.preventDefault();
    newTab();
  }
});

const savedTheme = localStorage.getItem("scanbrowser-theme");
if (savedTheme === "dark") document.body.classList.add("dark");
renderBookmarks();
renderActiveTab();
