import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowLeft, ArrowRight, Check, Heart, Send, Sparkles } from "lucide-react";
import "./style.css";

const questions = [
  { block: "Немного глубже", kind: "text", prompt: "Чего тебе сейчас хочется, но, возможно, страшно себе признаться?", hint: "Можно не подбирать идеальные слова. Просто как есть." },
  { block: "Немного глубже", kind: "text", prompt: "Какая сторона тебя обычно остаётся незаметной для большинства?", hint: "Та, которую не каждый успевает увидеть." },
  { block: "Немного глубже", kind: "text", prompt: "Когда тебе плохо, чего тебе больше всего хочется от близкого человека?", hint: "Слов, действий, присутствия — или чего-то совсем другого?" },
  { block: "Про близость", kind: "choice", prompt: "Что для тебя сложнее: привязаться к человеку или по-настоящему раскрыться?", options: ["Привязаться", "Раскрыться", "И то и другое", "Зависит от человека"] },
  { block: "Про близость", kind: "text", prompt: "Чего тебе иногда не хватает, но ты редко об этом просишь?", hint: "Можно написать даже что-то совсем небольшое." },
  { block: "Про близость", kind: "text", prompt: "Есть ли желание или мечта, о которой ты почти никому не рассказываешь?", hint: "Только если хочется поделиться." },
  { block: "То, что цепляет", kind: "text", prompt: "Что может быстро убить твой интерес к человеку?", hint: "Черта характера, поступок, манера общения — что угодно." },
  { block: "То, что цепляет", kind: "text", prompt: "Как ты обычно ведёшь себя, когда человек становится тебе действительно важен?", hint: "Даже если сама не всегда это замечаешь." },
  { block: "То, что цепляет", kind: "choice", prompt: "Что тебе сложнее показывать?", options: ["Слабость", "Ревность", "Нежность", "Свою заинтересованность", "Зависит от ситуации"], followup: "А почему именно это?" },
  { block: "Без лишних фильтров", kind: "text", prompt: "Какой поступок может заставить тебя почувствовать себя по-настоящему особенной?", hint: "Не обязательно что-то грандиозное." },
  { block: "Без лишних фильтров", kind: "text", prompt: "В какой момент между двумя людьми появляется та самая искра?", hint: "Что должно произойти, чтобы ты её почувствовала?" },
  { block: "Без лишних фильтров", kind: "text", prompt: "Если бы можно было без стеснения попросить об одном — чего бы ты попросила?", hint: "Последний вопрос. Можно ответить максимально честно." }
];

const initial = () => {
  try { return JSON.parse(localStorage.getItem("nemnogo-answers") || "{}"); }
  catch { return {}; }
};

