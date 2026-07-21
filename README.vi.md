*Đọc bằng ngôn ngữ khác: [English](README.md) | [Tiếng Việt](README.vi.md).*

# ProjectHub

ProjectHub là một ứng dụng quản lý dự án và công việc trên Desktop, hoạt động theo mô hình Offline-First. Được thiết kế với mục tiêu phản hồi ngay lập tức (zero-latency) và bảo mật dữ liệu tuyệt đối, ProjectHub chạy 100% trên máy cá nhân mà không cần kết nối mạng hay đồng bộ đám mây.

## Chức năng chính

- **Kiến trúc Offline-First**: Toàn bộ dữ liệu được lưu cục bộ trên máy thông qua database nhúng. Bảo mật tuyệt đối, tốc độ xử lý tức thì.
- **Quản lý công việc (Task Management)**: Tổ chức công việc với giao diện dạng bảng Kanban, List hoặc Lịch (Calendar). Hỗ trợ phân cấp (sub-tasks), deadline và theo dõi mức độ ưu tiên.
- **Quản lý dự án & cột mốc (Milestone)**: Nhóm task vào từng dự án. Backend trực tiếp tính toán, tổng hợp và hiển thị phần trăm tiến độ theo thời gian thực.
- **Cơ sở tri thức (Knowledge Base)**: Tích hợp sẵn trình soạn thảo Markdown ngay trong ứng dụng để viết tài liệu và ghi chú dự án.
- **Hướng dẫn sử dụng (Interactive Guide)**: Tích hợp sẵn Trung tâm trợ giúp tĩnh và Tour hướng dẫn từng bước trực quan (`driver.js`), giúp người dùng mới dễ dàng làm quen.
- **Đính kèm File**: Cho phép đính kèm file tĩnh trực tiếp vào Task. Hệ thống chỉ lưu đường dẫn file thay vì lưu nhị phân, giúp database siêu nhẹ. Mở file bằng phần mềm mặc định của máy tính.
- **Thảo luận (Comments)**: Lưu trữ lịch sử ghi chú, quá trình làm việc của từng Task theo dòng thời gian.
- **Đóng gói dữ liệu (Data Portability)**: Nút Export thông minh, gom toàn bộ Project, Task, Note thành một file JSON duy nhất để lưu trữ/sao lưu.

## Công nghệ sử dụng (Tech Stack)

- **Frontend**: React 19, TypeScript
- **Styling**: Tailwind CSS v4 (Thiết kế custom nguyên bản, không phụ thuộc thư viện UI cồng kềnh)
- **Quản lý trạng thái (State Management)**: TanStack Query (React Query)
- **Desktop Framework**: Tauri v2
- **Backend (Core)**: Rust
- **Database**: SQLite (qua crate `rusqlite`)

## Ứng dụng thực tế (Use Cases)

- **Freelancer & Solo Developer**: Quản lý song song nhiều dự án cho khách hàng, lưu trữ tài liệu tham khảo và theo dõi tiến độ gọn gàng trong cùng một nơi.
- **Bảo mật dữ liệu (Privacy-Conscious)**: Xử lý các dự án cần ký NDA, dữ liệu nhạy cảm hoặc độc quyền mà không muốn đẩy lên Cloud của bên thứ ba.
- **Làm việc Offline**: Đảm bảo hiệu suất 100% ngay cả khi di chuyển trên máy bay, các cơ sở hạ tầng mạng bị hạn chế hoặc kết nối internet chập chờn.
- **Học thuật & Nghiên cứu**: Tổ chức cột mốc khóa luận, tạo lịch ghi chú theo ngày và đính kèm trực tiếp PDF tài liệu vào các task cần đọc.

## Hướng dẫn cài đặt

### Yêu cầu hệ thống
- [Node.js](https://nodejs.org/) (phiên bản v18 trở lên)
- [Rust](https://www.rust-lang.org/tools/install) (phiên bản 1.70 trở lên)
- Các công cụ build tương ứng với hệ điều hành (ví dụ: Visual Studio C++ Build Tools trên Windows).

### Môi trường phát triển

1. **Clone repository:**
   ```bash
   git clone <repository_url>
   cd ProjectHub
   ```

2. **Cài đặt thư viện frontend:**
   ```bash
   npm install
   ```

3. **Chạy server phát triển:**
   ```bash
   npm run tauri dev
   ```

### Đóng gói ứng dụng (Production Build)

Để biên dịch ứng dụng thành file chạy (.exe, .dmg, .AppImage) độc lập:

```bash
npm run tauri build
```

*File bộ cài và file chạy ứng dụng sẽ được tự động tạo trong thư mục `src-tauri/target/release/`.*
