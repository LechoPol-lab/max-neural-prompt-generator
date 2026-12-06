const form = document.querySelector("#prompt-form");
const input = document.querySelector("#idea");
const output = document.querySelector("#result");
const styleSelect = document.querySelector("#style");
const copy = document.querySelector("#copy");
const status = document.querySelector("#status");
const error = document.querySelector("#error");
const submit = form.querySelector('button[type="submit"]');
const historyList = document.querySelector("#history-list");
const historyEmpty = document.querySelector("#history-empty");
const historyKey = "max-neural-prompt-history";
const historyLimit = 5;
let inputVersion = 0;
let recent = [];
document.querySelector("#local-preview").hidden = location.protocol !== "file:";

try {
  const saved = JSON.parse(localStorage.getItem(historyKey));
  if (Array.isArray(saved)) {
    recent = saved.filter((entry) => entry
      && typeof entry.idea === "string"
      && typeof entry.prompt === "string"
      && ["image", "video"].includes(entry.type)
      && Object.hasOwn(styles, entry.style)).slice(0, historyLimit);
  }
} catch {
  // Keep history available for this session if storage is unavailable.
}

function renderHistory() {
  historyEmpty.hidden = recent.length > 0;
  historyList.hidden = recent.length === 0;
  historyList.replaceChildren(...recent.map((entry) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const idea = document.createElement("span");
    const details = document.createElement("small");
    button.type = "button";
    idea.textContent = entry.idea;
    const typeLabel = entry.type === "video" ? "Видео" : "Картинка";
    const styleLabel = Array.from(styleSelect.options).find((option) => option.value === entry.style).textContent;
    details.textContent = `${typeLabel} · ${styleLabel}`;
    button.append(idea, details);
    button.addEventListener("click", () => {
      inputVersion += 1;
      input.value = entry.idea;
      form.elements.type.value = entry.type;
      styleSelect.value = entry.style;
      output.value = entry.prompt;
      copy.disabled = false;
      status.textContent = "";
      error.hidden = true;
      input.removeAttribute("aria-invalid");
      output.focus();
    });
    item.append(button);
    return item;
  }));
}

renderHistory();

form.addEventListener("input", () => {
  inputVersion += 1;
  output.value = "";
  copy.disabled = true;
  status.textContent = "";
  error.hidden = true;
  input.removeAttribute("aria-invalid");
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  const version = inputVersion;
  const idea = input.value.trim();
  const type = form.elements.type.value;
  const style = styleSelect.value;
  submit.disabled = true;
  status.textContent = "Генерация…";
  error.hidden = true;
  input.removeAttribute("aria-invalid");
  try {
    const prompt = await generatePrompt(idea, type, style);
    if (version !== inputVersion) return;
    output.value = prompt;
    copy.disabled = false;
    output.focus();
    recent = [{ idea, type, style, prompt }, ...recent].slice(0, historyLimit);
    try {
      localStorage.setItem(historyKey, JSON.stringify(recent));
    } catch {
      // The current page still retains the history.
    }
    renderHistory();
  } catch (problem) {
    if (version !== inputVersion) return;
    error.textContent = problem.message;
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.focus();
  } finally {
    submit.disabled = false;
    status.textContent = "";
  }
});

copy.addEventListener("click", async () => {
  const prompt = output.value;
  try {
    await navigator.clipboard.writeText(prompt);
  } catch {
    if (output.value !== prompt) return;
    output.select();
    try {
      if (!document.execCommand("copy")) throw new Error();
    } catch {
      status.textContent = "Промпт выделен. Нажмите Ctrl+C или выберите «Копировать».";
      return;
    }
    copy.focus();
  }
  if (output.value === prompt) status.textContent = "Скопировано";
});
