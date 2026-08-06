import { Clock3, Edit3, FileText, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLetter } from '../context/LetterContext';
import { useLetterFormats } from '../context/LetterFormatContext';

export default function HistoryPage() {
  const { history, removeHistory, openHistory } = useLetter(), { formats, institutionalFormats } = useLetterFormats(), navigate = useNavigate();
  const reopen = entry => {
    // The saved format snapshot keeps history usable even after an institutional format is deleted.
    const format = [...formats, ...institutionalFormats].find(item => item.id === entry.formatId) || entry.formatSnapshot;
    if (!format) { window.alert('This older history entry cannot be reopened, but its saved text remains in local storage.'); return; }
    openHistory(entry, format); navigate('/preview');
  };
  return <main className="container page-pad"><div className="section-heading"><div><span className="section-kicker">Saved on this device</span><h1>Letter history</h1></div><p>Reopen, edit, print, or download previous letters.</p></div>{history.length ? <div className="history-list">{history.map(entry => <article className="history-card" key={entry.id}><span className="history-icon"><FileText/></span><div><span className="category">{entry.formatName}</span><h2>{entry.title}</h2><p><Clock3 size={15}/> {new Date(entry.generatedAt).toLocaleString()}</p></div><div className="history-actions"><button className="btn btn-soft" onClick={() => reopen(entry)}><Edit3 size={16}/> Reopen</button><button className="btn btn-outline-danger" onClick={() => { if (window.confirm(`Delete “${entry.title}”? This cannot be undone.`)) removeHistory(entry.id); }}><Trash2 size={16}/> Delete</button></div></article>)}</div> : <div className="empty-state"><FileText/><h2>No saved letters yet</h2><p>Letters are added here whenever you generate one.</p></div>}</main>;
}
