import React, { useState, useEffect, useRef } from 'react';
import { Home, BookOpen, PencilLine, Library, HeartHandshake, Video, Volume2, RotateCw, Timer, Plus, FileText, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { Card, Tag, Status, Field, Bar, Empty, Listen, PayQR, speak, canSpeak, btn, primary, ghost, input } from './ui';
import { LibraryItem } from './admin';
import { WeekCalendar } from './ops';
import Invoice from './invoice';
import { VOCAB, TODAY, DOW, dmy, dow, money, tuition, memoFor } from './data';

export const STUDENT_TABS = [['home', 'Trang của em', Home], ['vocab', 'Từ vựng', BookOpen], ['homework', 'Bài tập', PencilLine], ['classlib', 'Thư viện lớp', Library], ['parent', 'Góc phụ huynh', HeartHandshake]];

function Dashboard({ db, s, c, go }) {
  const next = Array.from({ length: 21 }, (_, i) => new Date(Date.parse(TODAY) + i * 864e5).toISOString().slice(0, 10)).filter((d) => c.days.includes(dow(d)) && !db.cancelled[`${c.id}|${d}`]).slice(0, 3);
  const todo = db.assignments.filter((a) => a.classId === c.id && !db.submissions[`${a.id}|${s.id}`]).sort((a, b) => a.due.localeCompare(b.due));
  const t = tuition(db, s);
  return (<div className="space-y-4">
    <div className="rounded-2xl bg-sky-100 p-5">
      <p className="font-display text-2xl font-extrabold text-sky-950">Chào {s.name.split(' ').pop()}!</p>
      <p className="mt-1 text-sm text-slate-700">Mã HV <b className="font-mono">{s.code}</b> · Lớp {c.code} {c.name} · {c.teacher}</p>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Lịch học sắp tới">{next.map((d, i) => <div key={d} className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-100 p-3">
        <div><p className="font-semibold">{d === TODAY ? 'Hôm nay' : DOW[dow(d)]}, {dmy(d)}</p><p className="text-sm text-slate-600">{c.time} · {c.room}</p></div>
        {i === 0 && (/^https?:/.test(c.meet) ? <a className={primary} href={c.meet} target="_blank" rel="noreferrer"><Video size={15} />Vào lớp ngay</a> : <span className="text-sm text-slate-500">Chưa có link lớp</span>)}
      </div>)}</Card>
      <Card title="Việc cần làm">
        {todo.map((a) => <button key={a.id} onClick={() => go('homework', a.id)} className={'mb-2 flex w-full items-center gap-3 rounded-xl p-3 text-left ' + (a.due <= '2026-12-19' ? 'bg-amber-50' : 'bg-sky-50')}><AlertTriangle size={18} className="shrink-0 text-amber-700" /><span className="min-w-0"><b className="block">{a.title}</b><span className="text-sm text-slate-600">{a.due < TODAY ? 'Đã quá hạn' : 'Chưa nộp'}, hạn {dmy(a.due)}</span></span></button>)}
        {!todo.length && <Empty>Em đã nộp hết bài. Giỏi lắm!</Empty>}
        <p className="mt-2 rounded-xl bg-sky-50 p-3 text-sm"><b>{c.teacher}:</b> Lớp mình nhớ vào học trước 5 phút và ôn từ vựng mỗi ngày nhé.</p>
        {t.due > 0 && <button className="mt-2 w-full rounded-xl bg-rose-50 p-3 text-left text-sm text-rose-800" onClick={() => go('parent')}>Phụ huynh lưu ý: còn {money(t.due)} học phí, hạn {dmy(s.dueDate)}.</button>}
      </Card>
    </div>
  </div>);
}

