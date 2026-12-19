# Saola Hotels – Data Model Design

Bản thiết kế semantic model (Power BI, Import mode) cho bộ dataset Saola Hotels & Resorts.
Nguồn: README, DAX_Measures.md, Data_Story_Notes.md và kết quả profile dữ liệu ngày 19/12/2026.

## 1. Kết quả profile dữ liệu

| Kiểm tra | Kết quả |
|---|---|
| Fact_Booking | 105.604 dòng, `BookingID` duy nhất |
| Fact_RoomNight | 241.147 dòng, `BookingID + StayDate` duy nhất, 0 BookingID mồ côi |
| Fact_RoomInventory | 8.580 dòng, `Date + HotelID` duy nhất (01/01/2023–30/11/2026) |
| Fact_Plan | 1.728 dòng, `MonthStart + HotelID + ChannelID` duy nhất |
| Dim_Guest | 87.311 dòng, `GuestID` duy nhất, 0 GuestID mồ côi trong Fact_Booking |
| Dim_Date | 01/01/2022–31/12/2026, đủ năm, bao trọn mọi cột ngày của các fact |
| Ngày trong Fact_Booking | BookingDate từ 2022-01-01, CancellationDate từ 2022-07-26, DepartureDate đến 2026-12-01; CancellationDate trống ở 84.265 dòng (= số booking không hủy) |
| Status | Checked-Out 82.731 · Canceled 21.339 · No-Show 1.534 |

Kết luận: khóa sạch, không cần sửa dữ liệu nguồn. Dùng được quan hệ 1-nhiều chuẩn.

## 2. Sơ đồ (star schema, 4 fact dùng chung dimension)

```mermaid
erDiagram
    Dim_Date ||--o{ Fact_RoomNight : "StayDate"
    Dim_Date ||--o{ Fact_Booking : "ArrivalDate (active)"
    Dim_Date ||..o{ Fact_Booking : "BookingDate, CancellationDate (inactive)"
    Dim_Date ||--o{ Fact_RoomInventory : "Date"
    Dim_Date ||--o{ Fact_Plan : "MonthStart"
    Dim_Hotel ||--o{ Fact_RoomNight : HotelID
    Dim_Hotel ||--o{ Fact_Booking : HotelID
    Dim_Hotel ||--o{ Fact_RoomInventory : HotelID
    Dim_Hotel ||--o{ Fact_Plan : HotelID
    Dim_Channel ||--o{ Fact_RoomNight : ChannelID
    Dim_Channel ||--o{ Fact_Booking : ChannelID
    Dim_Channel ||--o{ Fact_Plan : ChannelID
    Dim_RoomType ||--o{ Fact_RoomNight : RoomTypeID
    Dim_RoomType ||--o{ Fact_Booking : RoomTypeID
    Dim_Country ||--o{ Fact_RoomNight : CountryCode
    Dim_Country ||--o{ Fact_Booking : CountryCode
    Dim_GuestSegment ||--o{ Fact_RoomNight : GuestSegment
    Dim_GuestSegment ||--o{ Fact_Booking : GuestSegment
    Dim_Guest ||--o{ Fact_Booking : GuestID
```

Bus matrix (fact nào cắt được theo dimension nào):

| | Date | Hotel | Channel | RoomType | Country | GuestSegment | Guest |
|---|---|---|---|---|---|---|---|
| Fact_RoomNight (stay) | StayDate | ✓ | ✓ | ✓ | ✓ | ✓ | – |
| Fact_Booking (arrival) | Arrival / Booking* / Cancel* | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Fact_RoomInventory | Date | ✓ | – | – | – | – | – |
| Fact_Plan (tháng) | MonthStart | ✓ | ✓ | – | – | – | – |

\* inactive, dùng qua `USERELATIONSHIP`.

## 3. Bảng