function App() {
  const [answers, setAnswers] = useState(initial);
  const [step, setStep] = useState(-1);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("nemnogo-answers", JSON.stringify(answers));
  }, [answers]);

  const current = questions[step];
  const answered = Object.entries(answers).filter(([key, value]) => !key.endsWith("-extra") && String(value || "").trim()).length;
  const progress = step < 0 ? 0 : Math.round(((step + 1) / questions.length) * 100);

  function update(value) {
    setAnswers(prev => ({ ...prev, [step]: value }));
  }
  function next() {
    if (step < questions.length - 1) setStep(s => s + 1);
    else setStep(questions.length);
  }
  function back() {
    if (step > -1) setStep(s => s - 1);
  }
  function toggle(option) {
    const selected = (answers[step] || "").split("|||").filter(Boolean);
    const next = selected.includes(option) ? selected.filter(x => x !== option) : [...selected, option];
    update(next.join("|||"));
  }
  async function submit() {
    setSending(true); setError("");
    try {
      const payload = {
        answers: Object.fromEntries(questions.map((q, i) => {
          const raw = answers[i] || "";
          const value = q.kind === "choice" && raw.includes("|||") ? raw.split("|||").join(", ") : raw;
          const extra = answers[`${i}-extra`] ? `\nДополнение: ${answers[`${i}-extra`]}` : "";
          return [i, `${value}${extra}`];
        })),
        submittedAt: new Date().toLocaleString("ru-RU")
      };
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Не получилось отправить ответы. Попробуй ещё раз чуть позже.");
      localStorage.removeItem("nemnogo-answers");
      setSent(true);
    } catch (e) {
      setError(e.message || "Что-то пошло не так.");
    } finally { setSending(false); }
  }

  if (sent) return <main className="shell"><div className="glow" /><section className="final-card">
    <div className="symbol"><Heart size={23} strokeWidth={1.4} /></div>
    <p className="eyebrow">КОНЕЦ АНКЕТЫ</p><h1>Вот и всё.</h1>
    <p className="final-copy">Спасибо, что уделила этому время. Надеюсь, тебе было интересно. А мне теперь будет что почитать :)</p>
    <span className="tiny-note">Ответы уже отправлены ✦</span>
  </section></main>;

  return <main className="shell">
    <div className="glow" />
    <header className="top"><div className="brand"><span className="brand-mark">✳</span> НЕМНОГО О ТЕБЕ</div><span className="top-note">личная анкета</span></header>
    <section className="content">
      {step === -1 ? <>
        <div className="hero-symbol"><Sparkles size={21} strokeWidth={1.3} /></div>
        <p className="eyebrow">НЕБОЛЬШОЕ ЛИЧНОЕ ИНТЕРВЬЮ</p>
        <h1>Немного<br/><em>о тебе.</em></h1>
        <p className="intro">Не тест и не проверка. Просто несколько вопросов, на которые мне правда интересно узнать твои ответы.</p>
        <div className="info-row"><span>12 вопросов</span><i>·</i><span>можно пропускать</span><i>·</i><span>без правильных ответов</span></div>
        <button className="primary start" onClick={() => setStep(0)}>Начнём <ArrowRight size={17}/></button>
        <p className="privacy-note">Отвечай так, как хочется. Здесь нет спешки.</p>
      </> : step < questions.length ? <>
        <div className="progress-head"><span>{current.block}</span><span>{String(step + 1).padStart(2, "0")} <b>/ 12</b></span></div>
        <div className="progress"><span style={{ width: `${progress}%` }} /></div>
        <p className="eyebrow question-kicker">ВОПРОС {String(step + 1).padStart(2, "0")}</p>
        <h2>{current.prompt}</h2>
        {current.kind === "choice" ? <div className="options">
          {current.options.map(option => {
            const selected = (answers[step] || "").split("|||").includes(option);
            return <button key={option} className={`option ${selected ? "selected" : ""}`} onClick={() => toggle(option)}>
              <span className="radio">{selected && <Check size={13}/>}</span>{option}
            </button>;
          })}
        </div> : <textarea value={answers[step] || ""} onChange={e => update(e.target.value)} placeholder={current.hint || "Твой ответ…"} rows="5" />}
        {current.followup && <div className="followup"><label>{current.followup}</label><textarea rows="2" value={answers[`${step}-extra`] || ""} onChange={e => setAnswers(p => ({...p, [`${step}-extra`]: e.target.value}))} placeholder="Если хочется, расскажи подробнее…" /></div>}
        <div className="nav">
          <button className="back" onClick={back}><ArrowLeft size={16}/> Назад</button>
          <div className="nav-right"><button className="skip" onClick={next}>Пропустить</button><button className="primary" onClick={next}>{step === 11 ? "Завершить" : "Дальше"} <ArrowRight size={16}/></button></div>
        </div>
        <p className="privacy-note bottom-note">Можно вернуться и изменить ответ в любой момент.</p>
      </> : <>
        <div className="hero-symbol"><Check size={22}/></div>
        <p className="eyebrow">ПОСЛЕДНИЙ ШАГ</p><h1>Почти<br/><em>готово.</em></h1>
        <p className="intro">Можно ещё раз посмотреть ответы или отправить анкету. Пропущенные вопросы останутся пустыми — это нормально.</p>
        <div className="review">
          {questions.map((q, i) => <button key={i} className="review-row" onClick={() => setStep(i)}>
            <span className="review-num">{String(i + 1).padStart(2, "0")}</span><span>{q.prompt}</span><span className="review-edit">Изменить</span>
          </button>)}
        </div>
        <div className="submit-area">
          <span className="answered">{answered} из 12 заполнено</span>
          <button className="primary send" onClick={submit} disabled={sending}>{sending ? "Отправляем…" : "Отправить ответы"} <Send size={16}/></button>
          {error && <p className="error">{error}</p>}
          <button className="back centered" onClick={back}><ArrowLeft size={15}/> Вернуться к вопросам</button>
        </div>
      </>}
    </section>
    <footer><span>СДЕЛАНО С ИНТЕРЕСОМ</span><span>✦</span></footer>
  </main>;
}

createRoot(document.getElementById("root")).render(<App />);