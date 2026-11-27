import { Icon } from "./Landing";

export const WORKSPACE_PAGES = [
  { id: "home", title: "Overview", icon: "home" },
  { id: "interview", title: "Mock interview", icon: "interview" },
  { id: "practice", title: "Quick Practice", icon: "practice" },
  { id: "dashboard", title: "Performance", icon: "performance" },
];

export const ADMIN_PAGE = { id: "admin", title: "Admin", icon: "admin" };

export function WorkspaceShortcut({ icon, title, description, onClick }) {
  return (
    <button className="workspace-shortcut" onClick={onClick}>
      <span className="icon-tile"><Icon name={icon} /></span>
      <span className="shortcut-copy"><strong>{title}</strong><span>{description}</span></span>
      <Icon name="arrow" size={19} />
    </button>
  );
}

export function AnswerField({ value, onChange, onSpeak, onSubmit, listening, disabled }) {
  return (
    <form onSubmit={event => { event.preventDefault(); onSubmit(); }}>
      <label>Your answer<textarea value={value} onChange={event => onChange(event.target.value)} rows={5} disabled={disabled} required /></label>
      <div className="button-row">
        <button type="button" className="secondary" onClick={onSpeak} disabled={listening || disabled}><Icon name="microphone" size={17} />{listening ? "Listening…" : "Use microphone"}</button>
        <button disabled={disabled || !value.trim()}>Submit answer</button>
      </div>
    </form>
  );
}

export function Feedback({ result }) {
  if (!result) return null;

  return (
    <div className="result-box" role="status">
      <h3>Score {result.score.toFixed(2)}</h3>
      <p>{result.feedback}</p>
    </div>
  );
}

export function ResultList({ title, items, loaded, onLoad, onDelete, onClear, ranked }) {
  return (
    <section className="card results-card">
      <h2>{title}</h2>
      <div className="button-row">
        <button className="secondary" onClick={onLoad}>{loaded ? "Refresh" : `Load ${ranked ? "leaderboard" : "history"}`}</button>
        {onClear && <button className="danger" onClick={onClear}>Clear all</button>}
      </div>
      {loaded && items.length === 0 && <p className="empty-state">No results yet.</p>}
      {items.length > 0 && (
        <ul className="data-list">
          {items.map((item, index) => (
            <li className="data-row" key={item.id}>
              <div><strong>{ranked && `${index + 1}. `}{item.username}</strong><p>Score {item.score} · {item.total} {item.total === 1 ? "question" : "questions"}</p></div>
              {onDelete && <button className="danger" onClick={() => onDelete(item.id)}>Delete</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
