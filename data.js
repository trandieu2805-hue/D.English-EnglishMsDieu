// Dữ liệu mẫu và nghiệp vụ. Mọi tên, số điện thoại, tài khoản đều là giả lập.
export const TODAY = '2026-12-17';
export const MONTH = '2026-12';

export const PROGRAMS = {
  GS: { name: 'Global Success', tag: 'bg-sky-100 text-sky-800' },
  MG: { name: 'Lấy lại gốc / Mất gốc', tag: 'bg-amber-100 text-amber-800' },
  IELTS: { name: 'IELTS', tag: 'bg-indigo-100 text-indigo-800' },
  GT: { name: 'Giao tiếp', tag: 'bg-emerald-100 text-emerald-800' },
  KIDS: { name: 'Kids', tag: 'bg-rose-100 text-rose-800' },
  KG: { name: 'Kindergartens', tag: 'bg-violet-100 text-violet-800' },
};

export const pad = (n, l = 3) => String(n).padStart(l, '0');
export const money = (n) => new Intl.NumberFormat('vi-VN').format(Math.round(n)) + ' ₫';
export const dmy = (iso) => iso ? iso.split('-').reverse().join('/') : '';
export const DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
export const iso = (y, m, d) => `${y}-${pad(m, 2)}-${pad(d, 2)}`;
export const dow = (s) => new Date(s + 'T00:00:00').getDay();

export function monthDates(month, days) {
  const [y, m] = month.split('-').map(Number);
  const n = new Date(y, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => iso(y, m, i + 1)).filter((d) => days.includes(dow(d)));
}

const cls = (id, program, no, name, teacher, days, time, room, feeMode, rate, courseFee, courseSessions) => ({
  id, program, code: `${program}-${pad(no)}`, name, teacher, days, time, room, feeMode, rate, courseFee, courseSessions,
  meet: `https://meet.google.com/demo-${program.toLowerCase()}-${pad(no)}`,
  zalo: `https://zalo.me/g/denglish-mau-${program.toLowerCase()}`,
  drive: `https://drive.google.com/drive/folders/denglish-mau-${program.toLowerCase()}`,
});

const CLASS_ROWS = [
  // id, chương trình, số, tên, giáo viên, thứ, giờ, phòng, hình thức phí, đơn giá, phí khóa, số buổi, sĩ số
  ['c1','GS',1,'Global Success 6','Cô Trần Thị Diệu',[1,4],'17:30 - 19:00','Phòng 101','session',120000,2880000,24,10],
  ['c2','MG',1,'Lấy lại gốc cho người lớn','Thầy Lê Minh Quân',[2,5],'19:00 - 20:30','Online','course',150000,3600000,24,9],
  ['c3','IELTS',1,'IELTS Foundation 3.0 - 4.5','Cô Trần Thị Diệu',[2,4,6],'18:00 - 19:30','Phòng 201','session',180000,6480000,36,10],
  ['c4','GT',1,'Giao tiếp công sở','Cô Nguyễn Hà My',[1,3],'19:30 - 21:00','Online','course',170000,4080000,24,8],
  ['c5','KIDS',1,'Kids Starters','Cô Phạm Thu Trang',[3,6],'08:30 - 10:00','Phòng 102','session',110000,2640000,24,9],
  ['c6','KG',1,'Little Stars (4-5 tuổi)','Cô Võ Ngọc Anh',[2,6],'16:30 - 17:30','Phòng 103','session',100000,2400000,24,7],
  ['c7','GS',2,'Global Success 7','Cô Nguyễn Hà My',[2,5],'17:30 - 19:00','Phòng 101','session',125000,3000000,24,9],
  ['c8','GS',3,'Global Success 9 luyện thi vào 10','Thầy Lê Minh Quân',[3,6],'17:30 - 19:00','Phòng 201','session',140000,3360000,24,9],
  ['c9','IELTS',2,'IELTS Pre-Inter 4.5 - 5.5','Thầy Đặng Quốc Bảo',[1,3,5],'18:00 - 19:30','Phòng 202','course',200000,7200000,36,8],
  ['c10','MG',2,'Mất gốc học sinh THCS','Cô Võ Ngọc Anh',[1,4],'19:15 - 20:45','Phòng 103','session',110000,2640000,24,8],
  ['c11','GT',2,'Giao tiếp cuối tuần','Thầy Đặng Quốc Bảo',[6,0],'09:00 - 10:30','Phòng 202','session',150000,3600000,24,6],
  ['c12','KIDS',2,'Kids Movers','Cô Phạm Thu Trang',[0],'15:00 - 16:30','Phòng 102','session',120000,1440000,12,7],
];
const CLASSES = CLASS_ROWS.map(([id,program,no,name,teacher,days,time,room,feeMode,rate,courseFee,courseSessions]) => ({
  id, program, code: `${program}-${pad(no)}`, name, teacher, days, time, room, feeMode, rate, courseFee, courseSessions, status: 'Đang diễn ra',
  meet: `https://meet.google.com/demo-${program.toLowerCase()}-${pad(no)}`,
  zalo: `https://zalo.me/g/denglish-mau-${program.toLowerCase()}-${no}`,
  drive: `https://drive.google.com/drive/folders/denglish-mau-${program.toLowerCase()}-${no}`,
}));

