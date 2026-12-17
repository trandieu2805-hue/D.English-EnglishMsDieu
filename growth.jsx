import React, { useState } from 'react';
import { Plus, Folder, Trash2, Filter, Inbox, MessageSquare, HelpCircle, Megaphone, Heart, Sparkles, Send, Monitor, Trophy, Library as LibIcon, RotateCcw } from 'lucide-react';
import { Card, Modal, Field, Tag, Empty, CopyBtn, Table, primary, ghost, input } from './ui';
import { LibraryItem } from './admin';
import { Tabs, Blank } from './ops';
import { newStudent } from './people';
import { PROGRAMS, STAGES, TODAY, dmy, money } from './data';

export function LibraryPage({ db, set }) {
  const [folder, setFolder] = useState('all'), [type, setType] = useState('Tất cả loại'), [q, setQ] = useState(''), [order, setOrder] = useState('new'), [modal, setModal] = useState(''), [name, setName] = useState(''), [key, setKey] = useState(0);
  const blank = { program: 'IELTS', type: 'PDF', title: '', url: '', folder: '' };
  const [f, setF] = useState(blank);
  const list = (folder === 'trash' ? db.trash : db.library).filter((l) => (folder === 'all' || folder === 'trash' || l.folder === folder) && (type === 'Tất cả loại' || l.type === type) && `${l.title} ${l.note} ${l.program}`.toLowerCase().includes(q.toLowerCase()));
  const sorted = order === 'new' ? list : [...list].sort((a, b) => a.title.localeCompare(b.title, 'vi'));
  const file = (e) => { const x = e.target.files[0]; if (x) setF({ ...f, title: f.title || x.name, url: URL.createObjectURL(x), type: x.type.startsWith('audio') ? 'Audio' : x.type.startsWith('video') ? 'Video' : x.type === 'application/pdf' ? 'PDF' : 'Tài liệu' }); };
  const add = (e) => { e.preventDefault(); set((d) => ({ ...d, library: [{ ...f, id: 'l' + Date.now(), say: '', note: f.url.startsWith('blob:') ? 'Tệp tải lên, chỉ giữ đến khi tải lại trang' : 'Thêm ngày ' + dmy(TODAY) }, ...d.library] }), `Thêm học liệu ${f.title}`); setF(blank); setModal(''); setKey(key + 1); };
  const bin = (it) => set((d) => ({ ...d, library: d.library.filter((x) => x.id !== it.id), trash: [it, ...d.trash] }));
  const restore = (it) => set((d) => ({ ...d, trash: d.trash.filter((x) => x.id !== it.id), library: [it, ...d.library] }));
  const side = (k, l, I, n) => <button key={k} aria-pressed={folder === k} onClick={() => setFolder(k)} className={'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ' + (folder === k ? 'bg-sky-100 text-sky-900' : 'text-slate-600')}><I size={15} />{l}<span className="ml-auto text-xs">{n}</span></button>;
  return (<div className="gap-4 md:flex">
    <div className="mb-3 flex gap-1 overflow-x-auto md:w-52 md:shrink-0 md:flex-col">
      <button className={ghost + ' shrink-0'} onClick={() => { setName(''); setModal('folder'); }}><Plus size={15} />Thư mục mới</button>
      {side('all', 'Tất cả', LibIcon, db.library.length)}{db.folders.map((x) => side(x, x, Folder, db.library.filter((l) => l.folder === x).length))}{side('trash', 'Thùng rác', Trash2, db.trash.length)}
    </div>
    <div className="min-w-0 flex-1 space-y-3">
      <input aria-label="Tìm học liệu" className={input} placeholder="Tìm theo tiêu đề, mô tả, chương trình..." value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <Tabs items={['Tất cả loại', 'Video', 'Audio', 'PDF', 'Tài liệu'].map((t) => [t, t])} value={type} onChange={setType} />
        <button className={ghost} onClick={() => setOrder(order === 'new' ? 'az' : 'new')}>{order === 'new' ? 'Mới nhất' : 'Tên A-Z'}</button>
        <button className={ghost} onClick={() => setModal('sample')}>Xem bài trắc nghiệm mẫu</button>
        <button className={primary} onClick={() => { setF({ ...blank, folder: db.folders.includes(folder) ? folder : '' }); setModal('add'); }}><Plus size={15} />Thêm vào thư viện</button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{sorted.map((it) => <div key={it.id} className="flex min-w-0 flex-col gap-1 rounded-xl bg-white">
        <LibraryItem it={it} onDelete={folder === 'trash' ? null : () => bin(it)} />
        {folder === 'trash' && <button className={ghost} onClick={() => restore(it)}><RotateCcw size={14} />Khôi phục</button>}
      </div>)}</div>
      {!sorted.length && <Blank icon={LibIcon} title={folder === 'trash' ? 'Thùng rác trống' : 'Thư mục này chưa có gì'}>Lưu tài liệu một lần, dùng lại ở mọi khóa học.</Blank>}
    </div>
    {modal === 'folder' && <Modal title="Thư mục mới" onClose={() => setModal('')}><form onSubmit={(e) => { e.preventDefault(); if (!db.folders.includes(name.trim()) && name.trim()) set((d) => ({ ...d, folders: [...d.folders, name.trim()] })); setModal(''); }} className="space-y-3"><Field label="Tên thư mục"><input required className={input} value={name} onChange={(e) => setName(e.target.value)} /></Field><button className={primary}>Tạo thư mục</button></form></Modal>}
    {modal === 'add' && <Modal title="Thêm vào thư viện" onClose={() => setModal('')}><form onSubmit={add} className="space-y-3">
      <Field label="Tiêu đề"><input required className={input} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Chương trình"><select className={input} value={f.program} onChange={(e) => setF({ ...f, program: e.target.value })}>{Object.entries(PROGRAMS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select></Field>
      <Field label="Loại"><select className={input} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{['Video', 'Audio', 'PDF', 'Tài liệu'].map((t) => <option key={t}>{t}</option>)}</select></Field>
      <Field label="Thư mục"><select className={input} value={f.folder} onChange={(e) => setF({ ...f, folder: e.target.value })}><option value="">Không chọn</option>{db.folders.map((x) => <option key={x}>{x}</option>)}</select></Field>
      <Field label="Link Google Drive / YouTube"><input className={input} placeholder="https://" value={f.url.startsWith('blob:') ? '' : f.url} onChange={(e) => setF({ ...f, url: e.target.value })} /></Field>
      <Field label="Hoặc tải tệp lên"><input key={key} type="file" className="w-full text-sm" onChange={file} /></Field>
      <button className={primary}>Thêm</button>
    </form></Modal>}
    {modal === 'sample' && <Modal title="Bài trắc nghiệm mẫu" onClose={() => setModal('')}>{db.assignments[1].questions.filter((x) => x.type === 'mc').map((x, i) => <div key={i} className="mb-3"><p className="font-semibold">Câu {i + 1}. {x.q}</p>{x.options.map((o, k) => <p key={o} className={'mt-1 rounded-lg border p-2 text-sm ' + (k === x.answer ? 'border-emerald-500 bg-emerald-50' : 'border-sky-100')}>{o}{k === x.answer && ' (đáp án)'}</p>)}</div>)}</Modal>}
  </div>);
}

