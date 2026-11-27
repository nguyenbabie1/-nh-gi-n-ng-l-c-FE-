# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** Đoàn Trung Nguyên
- **Lớp:**HN-K24-CNTT4
- **Link repository:**https://github.com/nguyenbabie1/-nh-gi-n-ng-l-c-FE-
- **Hệ điều hành (Windows/macOS):**WINDOW
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy mock API ở chế độ chậm: `npm run api:cham` (request có q bắt đầu bằng "ban" trễ 2,5 giây; các request khác trễ 0,1 giây).
2. Nhập từ khoá "ban" vào ô tìm kiếm -> request 1 (`q=ban`) được gửi đi (sẽ mất 2,5 giây để trả về).
3. Ngay sau đó (trước khi đủ 2,5 giây), xoá từ khoá hoặc đổi sang tìm "chuot" -> request 2 (`q=chuot`) được gửi đi và trả về sau 0,1 giây.
4. Chờ thêm ~2,5 giây để request 1 hoàn tất.
```

Kết quả hiển thị:

```text
Ô tìm kiếm và URL đang là "chuot", danh sách ban đầu hiển thị đúng các sản phẩm chuột, nhưng sau ~2,5 giây danh sách tự động bị ghi đè thành các sản phẩm chứa "ban" (bàn làm việc, bàn phím).
```

Kết quả đúng:

```text
Danh sách phải giữ nguyên kết quả của truy vấn mới nhất ("chuot"); response của request cũ ("ban") phải bị huỷ hoặc bỏ qua.
```

#### b) Vì sao hook hiển thị sai

Trong `src/ai/useProductSearch_ai.js`, `useEffect` không huỷ request cũ bằng `AbortController` và không có biến cờ `cancelled` trong hàm cleanup để bỏ qua response lỗi thời. Khi request sau trả về nhanh hơn request trước (race condition), request trước kết thúc muộn hơn vẫn gọi `setData` và `setTotal`, ghi đè kết quả mới nhất.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Phân tích lỗi race condition trong `useProductSearch_ai.js` và viết `useProductSearch.js` | Dùng `AbortController` + cờ `cancelled` trong cleanup của `useEffect` (`src/hooks/useProductSearch.js`) | Sửa | Bổ sung bỏ qua lỗi `ERR_CANCELED` khi abort và hỗ trợ hàm `refetch` để tải lại sau khi xoá | Chạy `npm run api:cham` + `npm run dev`, gõ `ban` rồi đổi nhanh sang `chuot`, danh sách không bị ghi đè bởi kết quả cũ |
| 2 | Thêm tìm kiếm, lọc danh mục/trạng thái, phân trang và đồng bộ URL trên `ProductListPage.jsx` | Dùng `useSearchParams` kết hợp debounce 300ms cho `q` và component `Pagination.jsx` (`src/pages/ProductListPage.jsx`) | Giữ và chỉnh sửa biên | Cần xử lý thêm `page=-3`, `page=999` và từ khoá chỉ có khoảng trắng để không gửi query lỗi | Chạy `npm run tu-kiem-tra` (3/3 pass), `npx vite build` thành công, kiểm tra URL khi F5 và Back/Forward giữ đúng bộ lọc |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: gọi `.trim()` trước khi đồng bộ lên URL và gửi API nên không tạo param `?q=%20%20`.
- `page` không hợp lệ (`page=-3`, `page=abc`): `parsePositivePage` chuẩn hoá về `1`.
- `page` vượt quá tổng số trang (`page=999`): tự động thay thế (`replace: true`) về trang cuối hợp lệ `totalPages`.
