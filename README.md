# HSE PMU LNG Nghi Sơn

Bản mã nguồn của Site điều hành HSE phía chủ đầu tư. Đây là bản sao từ Site đang chạy, không chứa dữ liệu trình duyệt của người dùng, hồ sơ gốc NSRP hay gói bản dịch.

## Chạy trên máy

```sh
python3 -m http.server 8000 --directory docs
```

Mở `http://localhost:8000`. Khi dùng dịch vụ lưu trữ tĩnh, chọn `docs` làm thư mục xuất bản. Trang trình bày là `trinh-bay.html`. Repo không thay đổi Site đang chạy và không tự triển khai.

## Nội dung

- `docs/`: HTML, CSS và JavaScript đã chạy được, bao gồm lưu đồ, biểu mẫu, sổ theo dõi và trình đọc PDF.
- `source/`: dữ liệu danh mục và mã dựng ban đầu. `docs/` là bản dùng để chạy và phát hành.
- Trong **Quy trình**, **PMU · Tiếng Việt** mở đúng bản dịch tham khảo trong thư viện công khai, không cần đăng nhập.
- Dữ liệu nhập được lưu theo trình duyệt. Dùng **Phiên làm việc** để chuyển bản sao JSON giữa các thiết bị; không commit bản sao dữ liệu công việc vào Git.

Nguồn xuất: bản Site v18, commit `872dc4bbabf41e0a4530239441f490f384e433ea` (07/12/2026).