const FIXED = {
  c3: [['Nguyễn Gia Hân','Chị Lê Thu Hà'],['Trần Minh Khang','Anh Trần Văn Bình']],
  c1: [['Lê Bảo Ngọc','Chị Phạm Thị Mai'],['Phạm Đức Anh','Anh Phạm Quốc Huy']],
  c5: [['Bùi An Nhiên','Chị Bùi Thanh Vân']],
};
const HO = ['Nguyễn','Trần','Lê','Phạm','Hoàng','Huỳnh','Phan','Vũ','Võ','Đặng','Bùi','Đỗ','Hồ','Ngô','Dương'];
const DEM = ['Gia','Minh','Bảo','Ngọc','Thanh','Anh','Đức','Khánh','Phương','Hoàng'];
const TEN = ['An','Bình','Châu','Duy','Giang','Hà','Hải','Hiếu','Huy','Khôi','Lam','Linh','Long','Mai','My','Nam','Nghi','Nhi','Phúc','Quân','Quỳnh','Sơn','Thảo','Trâm','Trí','Tú','Uyên','Vy','Yến'];

const STUDENTS = (() => {
  const out = [], count = {};
  let n = 0;
  CLASS_ROWS.forEach((row) => {
    const c = CLASSES.find((x) => x.id === row[0]);
    for (let j = 0; j < row[12]; j++) {
      const i = n++;
      const ho = HO[(i * 7) % HO.length];
      const fixed = FIXED[c.id]?.[j];
      const name = fixed?.[0] || `${ho} ${DEM[(i * 3 + Math.floor(i / 10)) % DEM.length]} ${TEN[(i * 11) % TEN.length]}`;
      count[c.program] = (count[c.program] || 0) + 1;
      const adult = c.program === 'GT' || c.id === 'c2';
      const status = fixed ? 'Đang học' : i % 23 === 7 ? 'Học thử' : i % 31 === 12 ? 'Bảo lưu' : i % 47 === 30 ? 'Nghỉ' : 'Đang học';
      out.push({
        id: 's' + (i + 1), code: `DE-${c.program}-${pad(count[c.program])}`, name, classId: c.id, status,
        parent: fixed?.[1] || (adult ? 'Học viên tự đóng' : `${i % 2 ? 'Anh' : 'Chị'} ${ho} ${i % 2 ? 'Văn Hùng' : 'Thị Hương'}`),
        phone: `0900 000 ${pad(i + 1)}`, email: `phuhuynh${i + 1}@example.com`,
        joined: i % 9 === 4 ? '2026-12' : '2026-09', paid: 0, dueDate: ['2026-12-20', '2026-12-10', '2026-12-25', '2026-12-05', '2026-12-28'][i % 5],
      });
    }
  });
  return out;
})();