const shuffle = (a) => [...a].map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
function Quiz({ words, minutes, onDone, onClose }) {
  const [qs] = useState(() => shuffle(words).slice(0, 15).map((w) => ({ w, options: shuffle([w.vi, ...shuffle([...new Set(words.map((x) => x.vi).filter((v) => v !== w.vi))]).slice(0, 3)]) })));
  const [i, setI] = useState(0), [pick, setPick] = useState(null), [right, setRight] = useState(0), [answered, setAnswered] = useState(0);
  const end = useRef(Date.now() + minutes * 60000);
  const [left, setLeft] = useState(minutes * 60);
  const [over, setOver] = useState(false);
  useEffect(() => { if (over) return; const t = setInterval(() => { const r = Math.max(0, Math.round((end.current - Date.now()) / 1000)); setLeft(r); if (!r) setOver(true); }, 500); return () => clearInterval(t); }, [over]);
  const choose = (o) => { setPick(o); setAnswered(answered + 1); if (o === qs[i].w.vi) setRight(right + 1); onDone(qs[i].w.w); };
  const next = () => { setPick(null); if (i + 1 >= qs.length) setOver(true); else setI(i + 1); };
  return (<Card title="Kiểm tra từ vựng nhanh" action={<span role="timer" className="inline-flex items-center gap-1 rounded-lg bg-sky-100 px-3 py-1 font-mono font-bold tabular-nums"><Timer size={15} />{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>}>
    {over ? <div className="space-y-3 text-center"><p className="font-display text-3xl font-extrabold text-sky-800">{right}/{answered || 0} câu đúng</p><p className="text-sm text-slate-600">{left ? 'Em đã hoàn thành lượt kiểm tra.' : 'Hết giờ.'}</p><button className={primary} onClick={onClose}>Quay lại thẻ từ</button></div> : <div className="space-y-3">
      <Bar value={i} max={qs.length} />
      <p className="text-center font-display text-3xl font-extrabold">{qs[i].w.w}</p>
      <div className="grid gap-2 sm:grid-cols-2">{qs[i].options.map((o) => <button key={o} disabled={pick !== null} onClick={() => choose(o)} className={'rounded-xl border p-3 font-medium ' + (pick === null ? 'border-sky-200 hover:bg-sky-50' : o === qs[i].w.vi ? 'border-emerald-600 bg-emerald-100' : o === pick ? 'border-rose-600 bg-rose-100' : 'border-slate-200 text-slate-400')}>{o}</button>)}</div>
      <div className="flex justify-between"><button className={ghost} onClick={onClose}>Dừng</button><button className={primary} disabled={pick === null} onClick={next}>Câu tiếp</button></div>
    </div>}
  </Card>);
}

function Vocab({ db, set, s, c }) {
  const own = db.words[s.id] || [];
  const words = [...own, ...(VOCAB[c.program] || [])];
  const [i, setI] = useState(0), [flip, setFlip] = useState(false), [quiz, setQuiz] = useState(false);
  const blank = { w: '', ipa: '', vi: '', ex: '' };
  const [f, setF] = useState(blank);
  const goal = db.goals[s.id] || { words: 15, minutes: 10 };
  const done = db.practice[s.id] || [];
  const w = words[i % words.length];
  const learn = (word) => set((d) => { const l = d.practice[s.id] || []; return l.includes(word) ? d : { ...d, practice: { ...d.practice, [s.id]: [...l, word] } }; });
  const move = (n) => { setFlip(false); setI((i + n + words.length) % words.length); };
  const setGoal = (k, v) => set((d) => ({ ...d, goals: { ...d.goals, [s.id]: { ...goal, [k]: Math.max(1, Number(v) || 1) } } }));
  const add = (e) => { e.preventDefault(); set((d) => ({ ...d, words: { ...d.words, [s.id]: [f, ...(d.words[s.id] || [])] } })); setF(blank); setI(0); setFlip(false); };
  return (<div className="grid gap-4 lg:grid-cols-3">
    <div className="min-w-0 space-y-4 lg:col-span-2">
      {quiz ? <Quiz words={words} minutes={goal.minutes} onDone={learn} onClose={() => setQuiz(false)} /> : <Card title={`Thẻ từ ${(i % words.length) + 1}/${words.length}`} action={<button className={primary} onClick={() => setQuiz(true)}><Timer size={15} />Làm test {goal.minutes} phút</button>}>
        <div className="flip mx-auto h-60 max-w-md">
          <button className={'flip-inner relative h-full w-full ' + (flip ? 'flipped' : '')} onClick={() => { setFlip(!flip); if (!flip) learn(w.w); }} aria-label="Lật thẻ">
            <span className="flip-face absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-sky-300 bg-sky-50 p-4" aria-hidden={flip}><span className="max-w-full break-words font-display text-4xl font-extrabold text-sky-950">{w.w}</span><span className="text-slate-600">{w.ipa}</span><span className="mt-3 inline-flex items-center gap-1 text-xs text-slate-500"><RotateCw size={13} />Bấm để xem nghĩa</span></span>
            <span className="flip-face flip-back absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-sky-700 p-4 text-white" aria-hidden={!flip}><span className="font-display text-2xl font-bold">{w.vi}</span><span className="text-center italic">{w.ex}</span></span>
          </button>
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button className={ghost} onClick={() => move(-1)}><ChevronLeft size={15} />Trước</button>
          <button className={primary} disabled={!canSpeak} onClick={() => speak(w.w)}><Volume2 size={15} />Phát âm</button>
          <button className={ghost} disabled={!canSpeak || !w.ex} onClick={() => speak(w.ex)}>Đọc ví dụ</button>
          <button className={ghost} onClick={() => move(1)}>Sau<ChevronRight size={15} /></button>
        </div>
      </Card>}
      <Card title="Thêm từ của em"><form onSubmit={add} className="grid gap-2 sm:grid-cols-2">
        {[['w', 'Từ tiếng Anh', true], ['ipa', 'Phiên âm'], ['vi', 'Nghĩa tiếng Việt', true], ['ex', 'Ví dụ']].map(([k, l, req]) => <Field key={k} label={l}><input required={req} className={input} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>)}
        <button className={primary + ' sm:col-span-2'}><Plus size={15} />Thêm vào bộ thẻ</button>
      </form></Card>
    </div>
    <Card title="Mục tiêu hôm nay" className="self-start">
      <p className="font-display text-3xl font-extrabold tabular-nums text-sky-800">{done.length}<span className="text-lg text-slate-500">/{goal.words} từ</span></p>
      <div className="my-2"><Bar value={done.length} max={goal.words} /></div>
      <p className="text-sm text-slate-600">{done.length >= goal.words ? 'Đã đạt mục tiêu hôm nay!' : `Còn ${goal.words - done.length} từ nữa. Lật thẻ hoặc làm test để tính từ.`}</p>
      {words.length < goal.words && <p className="mt-1 text-xs text-slate-500">Bộ thẻ hiện có {words.length} từ, hãy thêm từ để đủ mục tiêu.</p>}
      <div className="mt-3 grid grid-cols-2 gap-2"><Field label="Số từ/ngày"><input type="number" min="1" className={input} value={goal.words} onChange={(e) => setGoal('words', e.target.value)} /></Field><Field label="Số phút"><input type="number" min="1" className={input} value={goal.minutes} onChange={(e) => setGoal('minutes', e.target.value)} /></Field></div>
    </Card>
  </div>);
}

function Homework({ db, set, s, c, open, setOpen }) {
  const list = db.assignments.filter((a) => a.classId === c.id);
  const a = list.find((x) => x.id === open) || list[0];
  if (!a) return <Empty>Lớp chưa được giao bài tập nào.</Empty>;
  return (<div className="grid gap-4 lg:grid-cols-3">
    <Card title="Bài được giao" className="self-start">{list.map((x) => { const sub = db.submissions[`${x.id}|${s.id}`]; return <button key={x.id} onClick={() => setOpen(x.id)} className={'mb-2 w-full rounded-xl border p-3 text-left ' + (x.id === a.id ? 'border-sky-600 bg-sky-50' : 'border-sky-100')}><b className="block">{x.title}</b><span className="text-xs text-slate-600">Hạn {dmy(x.due)} · {sub ? (sub.score != null ? `Đã chấm ${sub.score}/10` : 'Đã nộp') : 'Chưa nộp'}</span></button>; })}</Card>
    <div className="min-w-0 lg:col-span-2"><Work key={a.id + s.id} a={a} s={s} sub={db.submissions[`${a.id}|${s.id}`]} set={set} /></div>
  </div>);
}

function Work({ a, s, sub, set }) {
  const [ans, setAns] = useState(sub?.answers || {});
  const [file, setFile] = useState(sub?.file || '');
  const [warn, setWarn] = useState('');
  const mcs = a.questions.map((q, i) => [q, i]).filter(([q]) => q.type === 'mc');
  const submit = (e) => {
    e.preventDefault();
    const missing = a.questions.filter((q, i) => q.type === 'mc' ? ans[i] === undefined : !ans[i]?.trim() && !file).length;
    if (missing) return setWarn(`Em còn ${missing} câu chưa làm.`);
    const auto = mcs.length ? `${mcs.filter(([q, i]) => ans[i] === q.answer).length}/${mcs.length}` : '';
    const onlyMc = mcs.length === a.questions.length;
    set((d) => ({ ...d, submissions: { ...d.submissions, [`${a.id}|${s.id}`]: { answers: ans, file, at: TODAY, auto, score: onlyMc ? Math.round((mcs.filter(([q, i]) => ans[i] === q.answer).length / mcs.length) * 100) / 10 : null, feedback: '' } } }));
  };
  return (<Card title={a.title} action={<span className="text-sm text-slate-500">Khoảng {a.minutes} phút · hạn {dmy(a.due)}</span>}>
    {sub && <div role="status" className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900"><b>Đã nộp bài ngày {dmy(sub.at)}.</b>{sub.auto && ` Trắc nghiệm đúng ${sub.auto}.`}{sub.score != null ? ` Điểm: ${sub.score}/10.` : ' Đang chờ giáo viên chấm.'}{sub.feedback && <p>Nhận xét: {sub.feedback}</p>}</div>}
    {a.audio && <audio controls src={a.audio} className="mb-3 w-full" />}
    {a.listenText && <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-sky-50 p-3"><span className="text-sm font-semibold">Bài nghe</span><Listen text={a.listenText} label="Phát bài nghe" /></div>}
    <form onSubmit={submit} className="space-y-4">
      {a.questions.map((q, i) => <fieldset key={i} disabled={!!sub}><legend className="mb-2 font-semibold">Câu {i + 1}. {q.q}</legend>
        {q.type === 'mc' ? <div className="space-y-1">{q.options.map((o, k) => <label key={k} className={'flex items-center gap-2 rounded-lg border p-2 text-sm ' + (sub && k === q.answer ? 'border-emerald-500 bg-emerald-50' : sub && ans[i] === k ? 'border-rose-400 bg-rose-50' : 'border-sky-100')}><input type="radio" name={a.id + i} checked={ans[i] === k} onChange={() => setAns({ ...ans, [i]: k })} />{o}</label>)}</div>
          : <><textarea rows={5} className={input} placeholder="Nhập bài viết của em" value={ans[i] || ''} onChange={(e) => setAns({ ...ans, [i]: e.target.value })} /><p className="text-xs text-slate-500">{(ans[i] || '').trim().split(/\s+/).filter(Boolean).length} từ</p></>}
      </fieldset>)}
      {!sub && a.questions.some((q) => q.type === 'essay') && <Field label="Hoặc tải tệp bài làm"><input type="file" className="w-full text-sm" onChange={(e) => setFile(e.target.files[0]?.name || '')} /></Field>}
      {warn && !sub && <p className="text-sm font-semibold text-rose-700">{warn}</p>}
      {!sub && <button className={primary}>Nộp bài</button>}
    </form>
  </Card>);
}

function Parent({ db, set, s }) {
  const [msg, setMsg] = useState(''), [sent, setSent] = useState(false);
  const send = (e) => { e.preventDefault(); set((d) => ({ ...d, requests: [{ id: 'r' + Date.now(), kind: 'Hộp thư', from: s.parent === 'Học viên tự đóng' ? s.name : s.parent, text: `[${s.code}] ${msg}`, date: TODAY, done: false }, ...d.requests] })); setMsg(''); setSent(true); };
  const t = tuition(db, s), m = db.monthly[s.id];
  const [inv, setInv] = useState(false);
  const done = t.dates.filter((d) => db.attendance[`${s.id}|${d}`]).reverse();
  return (<div className="space-y-4">
    <Card title="Chuyên cần tháng 12/2026">
      <div className="grid grid-cols-3 gap-2 text-center">{[['Đã học', t.present, 'text-emerald-700'], ['Đã nghỉ', t.absent + t.excused, 'text-rose-700'], ['Chuyên cần', t.held ? t.rate + '%' : '–', 'text-sky-800']].map(([k, v, col]) => <div key={k} className="rounded-xl bg-sky-50 p-3"><p className={'font-display text-3xl font-extrabold tabular-nums ' + col}>{v}</p><p className="text-sm text-slate-600">{k}</p></div>)}</div>
      <div className="mt-3 flex flex-wrap gap-1.5">{t.dates.map((d) => { const v = db.attendance[`${s.id}|${d}`]; const [l, col] = { present: ['Có mặt', 'bg-emerald-700 text-white'], excused: ['Có phép', 'bg-amber-200'], absent: ['Không phép', 'bg-rose-700 text-white'] }[v] || ['Chưa điểm danh', 'bg-slate-100 text-slate-500']; return <span key={d} className={'rounded-lg px-2 py-1 text-center text-xs ' + col}><b className="block">{dmy(d).slice(0, 5)}</b>{l}</span>; })}</div>
    </Card>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title="Nhận xét theo buổi học">{done.map((d) => <div key={d} className="border-b border-sky-50 py-2 text-sm"><b>{dmy(d)}</b><p className="text-slate-700">{db.notes[`${s.id}|${d}`] || (db.attendance[`${s.id}|${d}`] === 'present' ? 'Giáo viên chưa ghi nhận xét.' : 'Học viên nghỉ buổi này.')}</p></div>)}{!done.length && <Empty>Chưa có buổi học nào được điểm danh.</Empty>}</Card>
      <div className="min-w-0 space-y-4">
        <Card title="Đánh giá tổng kết tháng">
          {Object.entries(m.scores).map(([k, v]) => <div key={k} className="mb-2 flex items-center gap-3 text-sm"><span className="w-12">{k}</span><div className="flex-1"><Bar value={v} max={10} /></div><b className="w-10 text-right">{v}/10</b></div>)}
          <p className="text-sm"><b>Ưu điểm:</b> {m.strengths}</p><p className="text-sm"><b>Cần cải thiện:</b> {m.improve}</p><p className="text-sm"><b>Kế hoạch:</b> {m.plan}</p>
        </Card>
        <Card title="Học phí" action={<Status s={t.status} />}>
          <p className="mb-2 text-sm">Phải thu {money(t.total)} · Đã đóng {money(s.paid)} · <b>Còn {money(t.due)}</b></p>
          {t.due > 0 && <PayQR bank={db.bank} amount={t.due} memo={memoFor(s)} />}
          <button className={ghost + ' mt-3'} onClick={() => setInv(true)}><FileText size={15} />Xem phiếu học phí và nhận xét</button>
        </Card>
      </div>
    </div>
    <Card title="Gửi yêu cầu cho trung tâm"><form onSubmit={send} className="space-y-2"><textarea required rows={3} className={input} aria-label="Nội dung yêu cầu" placeholder="Xin nghỉ, học bù, câu hỏi, góp ý..." value={msg} onChange={(e) => { setMsg(e.target.value); setSent(false); }} /><button className={primary}>Gửi yêu cầu</button>{sent && <p role="status" className="text-sm text-emerald-700">Đã gửi vào hộp thư của trung tâm.</p>}</form></Card>
    {inv && <Invoice db={db} student={s} onClose={() => setInv(false)} />}
  </div>);
}

export default function Student({ tab, go, db, set, s, open, setOpen }) {
  const c = db.classes.find((x) => x.id === s.classId);
  const p = { db, set, s, c };
  if (tab === 'home') return <Dashboard {...p} go={go} />;
  if (tab === 'vocab') return <Vocab key={s.id} {...p} />;
  if (tab === 'homework') return <Homework {...p} open={open} setOpen={setOpen} />;
  if (tab === 'parent') return <Parent key={s.id} {...p} />;
  const items = db.library.filter((l) => l.program === c.program);
  return (<div className="space-y-4"><Card title={`Thư viện lớp ${c.code}`} action={<Tag p={c.program} />}><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map((it) => <LibraryItem key={it.id} it={it} />)}</div>{!items.length && <Empty>Lớp chưa có học liệu.</Empty>}</Card><WeekCalendar db={db} classes={[c]} /></div>);
}
