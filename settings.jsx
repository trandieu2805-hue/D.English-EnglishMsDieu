import React, { useState } from 'react';
import { Store, Wallet, Shield, Plug, Database, ChevronRight, ChevronLeft, Plus, X } from 'lucide-react';
import { Card, Field, Table, Empty, PayQR, primary, ghost, input } from './ui';
import { PROGRAMS, money, dmy, TODAY } from './data';

const GROUPS = [
  ['Trung tâm & thương hiệu', 'Diện mạo trung tâm, chương trình và lịch dạy.', Store, [['brand', 'Thương hiệu & giao diện'], ['report', 'Phiếu báo bài'], ['web', 'Trang web công khai'], ['rooms', 'Lịch & cơ sở'], ['programs', 'Cài đặt khóa học'], ['sources', 'Nguồn lead'], ['sales', 'Sales']]],
  ['Tiền bạc', 'Học phí, các khoản thu và thông tin trên hóa đơn.', Wallet, [['fee', 'Học phí & thanh toán'], ['categories', 'Khoản thu ngoài học phí'], ['referral', 'Chương trình giới thiệu'], ['tax', 'Thông tin thuế']]],
  ['Con người & phân quyền', 'Ai làm việc ở đây và nhắn tin cho phụ huynh bằng cách nào.', Shield, [['teachers', 'Giảng viên'], ['admins', 'Quản trị viên & quyền'], ['bank', 'Ngân hàng & mã QR'], ['channels', 'Kênh gửi tin']]],
  ['Tích hợp', 'Lưu link các dịch vụ bên ngoài trung tâm đang dùng.', Plug, [['zoom', 'Zoom'], ['google', 'Google Calendar và Meet'], ['youtube', 'YouTube'], ['zalooa', 'Zalo Official Account']]],
  ['Dữ liệu & hệ thống', 'Trường tùy chỉnh và nhật ký thay đổi.', Database, [['fields', 'Dữ liệu tùy chỉnh'], ['log', 'Nhật ký hoạt động']]],
];