// Gán số tiền đã đóng để có đủ các trạng thái: đã đóng, đóng một phần, chưa đóng.
function payAll(a) {
  STUDENTS.forEach((s, i) => {
    const t = tuition({ classes: CLASSES, attendance: a, feeAbsent: true, extras: [], cancelled: {} }, s);
    const k = (i * 13) % 20;
    s.paid = k < 11 ? t.total : k < 13 ? Math.round(t.total / 2) : 0;
    if (s.name === 'Bùi An Nhiên' || s.name === 'Phạm Đức Anh' || s.name === 'Nguyễn Gia Hân') s.paid = 0;
  });
}

const SESSION_NOTES = [
  'Con tập trung tốt, tích cực phát biểu và hoàn thành đủ bài trên lớp.',
  'Nắm được trọng tâm bài. Cần ôn lại từ vựng trước buổi sau.',
  'Phát âm tiến bộ rõ, đã chú ý âm cuối /s/ và /t/.',
  'Còn hơi rụt rè khi nói. Cô sẽ cho con thực hành cặp đôi nhiều hơn.',
  'Làm bài nghe đúng phần lớn câu hỏi, cần luyện thêm ghi chú từ khóa.',
];

function seedAttendance() {
  const a = {}, notes = {};
  STUDENTS.forEach((s, i) => {
    if (s.status === 'Bảo lưu' || s.status === 'Nghỉ') return;
    const c = CLASSES.find((x) => x.id === s.classId);
    monthDates(MONTH, c.days).filter((d) => d < TODAY).forEach((d, j) => {
      const k = `${s.id}|${d}`;
      const h = (i * 7 + j * 3) % 11;
      a[k] = h === 4 ? 'excused' : h === 9 ? 'absent' : 'present';
      if (a[k] === 'present') notes[k] = SESSION_NOTES[(i + j) % SESSION_NOTES.length];
    });
  });
  return { a, notes };
}

const SKILL = [[8, 7, 8, 7], [7, 7, 6, 6], [8, 9, 8, 7], [6, 6, 7, 5], [7, 6, 7, 6], [8, 7, 7, 7], [9, 8, 9, 8], [8, 9, 9, 7], [7, 7, 8, 6], [9, 8, 9, 8]];

function seedMonthly() {
  const m = {};
  STUDENTS.forEach((s, i) => {
    const [l, n, r, w] = SKILL[(i * 3) % SKILL.length];
    m[s.id] = {
      scores: { Nghe: l, Nói: n, Đọc: r, Viết: w },
      strengths: ['Đi học nghiêm túc, hợp tác tốt trong hoạt động nhóm.', 'Vốn từ tăng đều, nhớ bài cũ tốt.', 'Phản xạ nghe nhanh, tự tin khi trả lời.'][i % 3],
      improve: ['Cần viết câu đầy đủ chủ ngữ - động từ và soát lỗi trước khi nộp.', 'Cần luyện nói thành đoạn 4-5 câu, hạn chế ngập ngừng.', 'Cần làm bài tập về nhà đúng hạn và ôn từ vựng mỗi ngày.'][i % 3],
      plan: 'Tháng tới: ôn từ vựng 10 phút mỗi ngày, hoàn thành đủ bài tập và luyện nghe 3 lần/tuần.',
    };
  });
  return m;
}