| Bảng | Vai trò | Grain (1 dòng =) | Nguồn Power Query |
|---|---|---|---|
| Fact_Booking | Fact giao dịch | 1 booking (mọi trạng thái) | Folder `Fact_Booking\` → Combine |
| Fact_RoomNight | Fact giao dịch | 1 đêm phòng đã ở (chỉ Checked-Out) | Folder `Fact_RoomNight\` → Combine |
| Fact_RoomInventory | Fact snapshot hằng ngày | 1 khách sạn × 1 ngày | CSV |
| Fact_Plan | Fact kế hoạch | 1 tháng × khách sạn × kênh | CSV |
| Dim_Date | Date table (Mark as date table) | 1 ngày | CSV |
| Dim_Hotel | Dimension | 1 khách sạn | CSV |
| Dim_Channel | Dimension | 1 kênh | CSV |
| Dim_RoomType | Dimension | 1 loại phòng | CSV |
| Dim_Country | Dimension | 1 quốc tịch | CSV |
| Dim_GuestSegment | Dimension (**mới**) | 1 nhóm khách (5 dòng) | Distinct `GuestSegment` từ Fact_Booking |
| Dim_Guest | Dimension | 1 khách | CSV |
| _Measures | Bảng chứa measure | – | Bảng rỗng |
| Time Comparison | Calculation group | – | – |

Đường dẫn thư mục để trong **1 tham số Power Query `DataFolder`**, mọi query dùng lại. Đổi máy chỉ cần sửa tham số.

## 4. Quan hệ

Tất cả là 1-nhiều, lọc một chiều (dimension → fact), khóa cùng kiểu dữ liệu.

| Fact[cột] | → Dimension[cột] | Active |
|---|---|---|
| Fact_RoomNight[StayDate] | Dim_Date[Date] | ✓ |
| Fact_Booking[ArrivalDate] | Dim_Date[Date] | ✓ |
| Fact_Booking[BookingDate] | Dim_Date[Date] | inactive |
| Fact_Booking[CancellationDate] | Dim_Date[Date] | inactive |
| Fact_RoomInventory[Date] | Dim_Date[Date] | ✓ |
| Fact_Plan[MonthStart] | Dim_Date[Date] | ✓ |
| HotelID (4 fact) | Dim_Hotel[HotelID] | ✓ |
| ChannelID (Booking, RoomNight, Plan) | Dim_Channel[ChannelID] | ✓ |
| RoomTypeID (Booking, RoomNight) | Dim_RoomType[RoomTypeID] | ✓ |
| CountryCode (Booking, RoomNight) | Dim_Country[CountryCode] | ✓ |
| GuestSegment (Booking, RoomNight) | Dim_GuestSegment[GuestSegment] | ✓ |
| Fact_Booking[GuestID] | Dim_Guest[GuestID] | ✓ |

Cố ý **không** tạo:

- **Fact_RoomNight → Fact_Booking** (fact-to-fact). Hai fact đã gặp nhau qua các dimension chung; `BookingID` để ẩn, chỉ dùng drill-through.
- **Dim_Hotel[CountryCode] / Dim_Guest[CountryCode] → Dim_Country**: tạo snowflake và đường lọc mơ hồ (quốc gia khách sạn ≠ quốc tịch khách). Hai cột này giữ lại, ẩn khóa.
- **DepartureDate → Dim_Date**: chưa có measure nào cần.
- Quan hệ hai chiều hoặc nhiều-nhiều: không cần ở đâu cả.

## 5. Cột: kiểu dữ liệu và thuộc tính

| Quy tắc | Áp dụng |
|---|---|
| ID dạng text | BookingID, HotelID, ChannelID, RoomTypeID, GuestID, CountryCode → Text |
| Ngày | Date (không có giờ) |
| Tiền | Fixed Decimal (Currency), format `$#,0` |
| Tỷ lệ | CommissionRate, PriceIndex → Decimal, format `0.0%` / `0.00` |
| Số nguyên | Nights, Adults, Children, LeadTime, PlanRoomNights, RoomsAvailable… → Whole number |
| Ẩn khóa ngoại | Mọi cột ID/ngày khóa trong fact; người dùng lọc bằng cột của dimension |
| Ẩn cột chỉ để tổng hợp | Các cột tiền/đêm trong fact (dùng qua measure). `ADR`, `CommissionRate` trong Fact_Booking là tỷ lệ, không cộng được → ẩn, Summarize = None |
| Summarize = None | Year, MonthNo, WeekdayNo, ISOWeek, các cờ 0/1, Latitude, Longitude, Dim_Hotel[TotalRooms], PriceIndex, Dim_Channel[CommissionRate], ReviewScore |
| Sort by | MonthName → MonthNo · WeekdayName → WeekdayNo · YearMonth → MonthStart · Lead Time Band → Lead Time Band Sort |
| Data category | Latitude/Longitude, City, Country (Dim_Hotel), CountryName (Dim_Country) |
| Ẩn cờ kỹ thuật | Dim_Date[IsActualPeriod] (measure dùng, người dùng không cần) |

Cột tính thêm, làm trong **Power Query** (không dùng DAX calculated column):

| Bảng | Cột | Logic |
|---|---|---|
| Fact_Booking | Lead Time Band, Lead Time Band Sort | 0–7 / 8–30 / 31–90 / 90+ ngày |
| Fact_Booking | Guest Group | Family + Region = Europe → "European Family"; Family khác → "Family, other markets"; còn lại = GuestSegment. Cần merge Dim_Country[Region] trong PQ |

## 6. Hierarchy

| Bảng | Hierarchy |
|---|---|
| Dim_Date | Year → Quarter → MonthName → Date |
| Dim_Hotel | HotelType → Country → HotelName |
| Dim_Channel | ChannelGroup → ChannelName |
| Dim_Country | Region → CountryName |