export default function Settings({ db, set, initial }) {
  const [page, setPage] = useState(initial || ''), [q, setQ] = useState('');
  const S = db.settings;
  const put = (k, v) => set((d) => ({ ...d, settings: { ...d.settings, [k]: v } }));
  const form = (key, fields) => <div className="grid gap-3 sm:grid-cols-2">{fields.map(([k, l, type]) => type === 'check'
    ? <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={S[key][k]} onChange={(e) => put(key, { ...S[key], [k]: e.target.checked })} />{l}</label>
    : <Field key={k} label={l}><input type={type || 'text'} className={input} value={S[key][k]} onChange={(e) => put(key, { ...S[key], [k]: type === 'number' ? Number(e.target.value) : e.target.value })} /></Field>)}</div>;
  if (!page) {
    const match = (l) => l.toLowerCase().includes(q.toLowerCase());
    return (<div className="space-y-3">
      <input aria-label="Tìm trong cài đặt" className={input} placeholder="Tìm trong cài đặt" value={q} onChange={(e) => setQ(e.target.value)} />
      <p className="text-sm text-slate-500">{GROUPS.reduce((n, g) => n + g[3].length, 0)} trang trong cài đặt trung tâm</p>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{GROUPS.map(([t, d, I, items]) => { const shown = items.filter(([, l]) => match(l) || match(t)); return shown.length > 0 && <Card key={t}>
        <div className="mb-2 flex gap-3"><span className="h-9 w-9 shrink-0 rounded-full bg-sky-100 p-2 text-sky-700"><I size={20} /></span><div><h2 className="font-display font-bold">{t}</h2><p className="text-sm text-slate-500">{d}</p></div></div>
        {shown.map(([k, l]) => <button key={k} onClick={() => setPage(k)} className="flex w-full items-center justify-between rounded-lg px-2 py-2.5 text-left text-sm hover:bg-sky-50">{l}<ChevronRight size={15} /></button>)}
      </Card>; })}</div>
    </div>);
  }
  const title = GROUPS.flatMap((g) => g[3]).find((x) => x[0] === page)[1];
  const link = { zoom: 'Link phòng Zoom của trung tâm', google: 'Link Google Calendar / Meet', youtube: 'Link kênh YouTube', zalooa: 'Link Zalo Official Account' }[page];
  const teachers = [...new Set(db.classes.map((c) => c.teacher))];
  return (<div className="space-y-3">
    <button className={ghost} onClick={() => setPage('')}><ChevronLeft size={15} />Tất cả cài đặt</button>
    <Card title={title}>
      {page === 'brand' && form('brand', [['name', 'Tên trung tâm'], ['founder', 'Founder'], ['slogan', 'Khẩu hiệu'], ['phone', 'Số điện thoại'], ['address', 'Địa chỉ']])}
      {page === 'report' && form('report', [['note', 'Ghi chú cuối phiếu'], ['showScores', 'Hiện điểm 4 kỹ năng', 'check'], ['showSessions', 'Hiện chi tiết từng buổi', 'check']])}
      {page === 'web' && <>{form('web', [['published', 'Đánh dấu sẵn sàng xuất bản', 'check']])}<p className="mt-2 text-sm text-slate-500">Chọn mẫu ở mục Website. Đưa trang lên internet cần máy chủ và tên miền.</p></>}
      {['rooms', 'sources', 'sales', 'categories', 'fields'].includes(page) && <List key={page} items={S[page]} onChange={(v) => put(page, v)} />}
      {page === 'programs' && <Table head={['Chương trình', 'Mã lớp', 'Mã học viên']}>{Object.entries(PROGRAMS).map(([k, p]) => <tr key={k}><td className="px-2 py-2">{p.name}</td><td className="px-2 font-mono">{k}-xxx</td><td className="px-2 font-mono">DE-{k}-xxx</td></tr>)}</Table>}
      {page === 'fee' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={db.feeAbsent} onChange={(e) => set((d) => ({ ...d, feeAbsent: e.target.checked }))} />Vắng không phép vẫn tính phí (đơn giá từng lớp chỉnh trong mục Khóa học)</label>}
      {page === 'referral' && form('referral', [['on', 'Bật chương trình giới thiệu', 'check'], ['reward', 'Mức thưởng (₫)', 'number'], ['note', 'Điều kiện']])}
      {page === 'tax' && form('tax', [['legal', 'Tên pháp nhân / hộ kinh doanh'], ['code', 'Mã số thuế'], ['address', 'Địa chỉ xuất hóa đơn']])}
      {page === 'teachers' && <Table head={['Giáo viên', 'Lớp phụ trách']}>{teachers.map((t) => <tr key={t}><td className="whitespace-nowrap px-2 py-2 font-semibold">{t}</td><td className="px-2">{db.classes.filter((c) => c.teacher === t).map((c) => c.code).join(', ')}</td></tr>)}</Table>}
      {page === 'admins' && <><Table head={['Vai trò', 'Lớp & điểm danh', 'Học phí', 'Cài đặt']}>{[['Chủ sở hữu', 'Toàn quyền', 'Toàn quyền', 'Toàn quyền'], ['Giáo viên', 'Lớp của mình', 'Không', 'Không'], ['Học vụ', 'Toàn quyền', 'Xem', 'Không']].map((r) => <tr key={r[0]}>{r.map((x, i) => <td key={i} className="whitespace-nowrap px-2 py-2">{x}</td>)}</tr>)}</Table><p className="mt-2 text-sm text-slate-500">Bảng quyền dự kiến. Bản mẫu chưa có đăng nhập nên chưa áp dụng được.</p></>}
      {page === 'bank' && <div className="grid gap-4 lg:grid-cols-2"><div className="space-y-2">{[['name', 'Tên ngân hàng'], ['bin', 'Mã BIN (6 số)'], ['account', 'Số tài khoản'], ['holder', 'Chủ tài khoản']].map(([k, l]) => <Field key={k} label={l}><input className={input} value={db.bank[k]} onChange={(e) => set((d) => ({ ...d, bank: { ...d.bank, [k]: e.target.value } }))} /></Field>)}</div><div><p className="mb-2 text-sm">Mã thử 10.000 ₫, quét bằng app ngân hàng để kiểm tra:</p><PayQR bank={db.bank} amount={10000} memo="DENGLISH THU" /></div></div>}
      {page === 'channels' && <div className="space-y-3">{db.templates.map((t) => <Field key={t.id} label={`${t.phase}: ${t.title}`}><textarea rows={3} className={input} value={t.body} onChange={(e) => set((d) => ({ ...d, templates: d.templates.map((x) => x.id === t.id ? { ...x, body: e.target.value } : x) }))} /></Field>)}</div>}
      {link && <><Field label={link}><input className={input} placeholder="https://" value={S.links[page]} onChange={(e) => put('links', { ...S.links, [page]: e.target.value })} /></Field>{/^https:\/\//.test(S.links[page]) && <a className={ghost + ' mt-2'} href={S.links[page]} target="_blank" rel="noreferrer">Mở liên kết</a>}<p className="mt-2 text-sm text-slate-500">Chỉ lưu link. Đồng bộ tự động chưa được kết nối.</p></>}
      {page === 'log' && (db.log.length ? db.log.map((l) => <p key={l.id} className="border-b border-sky-50 py-2 text-sm">{dmy(TODAY)} {l.time} · {l.text}</p>) : <Empty>Chưa có thay đổi nào.</Empty>)}
    </Card>
  </div>);
}
function List({ items, onChange }) {
  const [v, setV] = useState('');
  return (<div>
    <div className="mb-3 flex flex-wrap gap-2">{items.map((x) => <span key={x} className="inline-flex items-center gap-1 rounded-full bg-sky-100 py-1 pl-3 pr-1 text-sm">{x}<button aria-label={'Xóa ' + x} className="rounded-full p-1 hover:bg-white" onClick={() => onChange(items.filter((y) => y !== x))}><X size={13} /></button></span>)}{!items.length && <span className="text-sm text-slate-500">Chưa có mục nào.</span>}</div>
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim() && !items.includes(v.trim())) onChange([...items, v.trim()]); setV(''); }}><input aria-label="Mục mới" className={input} value={v} onChange={(e) => setV(e.target.value)} placeholder="Nhập rồi bấm Thêm" /><button className={primary}><Plus size={15} />Thêm</button></form>
  </div>);
}