const W = (w, ipa, vi, ex) => ({ w, ipa, vi, ex });
export const VOCAB = {
  GS: [W('school', '/skuːl/', 'trường học', 'My new school has a big library.'), W('uniform', '/ˈjuːnɪfɔːm/', 'đồng phục', 'We wear a uniform on Monday.'), W('compass', '/ˈkʌmpəs/', 'com-pa', 'I need a compass for maths.'), W('classmate', '/ˈklɑːsmeɪt/', 'bạn cùng lớp', 'My classmate is very friendly.'), W('neighbourhood', '/ˈneɪbəhʊd/', 'khu phố', 'My neighbourhood is quiet.'), W('cupboard', '/ˈkʌbəd/', 'tủ chén, tủ đồ', 'The books are in the cupboard.')],
  MG: [W('usually', '/ˈjuːʒuəli/', 'thường xuyên', 'I usually get up at six.'), W('breakfast', '/ˈbrekfəst/', 'bữa sáng', 'She has breakfast at seven.'), W('because', '/bɪˈkɒz/', 'bởi vì', 'I study because I like it.'), W('family', '/ˈfæməli/', 'gia đình', 'There are four people in my family.'), W('weekend', '/ˌwiːkˈend/', 'cuối tuần', 'What do you do at the weekend?'), W('listen', '/ˈlɪsn/', 'lắng nghe', 'Listen and repeat.')],
  IELTS: [W('significant', '/sɪɡˈnɪfɪkənt/', 'đáng kể', 'There was a significant rise in sales.'), W('decline', '/dɪˈklaɪn/', 'sự sụt giảm', 'The chart shows a decline in car use.'), W('environment', '/ɪnˈvaɪrənmənt/', 'môi trường', 'We should protect the environment.'), W('benefit', '/ˈbenɪfɪt/', 'lợi ích', 'Exercise has many benefits.'), W('proportion', '/prəˈpɔːʃn/', 'tỷ lệ', 'A large proportion of students work.'), W('crucial', '/ˈkruːʃl/', 'then chốt', 'Sleep is crucial for memory.')],
  GT: [W('deadline', '/ˈdedlaɪn/', 'hạn chót', 'The deadline is Friday.'), W('schedule', '/ˈʃedjuːl/', 'lịch trình', 'Let me check my schedule.'), W('colleague', '/ˈkɒliːɡ/', 'đồng nghiệp', 'This is my colleague, Lan.'), W('available', '/əˈveɪləbl/', 'rảnh, sẵn có', 'Are you available at three?'), W('confirm', '/kənˈfɜːm/', 'xác nhận', 'Please confirm the meeting.'), W('feedback', '/ˈfiːdbæk/', 'phản hồi', 'Thank you for your feedback.')],
  KIDS: [W('elephant', '/ˈelɪfənt/', 'con voi', 'The elephant is big.'), W('banana', '/bəˈnɑːnə/', 'quả chuối', 'I like bananas.'), W('pencil', '/ˈpensl/', 'bút chì', 'This is my pencil.'), W('yellow', '/ˈjeləʊ/', 'màu vàng', 'The sun is yellow.'), W('rabbit', '/ˈræbɪt/', 'con thỏ', 'The rabbit can jump.'), W('mother', '/ˈmʌðə/', 'mẹ', 'I love my mother.')],
  KG: [W('cat', '/kæt/', 'con mèo', 'A black cat.'), W('dog', '/dɒɡ/', 'con chó', 'A happy dog.'), W('apple', '/ˈæpl/', 'quả táo', 'A red apple.'), W('ball', '/bɔːl/', 'quả bóng', 'Kick the ball.'), W('star', '/stɑː/', 'ngôi sao', 'A little star.'), W('fish', '/fɪʃ/', 'con cá', 'I see a fish.')],
};

const mc = (q, options, answer) => ({ type: 'mc', q, options, answer });
const essay = (q) => ({ type: 'essay', q });
const asg = (id, classId, title, due, minutes, listenText, questions) => ({ id, classId, title, due, minutes, listenText, audio: '', questions });

