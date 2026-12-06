async function generatePrompt(input, type, style) {
  const phrase = input.trim().replace(/\s+/gu, " ").replace(/[.!?]+$/u, "").trim();
  if (!phrase || !/\p{L}/u.test(phrase)) {
    throw new Error("Введите идею одной фразой.");
  }
  let idea = phrase;
  if (/\p{Script=Cyrillic}/u.test(phrase)) {
    if (location.protocol === "file:") {
      idea = russianPhrases.get(phrase.toLowerCase().replace(/ё/gu, "е"));
      if (!idea) throw new Error("Для перевода этой фразы откройте генератор по адресу http://127.0.0.1:4173 после запуска npm start.");
    } else {
      const response = await fetch("/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: phrase }),
      });
      const result = await response.json().catch(() => {
        throw new Error("Не удалось связаться с локальным переводчиком. Проверьте, что npm start запущен.");
      });
      if (!response.ok) throw new Error(result.error);
      idea = result.translation;
    }
  }
  idea = idea.replace(/[.!?]+$/u, "").trim();
  if (!idea) throw new Error("Перевод получился пустым. Уточните описание и повторите попытку.");

  const preset = styles[style];
  const isVideo = type === "video";
  const lines = [
    `Create ${isVideo ? "a short video" : "an image"} based on this idea: ${idea}.`,
    `Visual style: ${preset.look}.`,
    `Composition: ${preset.composition}.`,
    `Lighting: ${preset.light}.`,
    `Camera: ${preset.camera}.`,
    `Details: ${preset.details}.`,
  ];
  if (isVideo) {
    lines.push(
      `Camera movement: ${preset.motion}.`,
      "Action: Begin with a clear view of the scene, develop the action implied by the idea, and end with a readable final frame. Keep the subject consistent throughout.",
    );
  }
  return lines.join("\n\n");
}
