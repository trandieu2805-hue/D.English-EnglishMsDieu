# D.English - mã nguồn ứng dụng mẫu

React 18 + Tailwind CSS 3 + Lucide Icons, đóng gói bằng esbuild.

    npm install
    node build.js      # tạo dist/D-English.html

- src/data.js     dữ liệu mẫu, tính học phí, mã VietQR
- src/ui.jsx      thành phần giao diện dùng chung
- src/ops.jsx     Hôm nay, lịch, báo cáo, điểm danh
- src/people.jsx  khóa học, học viên, chấm bài
- src/growth.jsx  thư viện, lead, hộp thư, Zalo, website
- src/money.jsx   thanh toán, công nợ, đối soát
- src/settings.jsx cài đặt
- src/admin.jsx   nhắc việc, tạo đề, tiến độ
- src/student.jsx Cổng Học viên & Phụ huynh
- src/invoice.jsx Phiếu báo học phí
- src/main.jsx    khung ứng dụng, chuyển vai trò, lưu dữ liệu

Dữ liệu lưu trong trình duyệt (localStorage). Chưa có máy chủ, đăng nhập hay phân quyền.