const ASSIGNMENTS = [
  asg('a1', 'c3', 'Listening: Đặt phòng khách sạn', '2026-12-19', 15, 'Good morning. I would like to book a double room for three nights, starting on Friday the eighteenth. My name is Harrison. Is breakfast included? Yes, breakfast is included in the price.', [mc('Khách muốn đặt loại phòng nào?', ['Single room', 'Double room', 'Family room'], 1), mc('Khách ở mấy đêm?', ['Hai đêm', 'Ba đêm', 'Bốn đêm'], 1), essay('Viết 2-3 câu tiếng Anh mô tả một khách sạn em muốn ở.')]),
  asg('a2', 'c1', 'Unit 4: So sánh hơn', '2026-12-18', 15, '', [mc('My village is ___ than the city.', ['quiet', 'quieter', 'quietest'], 1), mc('This street is ___ than that one.', ['more busy', 'busier', 'busyer'], 1), essay('Viết 3 câu so sánh khu phố của em với một nơi khác.')]),
  asg('a3', 'c2', 'Thì hiện tại đơn', '2026-12-21', 10, '', [mc('She ___ to work by bus.', ['go', 'goes', 'going'], 1), mc('___ you like coffee?', ['Do', 'Does', 'Are'], 0)]),
  asg('a4', 'c4', 'Email xác nhận lịch họp', '2026-12-20', 20, '', [essay('Viết email 60-80 từ xác nhận cuộc họp với đối tác vào 9 giờ sáng thứ Hai.')]),
  asg('a5', 'c5', 'Nghe và chọn con vật', '2026-12-18', 5, 'Look! It is a rabbit. The rabbit is white.', [mc('Bạn nghe thấy con vật nào?', ['Elephant 🐘', 'Rabbit 🐰', 'Fish 🐟'], 1)]),
  asg('a6', 'c6', 'Bé nghe và chọn hình', '2026-12-19', 5, 'I see a red apple.', [mc('Bé nghe thấy gì?', ['🍎 Apple', '⚽ Ball', '⭐ Star'], 0)]),
];

const lib = (id, program, type, title, note, say) => ({ id, program, type, title, note, say: say || '', url: '' });
const LIBRARY = [
  lib('l1', 'IELTS', 'Audio', 'Luyện nghe Section 1: Đặt phòng', 'Audio mẫu (giọng đọc trình duyệt)', 'Good morning. I would like to book a double room for three nights.'),
  lib('l2', 'IELTS', 'PDF', 'Đề thi thử Reading tháng 12', 'Đề 40 câu, 60 phút'),
  lib('l3', 'IELTS', 'Video', 'Bài giảng: Writing Task 1 mô tả biểu đồ', 'Ghi hình buổi 08/12'),
  lib('l4', 'GS', 'PDF', 'Đề cương ôn tập HK1 lớp 6', 'Unit 1 - 6'),
  lib('l5', 'GS', 'Video', 'Unit 4: Comparatives', 'Video bài giảng 18 phút'),
  lib('l6', 'MG', 'Tài liệu', 'Bảng 100 động từ thông dụng', 'Tài liệu tham khảo'),
  lib('l7', 'GT', 'Audio', 'Hội thoại hẹn lịch qua điện thoại', 'Audio mẫu (giọng đọc trình duyệt)', 'Hi, are you available on Tuesday afternoon? Yes, three o clock works for me.'),
  lib('l8', 'KIDS', 'Video', 'Bài hát: Colours Song', 'Xem cùng phụ huynh'),
  lib('l9', 'KG', 'Audio', 'Từ vựng con vật', 'Audio mẫu (giọng đọc trình duyệt)', 'Cat. Dog. Fish. Rabbit.'),
];

export const TEMPLATES = [
  { id: 't1', phase: 'Trước buổi học', title: 'Nhắc lịch học và link vào lớp', body: 'D.English kính chào {phuhuynh}. Học viên {hocvien} có buổi học lớp {lop} vào {ngay}, {gio} ({phong}). Link vào lớp: {link}. Nhờ gia đình nhắc học viên vào lớp trước 5 phút.' },
  { id: 't2', phase: 'Trong buổi học', title: 'Thông báo điểm danh', body: 'D.English thông báo: {hocvien} ({mahv}) được ghi nhận "{diemdanh}" tại buổi học ngày {homnay}, lớp {lop}.' },
  { id: 't3', phase: 'Sau buổi học', title: 'Gửi tài liệu và bài tập về nhà', body: 'D.English gửi {phuhuynh} tài liệu buổi học lớp {lop}: {drive}. Bài tập về nhà: "{baitap}", hạn nộp {han}. {hocvien} làm và nộp trên cổng học viên giúp cô nhé.' },
  { id: 't4', phase: 'Sau buổi học', title: 'Nhận xét buổi học', body: 'Nhận xét buổi học của {hocvien} (lớp {lop}): {nhanxet}' },
  { id: 't5', phase: 'Sau buổi học', title: 'Nhắc học phí', body: 'D.English kính gửi {phuhuynh}: học phí tháng 12 của {hocvien} ({mahv}) còn lại {conno}, hạn đóng {handong}. Nội dung chuyển khoản: {noidung}. Gia đình đã đóng vui lòng bỏ qua tin này. Trân trọng cảm ơn.' },
];

