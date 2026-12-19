# Saola Hotels & Resorts – Synthetic Booking Dataset

Dữ liệu giả lập (synthetic data) cho portfolio Power BI. Thương hiệu và số liệu là hư cấu.

- 6 khách sạn: 3 resort (Da Nang, Phuket, Bali), 3 city hotel (Hanoi, Bangkok, Singapore)
- Ngày đến (arrival): 01/01/2023 – 30/11/2026. Dữ liệu chốt ngày 30/11/2026
- Tiền tệ: USD
- Fact_Plan có cả tháng 12/2026 để so sánh kế hoạch cả năm

## Cách import vào Power BI

Fact_Booking và Fact_RoomNight được tách theo năm (giới hạn kích thước upload).
Tải hai thư mục con về máy, dùng Get Data > Folder > Combine & Transform để gộp thành một bảng.
Fact_Booking tách theo năm của ArrivalDate, Fact_RoomNight theo năm của StayDate.

## Bảng

| File | Grain | Ghi chú |
|---|---|---|
| Fact_Booking | 1 dòng / booking | Gồm cả booking hủy và no-show |
| Fact_RoomNight | 1 dòng / đêm phòng đã ở | Chỉ booking Checked-Out. Dùng cho Revenue, Occupancy, ADR theo ngày ở |
| Fact_RoomInventory | 1 dòng / khách sạn / ngày | RoomsAvailable = TotalRooms − RoomsOutOfOrder |
| Fact_Plan | Tháng × khách sạn × kênh | Kế hoạch doanh thu và đêm phòng |
| Dim_Date | 1 dòng / ngày, 2022–2026 | Có cờ EUWinterHoliday, IsActualPeriod |
| Dim_Hotel, Dim_RoomType, Dim_Channel, Dim_Country, Dim_Guest | | |

## Quan hệ gợi ý

- Fact_RoomNight[StayDate] → Dim_Date[Date] (active)
- Fact_Booking[ArrivalDate] → Dim_Date[Date] (active); BookingDate, CancellationDate (inactive, dùng USERELATIONSHIP)
- Fact_RoomInventory[Date] → Dim_Date[Date]
- Fact_Plan[MonthStart] → Dim_Date[Date] (MonthStart là ngày 1 của tháng)
- HotelID, ChannelID, RoomTypeID, CountryCode, GuestID → các bảng Dim tương ứng

## Cột quan trọng

- Status: Checked-Out / Canceled / No-Show
- BookedRoomRevenue: giá trị đặt ban đầu (dùng tính Lost Revenue cho booking hủy)
- RoomRevenue, CommissionAmount, NetRoomRevenue: chỉ có giá trị khi Checked-Out
- CommissionRate trên Fact_Booking là tỷ lệ thực tế từng booking (OTA tăng 2 điểm % trong năm 2026); Dim_Channel là tỷ lệ chuẩn
- LeadTime: số ngày từ BookingDate đến ArrivalDate
- ReviewScore: thang 1–10, để trống nếu khách không đánh giá

## Công thức chuẩn

- Occupancy = Room Nights sold / Rooms Available
- ADR = Room Revenue / Room Nights sold
- RevPAR = Room Revenue / Rooms Available
- Net RevPAR = Net Room Revenue / Rooms Available
- Cancellation Rate = Booking hủy / Tổng booking (theo ArrivalDate)

## Câu chuyện cài sẵn (YTD T1–T11/2026 so với cùng kỳ 2025)

- Bookings +22%, Room Nights +5%, Room Revenue +6%, Net Room Revenue chỉ +3.5%
- Room Revenue vượt kế hoạch ~1.6%, Net Room Revenue trượt kế hoạch ~1.8%
- OTA chiếm 37% booking năm 2025 → 56% năm 2026. Tỷ lệ hủy OTA 29% → 43%; Direct ~9%
- OTA năm 2026: giá khuyến mãi thấp hơn ~10% và hoa hồng tăng 2 điểm %
- Booking OTA, đặt trước >90 ngày, không cọc: hủy ~47%
- Khách gia đình châu Âu: ~5% lượt ở nhưng ~16% tổng chi tiêu, ở trung bình ~6 đêm
- Khách châu Âu tăng mạnh vào kỳ nghỉ đông châu Âu (20/12–06/01 và 10–28/02), nhất là ở resort
- Khách nội địa tập trung nhận phòng thứ Sáu, thứ Bảy
- Saola City Bangkok đóng 40% phòng để sửa chữa ngoài kế hoạch tháng 6–7/2026: doanh thu giảm ~45% so với cùng kỳ, trượt kế hoạch mạnh, điểm đánh giá giảm
- Singapore có tuần sự kiện lớn giữa tháng 9 hằng năm