export function Leads({ db, set, go }) {
  const [tab, setTab] = useState('lead'), [q, setQ] = useState(''), [owner, setOwner] = useState(''), [src, setSrc] = useState(''), [stage, setStage] = useState(''), [modal, setModal] = useState(''), [enroll, setEnroll] = useState(null), [classId, setClassId] = useState('');
  const blank = { name: '', phone: '', program: 'GS', source: db.settings.sources[0] || '', owner: db.settings.sales[0] || '', note: '' };
  const [f, setF] = useState(blank);
  const base = db.leads.filter((l) => `${l.name} ${l.phone}`.toLowerCase().includes(q.toLowerCase()) && (!owner || l.owner === owner) && (!src || l.source === src));
  const list = base.filter((l) => (!stage || l.stage === stage) && (tab !== 'today' || ['Mới quan tâm', 'Đã hẹn học thử'].includes(l.stage)) && (tab !== 'signup' || l.source === 'Website'));
  const up = (id, p) => set((d) => ({ ...d, leads: d.leads.map((l) => l.id === id ? { ...l, ...p } : l) }));
  const bind = (k) => ({ className: input, value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const select = (label, val, setV, opts) => <select aria-label={label} className={input + ' !w-auto'} value={val} onChange={(e) => setV(e.target.value)}><option value="">{label}</option>{opts.map((o) => <option key={o}>{o}</option>)}</select>;
  return (<div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><Tabs items={[['lead', 'Lead'], ['today', 'Việc hôm nay'], ['signup', 'Yêu cầu đăng ký']]} value={tab} onChange={setTab} />
      <span className="flex gap-2"><button className={ghost} onClick={() => go('students', 'Đang học')}>Tái tục</button><button className={primary} onClick={() => { setF(blank); setModal('add'); }}><Plus size={15} />Thêm lead</button></span></div>
    <div className="flex flex-wrap gap-2"><input aria-label="Tìm lead" className={input + ' !w-auto flex-1'} placeholder="Tìm theo tên hoặc số điện thoại" value={q} onChange={(e) => setQ(e.target.value)} />{select('Tất cả người phụ trách', owner, setOwner, db.settings.sales)}{select('Tất cả nguồn', src, setSrc, db.settings.sources)}</div>
    <Tabs items={[['', 'Tất cả', base.length], ...STAGES.map((s) => [s, s, base.filter((l) => l.stage === s).length])]} value={stage} onChange={setStage} />
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{list.map((l) => <Card key={l.id}>
      <div className="flex items-center justify-between gap-2"><b>{l.name}</b><Tag p={l.program} /></div>
      <p className="text-sm text-slate-600">{l.phone} · {l.source} · {l.owner}<br />{l.note} · {dmy(l.date)}</p>
      <select aria-label={'Giai đoạn của ' + l.name} className={input + ' mt-2'} value={l.stage} disabled={l.stage === 'Đã ghi danh'} onChange={(e) => e.target.value === 'Đã ghi danh' ? (setClassId(db.classes.find((c) => c.program === l.program)?.id || db.classes[0].id), setEnroll(l)) : up(l.id, { stage: e.target.value })}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select>
    </Card>)}</div>
    {!list.length && <Blank icon={Filter} title="Chưa có lead phù hợp">Thử xóa bộ lọc hoặc thêm lead mới.</Blank>}
    {modal === 'add' && <Modal title="Thêm lead" onClose={() => setModal('')}><form className="space-y-3" onSubmit={(e) => { e.preventDefault(); set((d) => ({ ...d, leads: [{ ...f, id: 'ld' + Date.now(), stage: STAGES[0], date: TODAY }, ...d.leads] }), `Thêm lead ${f.name}`); setModal(''); }}>
      <Field label="Họ tên"><input required {...bind('name')} /></Field><Field label="Điện thoại"><input required {...bind('phone')} /></Field>
      <Field label="Chương trình quan tâm"><select {...bind('program')}>{Object.entries(PROGRAMS).map(([k, p]) => <option key={k} value={k}>{p.name}</option>)}</select></Field>
      <Field label="Nguồn"><select {...bind('source')}>{db.settings.sources.map((o) => <option key={o}>{o}</option>)}</select></Field>
      <Field label="Người phụ trách"><select {...bind('owner')}>{db.settings.sales.map((o) => <option key={o}>{o}</option>)}</select></Field>
      <Field label="Ghi chú"><input {...bind('note')} /></Field><button className={primary}>Lưu lead</button>
    </form></Modal>}
    {enroll && <Modal title={'Ghi danh ' + enroll.name} onClose={() => setEnroll(null)}><Field label="Xếp vào lớp"><select className={input} value={classId} onChange={(e) => setClassId(e.target.value)}>{db.classes.map((c) => <option key={c.id} value={c.id}>{c.code} · {c.name}</option>)}</select></Field>
      <button className={primary + ' mt-3'} onClick={() => { set((d) => newStudent({ ...d, leads: d.leads.map((l) => l.id === enroll.id ? { ...l, stage: 'Đã ghi danh' } : l) }, { name: enroll.name, phone: enroll.phone, classId }, 's' + Date.now()), `Ghi danh ${enroll.name}`); setEnroll(null); }}>Xác nhận ghi danh</button></Modal>}
  </div>);
}

export function InboxPage({ db, set }) {
  const [kind, setKind] = useState('Hộp thư'), [done, setDone] = useState('no');
  const kinds = [['Hộp thư', Inbox], ['Bình luận', MessageSquare], ['Câu hỏi', HelpCircle], ['Góp ý', Megaphone], ['Cảm nhận', Heart]];
  const list = db.requests.filter((r) => r.kind === kind && r.done === (done === 'yes'));
  return (<div className="space-y-3">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{kinds.map(([k, I]) => { const n = db.requests.filter((r) => r.kind === k && !r.done).length; return <button key={k} aria-pressed={kind === k} onClick={() => setKind(k)} className={'flex items-center gap-2 rounded-xl border bg-white p-3 text-left ' + (kind === k ? 'border-sky-600' : 'border-sky-100')}><I size={18} className="text-sky-700" /><span><b className="block text-sm">{k}</b><span className="text-xs text-slate-500">{n ? `${n} chờ xử lý` : 'Đã xử lý hết'}</span></span></button>; })}</div>
    <Tabs items={[['no', 'Chờ xử lý'], ['yes', 'Đã xử lý']]} value={done} onChange={setDone} />
    {list.map((r) => <Card key={r.id} title={r.from} action={<span className="text-xs text-slate-500">{dmy(r.date)}</span>}><p className="break-words text-sm">{r.text}</p>
      <div className="mt-2 flex flex-wrap gap-2"><input aria-label="Trả lời" className={input + ' !w-auto flex-1'} placeholder="Ghi câu trả lời" value={r.reply || ''} onChange={(e) => set((d) => ({ ...d, requests: d.requests.map((x) => x.id === r.id ? { ...x, reply: e.target.value } : x) }))} />{r.reply && <CopyBtn text={r.reply} label="Sao chép để gửi" />}<button className={ghost} onClick={() => set((d) => ({ ...d, requests: d.requests.map((x) => x.id === r.id ? { ...x, done: !x.done } : x) }))}>{r.done ? 'Mở lại' : 'Đánh dấu đã xử lý'}</button></div></Card>)}
    {!list.length && <Blank icon={Inbox} title="Không có yêu cầu nào cần xem" />}
  </div>);
}

export function ZaloPage({ db }) {
  const open = db.classes.map((c) => `${c.name} (${c.days.map((d) => ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d]).join(', ')}, ${c.time})`);
  const kids = db.classes.filter((c) => c.program === 'KIDS');
  const cases = [
    ['Câu hỏi thường gặp', 'Trung tâm mở cửa đến mấy giờ vậy em?', 'Dạ, trung tâm có lớp đến 21:00 ạ. Chị muốn ghé lúc nào để em hỗ trợ?'],
    ['Tư vấn khóa học', 'Bé nhà anh 8 tuổi mới học tiếng Anh, có lớp phù hợp không em?', `Dạ có lớp ${kids.map((c) => c.name).join(', ')} ạ. Em gửi anh lịch: ${open.filter((x) => x.startsWith('Kids')).join('; ')}. Anh cho bé học thử một buổi nhé?`],
    ['Yêu cầu hoàn tiền', 'Chị muốn hoàn học phí khóa học.', 'Dạ em đã ghi nhận. Cô Diệu sẽ kiểm tra và liên hệ lại với chị trong ngày ạ.'],
    ['Câu hỏi chưa có thông tin', 'Trung tâm có trại hè ở nước ngoài không?', 'Dạ để em hỏi lại trung tâm và báo chị ngay ạ.'],
    ['Gửi nhận xét sau buổi học', 'Hôm nay con học thế nào cô?', 'Dạ hôm nay con tập trung tốt, hoàn thành đủ bài trên lớp. Con nên ôn lại từ vựng trước buổi sau ạ.'],
  ];
  const [i, setI] = useState(0), [text, setText] = useState(cases[0][2]);
  const pick = (n) => { setI(n); setText(cases[n][2]); };
  return (<div className="space-y-3">
    <Card title="Trợ lý soạn tin Zalo" action={<a className={primary} href="https://chat.zalo.me" target="_blank" rel="noreferrer">Mở Zalo Web</a>}><p className="text-sm text-slate-600">Hội thoại dưới đây là mô phỏng. Ứng dụng chưa kết nối tài khoản Zalo và không tự gửi tin. Bạn sửa câu trả lời, sao chép rồi dán vào Zalo.</p></Card>
    <div className="grid gap-3 lg:grid-cols-3">
      <div className="space-y-2">{cases.map(([t, m], n) => <button key={t} onClick={() => pick(n)} className={'block w-full rounded-xl border p-3 text-left ' + (n === i ? 'border-sky-600 bg-sky-50' : 'border-sky-100 bg-white')}><b className="block text-sm">{t}</b><span className="text-sm text-slate-600">{m}</span></button>)}</div>
      <Card className="lg:col-span-2" title={cases[i][0]} action={<span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold">Mô phỏng</span>}>
        <p className="max-w-md rounded-xl bg-slate-100 p-3 text-sm">{cases[i][1]}</p>
        <p className="mb-1 mt-3 flex items-center gap-1 text-sm font-semibold text-sky-800"><Sparkles size={15} />Câu trả lời gợi ý (sửa được)</p>
        <textarea aria-label="Câu trả lời" rows={5} className={input} value={text} onChange={(e) => setText(e.target.value)} /><div className="mt-2"><CopyBtn key={i} text={text} label="Sao chép câu trả lời" /></div>
      </Card>
    </div>
  </div>);
}

const THEMES = [['sky', 'Bầu trời xanh', 'Trung tâm ngoại ngữ tổng hợp', 'from-sky-500 to-sky-800'], ['ielts', 'Luyện thi IELTS', 'Nhấn mạnh mục tiêu band điểm', 'from-indigo-500 to-indigo-900'], ['kids', 'Tiếng Anh thiếu nhi', 'Tươi sáng cho phụ huynh', 'from-rose-500 to-orange-700'], ['kg', 'Mầm non', 'Nhẹ nhàng, dễ thương', 'from-violet-500 to-fuchsia-800'], ['adult', 'Người đi làm', 'Giao tiếp và lấy lại gốc', 'from-emerald-600 to-teal-900'], ['school', 'Bám sát SGK', 'Global Success các khối', 'from-cyan-600 to-blue-900']];
export function WebsitePage({ db, set }) {
  const [tab, setTab] = useState('web'), [view, setView] = useState('');
  const w = db.settings.web, b = db.settings.brand, theme = THEMES.find((t) => t[0] === (view || w.template));
  const upd = (p) => set((d) => ({ ...d, settings: { ...d.settings, web: { ...d.settings.web, ...p } } }));
  const best = db.students.filter((s) => db.monthly[s.id]).map((s) => ({ s, v: Object.values(db.monthly[s.id].scores).reduce((a, c) => a + c, 0) / 4 })).sort((a, c) => c.v - a.v).slice(0, 8);
  const form = ['Họ tên phụ huynh / học viên:', 'Số điện thoại:', 'Chương trình quan tâm:', 'Khung giờ mong muốn:'].join('\n');
  return (<div className="space-y-3">
    <Tabs items={[['web', 'Website'], ['love', 'Cảm nhận'], ['cheer', 'Vinh danh'], ['link', 'Đăng ký']]} value={tab} onChange={setTab} />
    {tab === 'web' && <><p className="text-sm text-slate-600">Chọn mẫu để xem trước với tên và lớp của trung tâm. Đây là bản xem trước, chưa đưa lên internet.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{THEMES.map(([k, n, d, g]) => <button key={k} onClick={() => setView(k)} className={'overflow-hidden rounded-2xl border-2 bg-white text-left ' + (w.template === k ? 'border-sky-600' : 'border-sky-100')}><span className={'block bg-gradient-to-br p-5 text-white ' + g}><b className="block font-display text-xl">{b.name}</b><span className="text-sm">{b.slogan}</span></span><span className="block p-3"><b className="block">{n}{w.template === k && ' (đang chọn)'}</b><span className="text-sm text-slate-500">{d}</span></span></button>)}</div></>}
    {tab === 'love' && <Card title="Cảm nhận từ phụ huynh và học viên">{db.requests.filter((r) => r.kind === 'Cảm nhận').map((r) => <blockquote key={r.id} className="mb-2 rounded-xl bg-sky-50 p-3 text-sm">“{r.text}”<footer className="mt-1 text-slate-500">{r.from}</footer></blockquote>)}</Card>}
    {tab === 'cheer' && <Card title="Vinh danh học viên tháng 12">{best.map(({ s, v }, i) => <p key={s.id} className="flex items-center gap-2 border-b border-sky-50 py-2 text-sm"><Trophy size={15} className="text-amber-600" /><b>{i + 1}. {s.name}</b><span className="ml-auto">{v.toFixed(1)}/10</span></p>)}</Card>}
    {tab === 'link' && <Card title="Mẫu đăng ký qua tin nhắn"><p className="mb-2 text-sm text-slate-600">Link đăng ký trực tuyến cần máy chủ nên chưa có. Tạm thời gửi mẫu này cho khách, rồi nhập vào mục Lead.</p><pre className="whitespace-pre-wrap rounded-xl bg-sky-50 p-3 text-sm">{form}</pre><div className="mt-2"><CopyBtn text={form} /></div></Card>}
    {view && <Modal wide title={'Xem trước · ' + theme[1]} onClose={() => setView('')}>
      <div className={'rounded-xl bg-gradient-to-br p-8 text-center text-white ' + theme[3]}><p className="font-display text-3xl font-extrabold">{b.name}</p><p>{b.slogan}</p><p className="mt-1 text-sm">Founder: {b.founder}</p></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{db.classes.map((c) => <div key={c.id} className="rounded-lg border border-sky-100 p-2 text-sm"><b>{c.name}</b><br />{c.time}{c.feeMode === 'course' ? ` · ${money(c.courseFee)}/khóa` : ` · ${money(c.rate)}/buổi`}</div>)}</div>
      {(b.phone || b.address) && <p className="mt-3 text-center text-sm">{b.phone} {b.address}</p>}
      <button className={primary + ' mt-3'} onClick={() => { upd({ template: view }); setView(''); }}>Dùng mẫu này</button>
    </Modal>}
  </div>);
}