export function seed() {
  const { a, notes } = seedAttendance();
  payAll(a);
  return {
    ...extraSeed(), v: 2, classes: CLASSES, students: STUDENTS, attendance: a, notes, monthly: seedMonthly(),
    assignments: ASSIGNMENTS, library: LIBRARY, templates: TEMPLATES, sent: [],
    submissions: { 'a2|s3': { answers: { 0: 1, 1: 1, 2: 'My neighbourhood is quieter than the city centre. It is greener. The people are friendlier.' }, file: '', at: '2026-12-16', auto: '2/2', score: null, feedback: '' } },
    tasks: {}, words: {}, goals: {}, practice: {}, feeAbsent: true,
    bank: { bin: '970436', name: 'Vietcombank', account: '0000000000', holder: 'D ENGLISH TAI KHOAN MAU' },
    txns: [
      { id: 'tx1', date: '2026-12-16', amount: 550000, memo: 'DE KIDS 001 hoc phi T12', done: false },
      { id: 'tx2', date: '2026-12-16', amount: 480000, memo: 'DE GS 002 me chuyen', done: false },
      { id: 'tx3', date: '2026-12-15', amount: 750000, memo: 'chuyen tien hoc', done: false },
    ],
  };
}

export const memoFor = (s) => `${s.code.replace(/-/g, ' ')} T12`;

export function tuition(db, s) {
  const c = db.classes.find((x) => x.id === s.classId);
  const dates = monthDates(MONTH, c.days).filter((d) => !db.cancelled?.[`${c.id}|${d}`]);
  const mine = dates.map((d) => db.attendance[`${s.id}|${d}`]).filter(Boolean);
  const present = mine.filter((x) => x === 'present').length;
  const absent = mine.filter((x) => x === 'absent').length;
  const excused = mine.filter((x) => x === 'excused').length;
  const billable = present + (db.feeAbsent ? absent : 0);
  const free = s.status && s.status !== 'Đang học';
  const tuitionFee = free ? 0 : c.feeMode === 'course' ? c.courseFee : billable * c.rate;
  const extras = (db.extras || []).filter((x) => x.studentId === s.id);
  const extra = extras.reduce((n, x) => n + x.amount, 0);
  const total = tuitionFee + extra;
  const due = Math.max(0, total - s.paid);
  const status = total === 0 && s.paid === 0 ? 'none' : due === 0 ? 'paid' : s.dueDate < TODAY ? 'overdue' : 'soon';
  const rate = mine.length ? Math.round((present / mine.length) * 100) : 0;
  return { c, dates, present, absent, excused, billable, tuitionFee, extras, extra, total, due, status, rate, held: mine.length };
}