## 7. Measures và time intelligence

- Toàn bộ measure trong `DAX_Measures.md`, đặt trong bảng `_Measures`, display folder: `Revenue`, `Bookings`, `Guests`, `Plan`, `Labels`.
- Mỗi measure có format string và description.
- **Calculation group `Time Comparison`** (Current, PY, YoY Δ, YoY %, PM, MoM %, YTD, YTD PY, YTD YoY %) thay cho việc viết measure PY/YoY cho từng KPI.
- Hai quy tắc ngày: revenue / room nights / occupancy theo **stay date** (Fact_RoomNight); bookings / hủy / khách theo **arrival date** (Fact_Booking).

## 8. Cài đặt cấp model

- Tắt Auto date/time.
- Discourage implicit measures (bắt buộc khi có calculation group).
- Không cần RLS (chưa có yêu cầu phân quyền).

## 9. Lưu ý về DAX_Measures.md

1. **Occupancy theo kênh / loại phòng / quốc gia sẽ sai.** `Rooms Available` chỉ lọc theo Date và Hotel. Đặt Occupancy hoặc RevPAR cạnh slicer kênh thì tử số bị lọc, mẫu số thì không, nên ra con số không có nghĩa. Đề xuất: trả về BLANK khi các dimension đó đang bị lọc (`ISCROSSFILTERED`).
2. **Plan theo tháng** chỉ hiện khi bộ lọc ngày chứa ngày mùng 1. Ở mức ngày hoặc tuần, plan sẽ trống hoặc dồn hết vào ngày 1. Chỉ nên hiển thị plan ở mức tháng trở lên.
3. **`Guest Spend`** lấy RoomRevenue từ Fact_Booking (theo arrival date), nên lệch nhẹ so với `[Room Revenue]` (theo stay date). Đây là thiết kế có chủ đích, chỉ cần ghi vào description.

## 10. Quyết định và câu hỏi mở

1. **Đặt tên:** giữ `Dim_` / `Fact_` (đã chốt 19/12/2026), để khớp README và DAX_Measures.md.
2. **Doanh thu theo hạng thành viên (LoyaltyTier):** Fact_RoomNight không có GuestID, nên doanh thu theo stay date không cắt được theo Dim_Guest. Nếu cần, thêm GuestID vào Fact_RoomNight bằng merge trong Power Query (chi phí thấp). Hiện chưa làm.
3. **Chặn Occupancy/RevPAR khi lọc theo kênh, loại phòng, quốc gia** (mục 9.1): đã quyết định giữ nguyên (19/12/2026). Measure giữ đúng như DAX_Measures.md; người làm báo cáo cần tránh đặt Occupancy/RevPAR cạnh các slicer đó.

## 11. Trạng thái triển khai (19/12/2026)

Đã dựng trong `hotels-booking.pbix` đang mở trên Power BI Desktop:

- Tham số `DataFolder`, 11 bảng Import, `_Measures`, calculation group `Time Comparison` (cột `Comparison`, 9 item, sắp xếp theo Ordinal).
- 20 quan hệ (18 active, 2 inactive), đều 1-nhiều, lọc một chiều. Dim_Date đã đánh dấu là date table.
- 49 measure, đều có format string, description và display folder (Revenue, Bookings, Guests, Plan, Labels). Không measure nào lỗi.
- 4 hierarchy, 5 cột sort-by. Đã bật Discourage implicit measures, tắt Auto date/time.
- Variable trong DAX dùng tiền tố `_` (`_current`, `_previous`, `_planToDate`); logic giữ đúng như DAX_Measures.md.

Kiểm thử:

| Kiểm tra | Kết quả |
|---|---|
| Số dòng sau refresh | Khớp profile ở mục 1, cả 11 bảng |
| Dòng fact không khớp dimension | 0, trên cả 20 quan hệ |
| KPI T1–T11/2026 so với bảng giá trị kỳ vọng trong DAX_Measures.md | Khớp: Net Room Revenue $13.75M (+3.5%), Room Revenue $15.40M (+6.2%), vs Plan −1.8% / +1.6%, Occupancy 68.0% (+4.5 pts), ADR $253.14 (+0.8%), RevPAR $172.22 (+7.9%), Bookings 29.834 (+22.0%), Cancellation 28.7% (+11.2 pts), Completed Stays 20.836 (+5.1%), Repeat 17.5% (−1.3 pts), ALOS 2.90 (−0.3%) |
| Lệch nhẹ so với tài liệu | Revenue Lost +94.5% (tài liệu ghi +94.7%), Commission +34.7% (+35.2%), Direct Share −10.5 pts (−10.6). Đã tính độc lập trực tiếp trên cột dữ liệu gốc và ra đúng số của model, nên phần lệch nằm ở bảng giá trị kỳ vọng trong tài liệu |
