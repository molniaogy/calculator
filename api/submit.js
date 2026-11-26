export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { answers, submittedAt } = req.body || {};
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ ok: false, error: "Server is not configured" });
  }
  if (!answers || typeof answers !== "object") {
    return res.status(400).json({ ok: false, error: "Invalid payload" });
  }

  const labels = [
    "Чего тебе сейчас хочется, но, возможно, страшно себе признаться?",
    "Какая сторона тебя обычно остаётся незаметной для большинства?",
    "Когда тебе плохо, чего тебе больше всего хочется от близкого человека?",
    "Что для тебя сложнее: привязаться к человеку или по-настоящему раскрыться?",
    "Чего тебе иногда не хватает, но ты редко об этом просишь?",
    "Есть ли желание или мечта, о которой ты почти никому не рассказываешь?",
    "Что может быстро убить твой интерес к человеку?",
    "Как ты обычно ведёшь себя, когда человек становится тебе действительно важен?",
    "Что тебе сложнее показывать: слабость, ревность или нежность — и почему?",
    "Какой поступок может заставить тебя почувствовать себя по-настоящему особенной?",
    "В какой момент между двумя людьми появляется та самая искра?",
    "Если бы можно было без стеснения попросить об одном — чего бы ты попросила?"
  ];

  const escapeHtml = (s) => String(s ?? "").replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
  const lines = labels.map((label, i) => {
    const value = answers[i] && String(answers[i]).trim() ? escapeHtml(answers[i]) : "— пропущен —";
    return `<b>${i + 1}. ${escapeHtml(label)}</b>\n${value}`;
  });

  const message = [
    "🖤 <b>Новая анкета — «Немного о тебе»</b>",
    "",
    ...lines,
    "",
    `🕰 Заполнено: ${escapeHtml(submittedAt || new Date().toLocaleString("ru-RU"))}`
  ].join("\n");

  const telegramResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: "HTML",
      disable_web_page_preview: true
    })
  });

  const result = await telegramResponse.json();
  if (!telegramResponse.ok || !result.ok) {
    console.error("Telegram send failed", result);
    return res.status(502).json({ ok: false, error: "Could not send to Telegram" });
  }

  return res.status(200).json({ ok: true });
}