// Mã QR theo cấu trúc VietQR (EMVCo), tạo ngay trên trình duyệt.
const tlv = (id, v) => id + pad(v.length, 2) + v;
function crc16(s) {
  let c = 0xffff;
  for (let i = 0; i < s.length; i++) {
    c ^= s.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff;
  }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
export function vietqr(bank, amount, memo) {
  const acc = tlv('00', 'A000000727') + tlv('01', tlv('00', bank.bin) + tlv('01', bank.account)) + tlv('02', 'QRIBFTTA');
  const s = tlv('00', '01') + tlv('01', '12') + tlv('38', acc) + tlv('53', '704') + tlv('54', String(Math.round(amount))) + tlv('58', 'VN') + tlv('62', tlv('08', memo.slice(0, 25))) + '6304';
  return s + crc16(s);
}

const L = (id, name, phone, program, source, stage, owner, note, date) => ({ id, name, phone, program, source, stage, owner, note, date });
export const STAGES = ['Mới quan tâm', 'Đã liên hệ', 'Đã hẹn học thử', 'Đã ghi danh', 'Không đăng ký'];

function extraSeed() {
  const names = ['Chị Hoàng Minh Thư','Anh Vũ Đức Long','Chị Đỗ Khánh Ly','Phan Quốc Việt','Chị Trịnh Thu Trang','Anh Mai Văn Phú','Lý Thảo Vân','Chị Tạ Ngọc Hà','Anh Cao Minh Đức','Chị Đinh Lan Hương','Chu Hải Yến','Anh Lương Gia Bảo','Chị Kiều Thanh Tâm','Vương Tuấn Kiệt'];
  const progs = ['KIDS','GS','IELTS','GT','MG','KG'], sources = ['Facebook','Threads','Zalo','Giới thiệu','Website','Vãng lai'];
  return {
    leads: names.map((n, i) => L('ld' + i, n, `0900 100 ${pad(i + 1)}`, progs[i % 6], sources[(i * 5) % 6], STAGES[[0,0,1,2,1,0,2,3,4,1,0,2,3,1][i]], ['Trần Thị Diệu','Nguyễn Hà My'][i % 2], ['Muốn học buổi tối','Hỏi học phí và lịch','Con 8 tuổi, mới bắt đầu','Cần mục tiêu IELTS 6.0'][i % 4], `2026-12-${pad(16 - i, 2)}`)),
    requests: [
      { id: 'r1', kind: 'Hộp thư', from: 'Chị Lê Thu Hà', text: 'Cho chị xin chuyển Gia Hân sang học bù vào thứ Bảy tuần này.', date: '2026-12-16', done: false },
      { id: 'r2', kind: 'Câu hỏi', from: 'Trần Minh Khang', text: 'Cô ơi Writing Task 1 tối thiểu bao nhiêu từ ạ?', date: '2026-12-15', done: false },
      { id: 'r3', kind: 'Góp ý', from: 'Anh Phạm Quốc Huy', text: 'Mong trung tâm gửi lịch nghỉ Tết sớm.', date: '2026-12-14', done: false },
      { id: 'r4', kind: 'Cảm nhận', from: 'Chị Bùi Thanh Vân', text: 'Bé rất thích đi học, về nhà hay hát bài tiếng Anh.', date: '2026-12-12', done: true },
      { id: 'r5', kind: 'Bình luận', from: 'Lê Bảo Ngọc', text: 'Em nghe lại video Unit 4 dễ hiểu lắm ạ.', date: '2026-12-11', done: false },
    ],
    extras: [{ id: 'e1', studentId: 's1', title: 'Giáo trình Global Success', amount: 250000 }],
    cancelled: {}, log: [],
    folders: ['Đề thi', 'Bài giảng', 'File nghe'], trash: [],
    settings: {
      brand: { name: 'D.English', founder: 'Trần Thị Diệu', slogan: 'Học đúng gốc, nói tự tin', color: '#0369A1', phone: '', address: '' },
      report: { note: 'Gia đình vui lòng đóng học phí đúng hạn. D.English trân trọng cảm ơn.', showScores: true, showSessions: true },
      web: { published: false, template: 'sky' },
      rooms: ['Phòng 101', 'Phòng 102', 'Phòng 103', 'Phòng 201', 'Phòng 202', 'Online'],
      sources: ['Facebook', 'Threads', 'Zalo', 'Giới thiệu', 'Website', 'Vãng lai'],
      sales: ['Trần Thị Diệu', 'Nguyễn Hà My'],
      categories: ['Đồng phục', 'Giáo trình', 'Phí thi thử'],
      referral: { on: false, reward: 100000, note: 'Giảm vào học phí tháng kế tiếp khi bạn được giới thiệu ghi danh.' },
      admins: [{ name: 'Trần Thị Diệu', role: 'Chủ sở hữu' }],
      links: { zoom: '', google: '', youtube: '', zalooa: '' },
      fields: [], tax: { legal: '', code: '', address: '' },
    },
  };
}
