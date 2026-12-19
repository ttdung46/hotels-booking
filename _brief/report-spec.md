# Report Spec – Saola Hotels & Resorts

## Report identity
- Report name: Saola Hotels & Resorts – Performance
- Semantic model: `hotels-booking` (model đã dựng, file .pbix trong thư mục dự án)
- Audience: ban điều hành chuỗi khách sạn (executives)
- Primary purpose: theo dõi kết quả YTD so với cùng kỳ và kế hoạch; giải thích vì sao doanh thu thuần tăng chậm hơn booking
- Delivery target: chỉ PBIP local, chưa publish lên Fabric

## Semantic model binding
- Entry mode: Local Model
- Model name: hotels-booking
- connectionString: byPath `../hotels-booking.SemanticModel` (sau khi lưu thành PBIP)

## User decisions and constraints
- Scope: 3 trang theo `Executive Overview mockup.html`: Executive Overview, Channels & Cancellations, Guest Insights
- Page count: 3
- Interactivity: thanh điều hướng bên trái gồm 3 nút chuyển trang (PageNavigation), nút của trang hiện tại được tô sáng. Slicer trên đầu mỗi trang: Year, Period, Hotel, cộng Channel (2 trang đầu) hoặc Region (Guest Insights). Không có drillthrough, không có bookmark
- Design direction: bám sát mockup. Dùng theme `Saola_Seafoam_Theme.json` có sẵn
- Publishing: không
- Tooling: powerbi-report-author CLI 0.4.0, Node, Power BI Desktop, modeling MCP: đều sẵn sàng
- Model edit permissions: được thêm measure hiển thị (danh sách ở mục Model requirements); được đổi format string của 4 measure %
- Accessibility: alt text cho mọi chart; độ tương phản chữ/nền đạt WCAG AA (chữ trắng trên navy #002F6C, chữ #0F1E33 trên nền trắng)
- Data caveats: dữ liệu thực tế đến 30/11/2026. Ô Key Insight là text tĩnh, viết cho bối cảnh 2026 YTD

## Narrative
- Core story: booking tăng 22% nhưng doanh thu thuần chỉ tăng 3,5%, vì OTA chiếm tỷ trọng lớn hơn, hủy nhiều hơn và hoa hồng cao hơn
- Audience promise: mỗi trang trả lời một câu hỏi trong 10 giây đầu nhìn vào
- Key questions answered:
  1. Kết quả tổng thể so với năm trước và kế hoạch? (Executive Overview)
  2. Kênh nào gây hủy và làm mất biên lợi nhuận? (Channels & Cancellations)
  3. Nhóm khách nào đáng giá nhất và đến vào lúc nào? (Guest Insights)

## Design identity
- Tone: "Hospitality Navy" – điềm tĩnh, cao cấp, mật độ vừa phải
- Signature: thanh điều hướng navy bên trái kèm logo SAOLA. Giá trị KPI dùng font serif (Georgia thay cho DM Serif Display). Biến động hiển thị bằng ▲/▼ cùng màu chữ, không xanh/đỏ

## Page plan
1. **Executive Overview** (landing)
   - Archetype: Executive Summary, variant B (KPI strip + trend/ranking + mix/insight)
   - Visuals: 6 thẻ KPI; combo chart cột tháng (2026, 2025) và đường Plan; bảng Hotel performance; thanh 100% Booking mix theo nhóm kênh; bảng nhỏ Cancel rate PY → năm nay; ô Key Insight
   - Slicers: Year, Period, Hotel, Channel
2. **Channels & Cancellations**
   - Archetype: Comparative Benchmark, variant A
   - Visuals: 6 thẻ KPI; cột cụm tỷ lệ hủy theo kênh (PY vs năm nay); matrix heatmap tỷ lệ hủy theo Lead Time Band × DepositType; bảng Channel economics; ô Key Insight
   - Slicers: Year, Period, Hotel, Channel
3. **Guest Insights**
   - Archetype: Analytical Canvas, variant A
   - Visuals: 6 thẻ KPI; combo chart tỷ lệ khách châu Âu ở resort theo tháng (đường 2026/2025, cột nền tô kỳ nghỉ đông châu Âu); bảng Top 8 source markets có data bar; bảng Guest segments; ô Key Insight
   - Slicers: Year, Period, Hotel, Region

## Design system summary
- Theme: `Saola_Seafoam_Theme.json` (navy #002F6C, blue #104C97, seafoam #39B2B4, nền trang #F4F6F9, thẻ trắng bo góc 10)
- Color semantics: năm hiện tại = #104C97; năm trước = #C9D6E8; kế hoạch = #23898B nét đứt. Nhóm kênh: OTA #39B2B4, Direct #104C97, Corporate #5E86BA, Travel Agent #C9D6E8
- Typography: Georgia cho tiêu đề trang và giá trị KPI; Segoe UI cho phần còn lại (thay cho Inter)
- Layout: canvas 1920×1080 (mockup 1280×720 phóng 1,5 lần theo yêu cầu); nav rail 300px; lề 30px; khoảng cách 18px. Cỡ chữ cũng nhân khoảng 1,5 lần (tiêu đề 36, giá trị KPI 36, chữ phụ 15)
- Accessibility: alt text dạng "tiêu đề + xu hướng"; ▲/▼ đi kèm số nên không phụ thuộc vào màu

## Model requirements
- Existing measures: toàn bộ 49 measure hiện có
- Đổi format string sang `▲ 0.0%;▼ 0.0%;0.0%` (giá trị vẫn là số): Net Room Revenue YoY %, Room Revenue vs Plan %, Net Room Revenue vs Plan %
- New measures (folder `KPI Context`), mỗi measure là `CALCULATE ( [Base], 'Time Comparison'[Comparison] = "<item>" )`; biến động điểm % nhân 100:
  - Executive: Net Room Revenue PY, Room Revenue YoY %, Occupancy PY, Occupancy YoY pts, ADR YoY %, ADR PY, RevPAR YoY %, RevPAR PY, Bookings YoY %
  - Channels: Cancellation Rate PY, Cancellation Rate YoY pts, Revenue Lost YoY %, Revenue Lost PY, Commission Cost YoY %, Direct Booking Share PY, Direct Booking Share YoY pts, Avg Lead Time PY, Avg Lead Time YoY days
  - Guests: Completed Stays YoY %, Repeat Guest PY, Repeat Guest YoY pts, Avg Length of Stay PY, Avg Length of Stay YoY %, Spend per Stay YoY %, Ancillary Revenue YoY %, Avg Review Score PY, Europe Share of Room Nights PY, Room Night Share YoY %, EU Winter Holiday Band (= 0,6 nếu tháng có ngày nghỉ đông châu Âu, dùng làm cột nền)
- Calculated columns / relationships: không cần thêm

## Canonical design contract

```yaml
Design Brief:
  generated_by: powerbi-report-cli
  contract_version: 1
  mode: greenfield
  design_identity:
    tone: "Hospitality Navy: navy rail, white rounded cards on #F4F6F9, calm mid density"
    signature: "Navy left navigation rail with SAOLA wordmark; serif (Georgia) KPI values; deltas shown as ▲/▼ in text color"
  archetype: Executive Summary
  navigation_model: buttons
  color_map:
    - { measure: "_Measures[Net Room Revenue]", color: "#104C97", tint: "#E3E9F2" }
    - { measure: "_Measures[Net Room Revenue PY]", color: "#C9D6E8", tint: "#EEF3F9" }
    - { measure: "_Measures[Plan Net Room Revenue]", color: "#23898B", tint: "#E3F4F4" }
    - { measure: "_Measures[Cancellation Rate]", color: "#104C97", tint: "#E3E9F2" }
    - { measure: "_Measures[Cancellation Rate PY]", color: "#C9D6E8", tint: "#EEF3F9" }
    - { measure: "_Measures[Europe Share of Room Nights]", color: "#104C97", tint: "#E3E9F2" }
    - { measure: "_Measures[Europe Share of Room Nights PY]", color: "#8FA6C6", tint: "#EEF3F9" }
    - { measure: "_Measures[EU Winter Holiday Band]", color: "#EDF0F5", tint: "#F4F6F9" }
    - { measure: "_Measures[Room Night Share]", color: "#39B2B4", tint: "#E3F4F4" }
  shared_chrome:   # identical on every page; px = mockup coordinates × 1.5 (1920×1080) and override grid snap
    - { id: nav_bg, kind: shape, px: [0, 0, 300, 1080], fill: "#002F6C" }
    - { id: logo, kind: textbox, px: [30, 30, 255, 75], text: "SAOLA / HOTELS & RESORTS", font: "Georgia 20 white; subline Segoe UI 9 #39B2B4" }
    - { id: nav_label, kind: textbox, px: [30, 126, 240, 27], text: "REPORTS", font: "Segoe UI Semibold 10 #8FA6C6" }
    - { id: nav_exec, kind: actionButton, px: [24, 161, 252, 66], label: "Executive Overview", action: PageNavigation, target: "Executive Overview" }
    - { id: nav_channels, kind: actionButton, px: [24, 239, 252, 66], label: "Channels & Cancellations", action: PageNavigation, target: "Channels & Cancellations" }
    - { id: nav_guests, kind: actionButton, px: [24, 317, 252, 66], label: "Guest Insights", action: PageNavigation, target: "Guest Insights" }
    - { id: data_as_of, kind: cardVisual, px: [30, 975, 255, 30], field_bindings: "_Measures[Data As Of Label]", note: "no border/background, Segoe UI 11 #A9BBD4" }
    - { id: usd_note, kind: textbox, px: [30, 1008, 255, 30], text: "All values in USD", font: "Segoe UI 11 #A9BBD4" }
  pages:
    - name: Executive Overview
      role: landing
      archetype: Executive
      layout_variant: B
      variant_rationale: "Six headline KPIs need a full strip; the monthly trend and hotel ranking are equal-weight evidence, so they split the middle band."
      navigation:
        - { element: button, action: PageNavigation, target: "Channels & Cancellations", label: "Channels & Cancellations" }
        - { element: button, action: PageNavigation, target: "Guest Insights", label: "Guest Insights" }
      page_background: "#F4F6F9"
      layout_summary: "Nav rail left; title + 4 slicers on top; 6 KPI cards; trend (left) and hotel table (right); booking mix (left) and navy insight panel (right)."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 30, gutter: 18, snap: 6 }
        grid:
          columns: 12
          rows: 12
          regions:
            nav_rail: [1, 1, 3, 13]
            header:   [3, 1, 9, 2]
            filters:  [9, 1, 13, 2]
            kpis:     [3, 2, 13, 4]
            trend:    [3, 4, 8, 10]
            ranking:  [8, 4, 13, 10]
            mix:      [3, 10, 8, 13]
            insight:  [8, 10, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, px: [330, 24, 840, 51], text: "Executive Overview", font: "Georgia 26 #0F1E33" }
          - { id: page_subtitle, region: header, kind: textbox, px: [330, 75, 840, 27], text: "Year to date, Jan–Nov 2026, compared with 2025 and plan", font: "Segoe UI 12 #5A6577" }
          - { id: year_slicer, region: filters, kind: slicer, px: [1230, 35, 156, 51], field_bindings: "Dim_Date[Year]", slicer_type: dropdown, default: 2026, slot: 1, of: 4 }
          - { id: period_slicer, region: filters, kind: slicer, px: [1398, 35, 165, 51], field_bindings: "Time Comparison[Comparison]", slicer_type: dropdown, items: [Current, YTD], default: YTD, single_select: true, slot: 2, of: 4 }
          - { id: hotel_slicer, region: filters, kind: slicer, px: [1575, 35, 140, 51], field_bindings: "Dim_Hotel[HotelName]", slicer_type: dropdown, slot: 3, of: 4 }
          - { id: channel_slicer, region: filters, kind: slicer, px: [1725, 35, 165, 51], field_bindings: "Dim_Channel[ChannelGroup]", slicer_type: dropdown, slot: 4, of: 4 }
          - { id: kpi_net_rev, region: kpis, kind: cardVisual, px: [330, 113, 248, 161], purpose: "Net room revenue YTD and gap to PY/plan", field_bindings: { value: "_Measures[Net Room Revenue]", ref1: "_Measures[Net Room Revenue YoY %] as 'vs PY'", ref2: "_Measures[Net Room Revenue vs Plan %] as 'vs Plan'" }, color_strategy: none, slot: 1, of: 6 }
          - { id: kpi_room_rev, region: kpis, kind: cardVisual, px: [593, 113, 248, 161], purpose: "Gross room revenue vs PY/plan", field_bindings: { value: "_Measures[Room Revenue]", ref1: "_Measures[Room Revenue YoY %] as 'vs PY'", ref2: "_Measures[Room Revenue vs Plan %] as 'vs Plan'" }, color_strategy: none, slot: 2, of: 6 }
          - { id: kpi_occupancy, region: kpis, kind: cardVisual, px: [855, 113, 248, 161], purpose: "Occupancy and change in points", field_bindings: { value: "_Measures[Occupancy %]", ref1: "_Measures[Occupancy YoY pts] as 'vs PY'", ref2: "_Measures[Occupancy PY] as 'PY'" }, color_strategy: none, slot: 3, of: 6 }
          - { id: kpi_adr, region: kpis, kind: cardVisual, px: [1118, 113, 248, 161], purpose: "ADR vs PY", field_bindings: { value: "_Measures[ADR]", ref1: "_Measures[ADR YoY %] as 'vs PY'", ref2: "_Measures[ADR PY] as 'PY'" }, color_strategy: none, slot: 4, of: 6 }
          - { id: kpi_revpar, region: kpis, kind: cardVisual, px: [1380, 113, 248, 161], purpose: "RevPAR vs PY", field_bindings: { value: "_Measures[RevPAR]", ref1: "_Measures[RevPAR YoY %] as 'vs PY'", ref2: "_Measures[RevPAR PY] as 'PY'" }, color_strategy: none, slot: 5, of: 6 }
          - { id: kpi_bookings, region: kpis, kind: cardVisual, px: [1643, 113, 248, 161], purpose: "Booking volume and cancel rate", field_bindings: { value: "_Measures[Bookings]", ref1: "_Measures[Bookings YoY %] as 'vs PY'", ref2: "_Measures[Cancellation Rate] as 'Cancel rate'" }, color_strategy: none, slot: 6, of: 6 }
          - { id: net_rev_trend, region: trend, kind: lineClusteredColumnComboChart, px: [330, 291, 870, 495], title: "Net Room Revenue by month", purpose: "Which months are ahead/behind last year and plan?", field_bindings: { Category: "Dim_Date[MonthName]", ColumnY: ["_Measures[Net Room Revenue]", "_Measures[Net Room Revenue PY]"], LineY: "_Measures[Plan Net Room Revenue]" }, sort_policy: natural_order, color_strategy: measure_match, interactions: { period_slicer: none } }
          - { id: hotel_table, region: ranking, kind: tableEx, px: [1218, 291, 672, 495], title: "Hotel performance", purpose: "Which hotels drive or drag the result?", field_bindings: ["Dim_Hotel[HotelName] as 'Hotel'", "_Measures[Net Room Revenue] as 'Net Rev'", "_Measures[Net Room Revenue YoY %] as 'vs PY'", "_Measures[Net Room Revenue vs Plan %] as 'vs Plan'", "_Measures[Occupancy %] as 'Occ'", "_Measures[RevPAR]"], sort_policy: value_desc, totals: true, color_strategy: none }
          - { id: booking_mix, region: mix, kind: hundredPercentStackedBarChart, px: [330, 804, 615, 252], title: "Booking mix by channel", purpose: "How has the channel mix shifted vs last year?", field_bindings: { Category: "Time Comparison[Comparison]", Series: "Dim_Channel[ChannelGroup]", Y: "_Measures[Bookings]" }, visual_filter: "Time Comparison[Comparison] in {PY, Current}", sort_policy: natural_order, color_strategy: semantic, subtitle: "Share of bookings by arrival date" }
          - { id: cancel_shift, region: mix, kind: tableEx, px: [954, 804, 246, 252], title: "Cancel rate PY → now", purpose: "Which channel's cancel rate moved most?", field_bindings: ["Dim_Channel[ChannelGroup]", "_Measures[Cancellation Rate PY] as 'PY'", "_Measures[Cancellation Rate] as 'Now'"], sort_policy: value_desc, color_strategy: none }
          - { id: key_insight, region: insight, kind: textbox, px: [1218, 804, 672, 252], background: "#002F6C", text: "KEY INSIGHT | Bookings grew 22%, but net revenue grew only 3.5%. | OTA share jumped from 38% to 56%. These bookings cancel more, sell at promo rates and pay higher commission. Room revenue beats plan, net revenue misses it.", insight_basis: "Contrast of Bookings YoY % (+22%) vs Net Room Revenue YoY % (+3.5%) and OTA share shift; not shown as a single number elsewhere", font: "label Segoe UI Semibold 10 #39B2B4; headline Georgia 18 white; body Segoe UI 11 #C9D6E8" }
        space_audit:
          content_cell_count: 110
          placed_cell_count: 110
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: trend, pct_of_content: 27 }
          balance_rationale: "Trend and hotel ranking share the middle band equally; mix and insight fill the bottom band; nav rail and header are reserved."
    - name: Channels & Cancellations
      role: detail
      archetype: Comparative
      layout_variant: A
      variant_rationale: "The page compares four channel groups on cancellation and economics, so a side-by-side chart + driver heatmap leads, with the economics table below."
      navigation:
        - { element: button, action: PageNavigation, target: "Executive Overview", label: "Executive Overview" }
        - { element: button, action: PageNavigation, target: "Guest Insights", label: "Guest Insights" }
      page_background: "#F4F6F9"
      layout_summary: "Same chrome; 6 KPI cards; cancel-rate column chart (left) and lead-time × deposit heatmap (right); channel economics table (left) and insight panel (right)."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 30, gutter: 18, snap: 6 }
        grid:
          columns: 12
          rows: 12
          regions:
            nav_rail: [1, 1, 3, 13]
            header:   [3, 1, 9, 2]
            filters:  [9, 1, 13, 2]
            kpis:     [3, 2, 13, 4]
            compare:  [3, 4, 8, 9]
            drivers:  [8, 4, 13, 9]
            detail:   [3, 9, 8, 13]
            insight:  [8, 9, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, px: [330, 24, 840, 51], text: "Channels & Cancellations", font: "Georgia 26 #0F1E33" }
          - { id: page_subtitle, region: header, kind: textbox, px: [330, 75, 840, 27], text: "Bookings by arrival date, Jan–Nov 2026, compared with 2025", font: "Segoe UI 12 #5A6577" }
          - { id: year_slicer, region: filters, kind: slicer, px: [1230, 35, 156, 51], field_bindings: "Dim_Date[Year]", slicer_type: dropdown, default: 2026, slot: 1, of: 4 }
          - { id: period_slicer, region: filters, kind: slicer, px: [1398, 35, 165, 51], field_bindings: "Time Comparison[Comparison]", slicer_type: dropdown, items: [Current, YTD], default: YTD, single_select: true, slot: 2, of: 4 }
          - { id: hotel_slicer, region: filters, kind: slicer, px: [1575, 35, 140, 51], field_bindings: "Dim_Hotel[HotelName]", slicer_type: dropdown, slot: 3, of: 4 }
          - { id: channel_slicer, region: filters, kind: slicer, px: [1725, 35, 165, 51], field_bindings: "Dim_Channel[ChannelGroup]", slicer_type: dropdown, slot: 4, of: 4 }
          - { id: kpi_bookings, region: kpis, kind: cardVisual, px: [330, 113, 248, 159], purpose: "Booking volume", field_bindings: { value: "_Measures[Bookings]", ref1: "_Measures[Bookings YoY %] as 'vs PY'", ref2: "_Measures[Canceled Bookings] as 'Canceled'" }, color_strategy: none, slot: 1, of: 6 }
          - { id: kpi_cancel, region: kpis, kind: cardVisual, px: [593, 113, 248, 159], purpose: "Cancellation rate change", field_bindings: { value: "_Measures[Cancellation Rate]", ref1: "_Measures[Cancellation Rate YoY pts] as 'vs PY'", ref2: "_Measures[Cancellation Rate PY] as 'PY'" }, color_strategy: none, slot: 2, of: 6 }
          - { id: kpi_lost, region: kpis, kind: cardVisual, px: [855, 113, 248, 159], purpose: "Revenue lost to cancellations", field_bindings: { value: "_Measures[Revenue Lost to Cancellations]", ref1: "_Measures[Revenue Lost YoY %] as 'vs PY'", ref2: "_Measures[Revenue Lost PY] as 'PY'" }, color_strategy: none, slot: 3, of: 6 }
          - { id: kpi_commission, region: kpis, kind: cardVisual, px: [1118, 113, 248, 159], purpose: "Commission cost", field_bindings: { value: "_Measures[Commission Cost]", ref1: "_Measures[Commission Cost YoY %] as 'vs PY'", ref2: "_Measures[Commission %] as 'Of room revenue'" }, color_strategy: none, slot: 4, of: 6 }
          - { id: kpi_direct, region: kpis, kind: cardVisual, px: [1380, 113, 248, 159], purpose: "Direct booking share", field_bindings: { value: "_Measures[Direct Booking Share]", ref1: "_Measures[Direct Booking Share YoY pts] as 'vs PY'", ref2: "_Measures[Direct Booking Share PY] as 'PY'" }, color_strategy: none, slot: 5, of: 6 }
          - { id: kpi_lead, region: kpis, kind: cardVisual, px: [1643, 113, 248, 159], purpose: "Average lead time", field_bindings: { value: "_Measures[Avg Lead Time]", ref1: "_Measures[Avg Lead Time YoY days] as 'vs PY'", ref2: "_Measures[Avg Lead Time PY] as 'PY'" }, color_strategy: none, slot: 6, of: 6 }
          - { id: cancel_by_channel, region: compare, kind: clusteredColumnChart, px: [330, 290, 870, 428], title: "Cancellation rate by channel", purpose: "Which channel's cancellations rose?", field_bindings: { Category: "Dim_Channel[ChannelGroup]", Y: ["_Measures[Cancellation Rate PY]", "_Measures[Cancellation Rate]"] }, sort_policy: value_desc, color_strategy: measure_match, subtitle: "Share of bookings canceled before arrival" }
          - { id: cancel_heatmap, region: drivers, kind: pivotTable, px: [1218, 290, 672, 428], title: "What drives cancellations", purpose: "Which lead time × deposit combinations cancel most?", field_bindings: { Rows: "Fact_Booking[Lead Time Band]", Columns: "Fact_Booking[DepositType]", Values: "_Measures[Cancellation Rate]" }, sort_policy: natural_order, color_strategy: gradient, conditional_format: "background gradient #EEF3F9 → #002F6C; white font above 30%", footnote: "OTA bookings with no deposit, made 90+ days ahead: 53% canceled" }
          - { id: channel_economics, region: detail, kind: tableEx, px: [330, 735, 870, 321], title: "Channel economics", purpose: "Which channel earns the least per room night?", field_bindings: ["Dim_Channel[ChannelGroup] as 'Channel'", "_Measures[Booking Share] as 'Bookings'", "_Measures[ADR]", "_Measures[Commission %] as 'Commission'", "_Measures[Net ADR]", "_Measures[Net Room Revenue YoY %] as 'Net Rev vs PY'"], sort_policy: value_desc, color_strategy: none, footnote: "Net ADR = room revenue after commission, per room night" }
          - { id: key_insight, region: insight, kind: textbox, px: [1218, 735, 672, 321], background: "#002F6C", text: "KEY INSIGHT | An OTA room night earns $67 less than a direct one, and 44% of OTA bookings cancel. | Ask for a deposit on bookings made 30+ days ahead, and offer members a better rate on the brand website to win back direct bookings.", insight_basis: "Net ADR gap Direct − OTA and OTA cancel rate combined into an action; not a single plotted value" }
        space_audit:
          content_cell_count: 110
          placed_cell_count: 110
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: compare, pct_of_content: 23 }
          balance_rationale: "Comparison chart and driver heatmap are equal partners; economics table and insight fill the bottom band."
    - name: Guest Insights
      role: detail
      archetype: Analytical
      layout_variant: A
      variant_rationale: "Seasonality of European guests needs a wide monthly trend; nationality ranking and segment table explain who they are."
      navigation:
        - { element: button, action: PageNavigation, target: "Executive Overview", label: "Executive Overview" }
        - { element: button, action: PageNavigation, target: "Channels & Cancellations", label: "Channels & Cancellations" }
      page_background: "#F4F6F9"
      layout_summary: "Same chrome; 6 KPI cards; European-share trend with holiday bands (left) and top markets (right); segment table (left) and insight panel (right)."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 30, gutter: 18, snap: 6 }
        grid:
          columns: 12
          rows: 12
          regions:
            nav_rail: [1, 1, 3, 13]
            header:   [3, 1, 9, 2]
            filters:  [9, 1, 13, 2]
            kpis:     [3, 2, 13, 4]
            trend:    [3, 4, 8, 9]
            ranking:  [8, 4, 13, 9]
            detail:   [3, 9, 8, 13]
            insight:  [8, 9, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, px: [330, 24, 840, 51], text: "Guest Insights", font: "Georgia 26 #0F1E33" }
          - { id: page_subtitle, region: header, kind: textbox, px: [330, 75, 840, 27], text: "Completed stays, Jan–Nov 2026, compared with 2025", font: "Segoe UI 12 #5A6577" }
          - { id: year_slicer, region: filters, kind: slicer, px: [1242, 35, 156, 51], field_bindings: "Dim_Date[Year]", slicer_type: dropdown, default: 2026, slot: 1, of: 4 }
          - { id: period_slicer, region: filters, kind: slicer, px: [1410, 35, 165, 51], field_bindings: "Time Comparison[Comparison]", slicer_type: dropdown, items: [Current, YTD], default: YTD, single_select: true, slot: 2, of: 4 }
          - { id: hotel_slicer, region: filters, kind: slicer, px: [1586, 35, 140, 51], field_bindings: "Dim_Hotel[HotelName]", slicer_type: dropdown, slot: 3, of: 4 }
          - { id: region_slicer, region: filters, kind: slicer, px: [1737, 35, 153, 51], field_bindings: "Dim_Country[Region]", slicer_type: dropdown, slot: 4, of: 4 }
          - { id: kpi_stays, region: kpis, kind: cardVisual, px: [330, 113, 248, 159], purpose: "Completed stays", field_bindings: { value: "_Measures[Completed Stays]", ref1: "_Measures[Completed Stays YoY %] as 'vs PY'", ref2: "_Measures[Unique Guests] as 'Unique guests'" }, color_strategy: none, slot: 1, of: 6 }
          - { id: kpi_repeat, region: kpis, kind: cardVisual, px: [593, 113, 248, 159], purpose: "Repeat guest share", field_bindings: { value: "_Measures[Repeat Guest %]", ref1: "_Measures[Repeat Guest YoY pts] as 'vs PY'", ref2: "_Measures[Repeat Guest PY] as 'PY'" }, color_strategy: none, slot: 2, of: 6 }
          - { id: kpi_alos, region: kpis, kind: cardVisual, px: [855, 113, 248, 159], purpose: "Average length of stay", field_bindings: { value: "_Measures[Avg Length of Stay]", ref1: "_Measures[Avg Length of Stay YoY %] as 'vs PY'", ref2: "_Measures[Avg Length of Stay PY] as 'PY'" }, color_strategy: none, slot: 3, of: 6 }
          - { id: kpi_spend, region: kpis, kind: cardVisual, px: [1118, 113, 248, 159], purpose: "Spend per stay (room + extras)", field_bindings: { value: "_Measures[Spend per Stay]", ref1: "_Measures[Spend per Stay YoY %] as 'vs PY'" }, color_strategy: none, slot: 4, of: 6 }
          - { id: kpi_ancillary, region: kpis, kind: cardVisual, px: [1380, 113, 248, 159], purpose: "Ancillary revenue", field_bindings: { value: "_Measures[Ancillary Revenue]", ref1: "_Measures[Ancillary Revenue YoY %] as 'vs PY'", ref2: "_Measures[Ancillary per Night] as 'Per night'" }, color_strategy: none, slot: 5, of: 6 }
          - { id: kpi_review, region: kpis, kind: cardVisual, px: [1643, 113, 248, 159], purpose: "Review score", field_bindings: { value: "_Measures[Avg Review Score]", ref1: "_Measures[Avg Review Score PY] as 'PY'", ref2: "_Measures[Review Response Rate] as 'Reviews, % of stays'" }, color_strategy: none, slot: 6, of: 6 }
          - { id: europe_trend, region: trend, kind: lineClusteredColumnComboChart, px: [330, 290, 870, 428], title: "European guests at our resorts", purpose: "When do European guests come to the resorts?", field_bindings: { Category: "Dim_Date[MonthName]", ColumnY: "_Measures[EU Winter Holiday Band]", LineY: ["_Measures[Europe Share of Room Nights]", "_Measures[Europe Share of Room Nights PY]"] }, visual_filter: "Dim_Hotel[HotelType] = Resort", sort_policy: natural_order, color_strategy: measure_match, interactions: { period_slicer: none }, subtitle: "Share of resort room nights from UK, Germany, France, Netherlands, Sweden" }
          - { id: top_markets, region: ranking, kind: tableEx, px: [1218, 290, 672, 428], title: "Top source markets", purpose: "Which nationalities bring the most room nights?", field_bindings: ["Dim_Country[CountryName]", "_Measures[Room Night Share] as 'Share'", "_Measures[Room Night Share YoY %] as 'vs PY'"], visual_filter: "Top 8 Dim_Country[CountryName] by Room Nights Sold", sort_policy: value_desc, color_strategy: measure_match, conditional_format: "data bars on Share (#39B2B4)", subtitle: "Share of room nights by guest nationality" }
          - { id: segments_table, region: detail, kind: tableEx, px: [330, 735, 870, 321], title: "Guest segments", purpose: "Which segments are worth the most per stay?", field_bindings: ["Fact_Booking[Guest Group] as 'Segment'", "_Measures[Share of Stays] as 'Stays'", "_Measures[Share of Spend] as 'Spend'", "_Measures[Avg Length of Stay] as 'Nights'", "_Measures[Spend per Stay] as 'Spend/Stay'", "_Measures[Avg Lead Time (Stays)] as 'Lead time'"], sort_policy: value_desc, color_strategy: none }
          - { id: key_insight, region: insight, kind: textbox, px: [1218, 735, 672, 321], background: "#002F6C", text: "KEY INSIGHT | European families are 5% of stays but 15% of guest spend. | They stay about 6 nights, book 4 to 5 months ahead and arrive in the European winter holidays. Early-booking family packages, launched in September, would reach them at the right time.", insight_basis: "Share of Stays vs Share of Spend gap for European Family plus lead time and seasonality; recommendation not shown elsewhere" }
        space_audit:
          content_cell_count: 110
          placed_cell_count: 110
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: trend, pct_of_content: 23 }
          balance_rationale: "Trend and ranking split the middle band; segment table and insight split the bottom band."
  interaction_pattern:
    drill_targets: []
    cross_filter_rules: "Default Filter between visuals; Period slicer set to None for the two monthly trend charts so they do not turn cumulative."
  accessibility:
    alt_text_strategy: headline+trend
    contrast_notes: "White on #002F6C and #0F1E33 on white both exceed 7:1; #5A6577 secondary text on white is 5.9:1."
  theme:
    base: "Saola_Seafoam_Theme.json (user-supplied), registered as custom theme"
    user_overrides: "Keep theme colors and card styling; only card value font set to Georgia per signature"
```

## Implementation notes

- **Prerequisite (bạn làm):** trong Power BI Desktop chọn File > Save as, chọn kiểu *Power BI project (\*.pbip)*, lưu `hotels-booking.pbip` vào thư mục dự án. Báo cáo dạng PBIR chỉ chỉnh được bằng file khi lưu ở định dạng PBIP; .pbix thì không.
- Model changes: thêm khoảng 30 measure ở folder `KPI Context` qua modeling MCP; đổi format 3 measure; kiểm tra lại bằng DAX so với số liệu trên mockup.
- PBIR/report authoring: dùng powerbi-report-author CLI để tạo 3 trang theo YAML trên; đăng ký theme Saola Seafoam.
- Validation: `powerbi-report-author validate`, sau đó reload Desktop và chụp màn hình từng trang để so với mockup.
- Publishing boundary: không publish.
- Risks / sai khác so với mockup:
  1. Font DM Serif Display và Inter không có trong Power BI, thay bằng Georgia và Segoe UI.
  2. Booking mix hiển thị nhãn **PY / Current** thay cho "2025 / 2026", để biểu đồ đi theo slicer Year thay vì cố định hai năm.
  3. Biểu tượng logo và icon trên nút điều hướng được bỏ; logo chỉ còn chữ.
  4. Ô Key Insight và chú thích heatmap là text tĩnh, sẽ không còn đúng khi đổi slicer.
  5. Vài con số trên mockup lệch nhẹ so với model: Revenue Lost +94,7% (model +94,5%), Commission +35,2% (+34,7%), Direct −10,6 pts (−10,5). Báo cáo sẽ hiển thị số của model.
  6. Ý nghĩa cột "vs PY" ở Top source markets (biến động của tỷ trọng hay của số đêm phòng) sẽ chốt khi dựng, bằng cách so với số trên mockup.
