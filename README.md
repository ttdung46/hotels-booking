# Saola Hotels & Resorts: Booking Dataset

This is a synthetic dataset for a fictional hotel chain with 6 properties in Southeast Asia. The brand, hotels, guests and numbers are all made up. I built it to practice hotel reporting in Power BI.

The repo has three parts: the CSV dataset (bookings, room nights, inventory and plan, 2023 to 2026), a star-schema semantic model, and a 3-page Power BI report saved as a PBIP project.

**Topics:** `power-bi` `pbip` `pbir` `tmdl` `dax` `semantic-model` `star-schema` `synthetic-data` `dataset` `csv` `hotel` `hospitality` `revenue-management` `data-visualization`

## Contents

- [Screenshots](#screenshots)
- [Folder structure](#folder-structure)
- [Power BI report](#power-bi-report)
  - [Open the report after cloning](#open-the-report-after-cloning)
  - [How to use it](#how-to-use-it)
  - [Pages](#pages)
  - [Metric dictionary](#metric-dictionary)
- [Dataset](#dataset)
  - [Overview](#overview)
  - [Load into Power BI](#load-into-power-bi)
  - [Tables](#tables)
  - [Columns](#columns)
  - [Keys](#keys)
- [Disclaimer](#disclaimer)

## Screenshots

Screenshots show 2026 (January to November) with all hotels and channels selected.

No Power BI? Open [hotels-booking-report.pdf](hotels-booking-report.pdf) for a quick look at all 3 pages.

**Executive Overview:** revenue against last year and plan.

![Executive Overview page](images/executive-overview.png)

**Channels & Cancellations:** sales channels, commission and cancellations.

![Channels & Cancellations page](images/channels-cancellations.png)

**Guest Insights:** who the guests are, how long they stay, how much they spend.

![Guest Insights page](images/guest-insights.png)

## Folder structure

```
Hotels-Booking-Dataset/
├── Dataset/                        CSV files (the dataset itself)
│   ├── Fact_Booking/
│   │   ├── Fact_Booking_2023.csv
│   │   ├── Fact_Booking_2024.csv
│   │   ├── Fact_Booking_2025.csv
│   │   └── Fact_Booking_2026.csv
│   ├── Fact_RoomNight/
│   │   ├── Fact_RoomNight_2023.csv
│   │   ├── Fact_RoomNight_2024.csv
│   │   ├── Fact_RoomNight_2025.csv
│   │   └── Fact_RoomNight_2026.csv
│   ├── Fact_RoomInventory.csv
│   ├── Fact_Plan.csv
│   ├── Dim_Date.csv
│   ├── Dim_Hotel.csv
│   ├── Dim_RoomType.csv
│   ├── Dim_Channel.csv
│   ├── Dim_Country.csv
│   └── Dim_Guest.csv
├── hotels-booking.pbip             Power BI project (open this)
├── hotels-booking.SemanticModel/   Semantic model (TMDL)
├── hotels-booking.Report/          Report (PBIR)
├── images/                         Report screenshots used in this README
├── hotels-booking-report.pdf       PDF export of the 3 report pages
├── Saola_Seafoam_Theme.json        Report theme
├── .gitignore
└── README.md
```

## Power BI report

The repo includes a semantic model and a 3-page report built on this dataset.

| File / folder | Contents |
|---|---|
| Dataset/ | The CSV files listed in Folder structure |
| hotels-booking.pbip | Opens the project in Power BI Desktop |
| hotels-booking.SemanticModel/ | The model as TMDL: tables, relationships, measures |
| hotels-booking.Report/ | The report as PBIR |
| images/ | Screenshots of the 3 report pages |
| hotels-booking-report.pdf | PDF export of the 3 report pages, for a quick view |
| Saola_Seafoam_Theme.json | Report color theme |

### Open the report after cloning

The model reads every CSV file from one Power Query parameter, `DataFolder`. It is set to the author's path, `C:\Project\Hotels-Booking-Dataset\Dataset\`. If you clone the repo anywhere else, point it at your own `Dataset` folder. Pick one of the two ways below.

**In Power BI Desktop**

1. Clone the repo, for example `git clone <repo-url> D:\Work\Hotels-Booking-Dataset`.
2. Open `hotels-booking.pbip` in Power BI Desktop. The visuals may be empty, or a refresh may fail. That is expected until the path is fixed.
3. Go to **Home > Transform data > Edit parameters**.
4. Set `DataFolder` to the full path of your `Dataset` folder, ending with a backslash, for example `D:\Work\Hotels-Booking-Dataset\Dataset\`.
5. Click **Apply changes** (or **Refresh**) and wait for all tables to load.
6. Save (Ctrl+S). The new path is written to `hotels-booking.SemanticModel/definition/expressions.tmdl`.

**In the project file, before opening Desktop**

Open `hotels-booking.SemanticModel/definition/expressions.tmdl` in a text editor and change the path on this line:

```
expression DataFolder = "C:\Project\Hotels-Booking-Dataset\Dataset\" meta [IsParameterQuery = true, Type = "Text", IsParameterQueryRequired = true]
```

Keep the quotes and the trailing backslash. Then open `hotels-booking.pbip` and click **Refresh**.

**Check it worked.** After the refresh, the footer of the menu shows "Data as of 30 Nov 2026" and the Executive Overview shows Net Room Revenue of $13.75M for 2026.

**If the refresh fails** with an error saying a file or folder could not be found, the path is wrong or is missing the trailing backslash. Check that the folder you entered contains `Dim_Date.csv` and the `Fact_Booking` folder.

If you commit your own path, everyone else who clones the repo has to change it again. Leave `expressions.tmdl` out of your commits unless you mean to change the default.

### How to use it

**Navigation.** The left menu has 3 pages: Executive Overview, Channels & Cancellations, Guest Insights. Click a page name to switch.

**Slicers.** Each page has 3 slicers in the top right corner:

| Slicer | Pages | Notes |
|---|---|---|
| Year | All 3 pages | One year at a time. Defaults to 2026 |
| Hotel | All 3 pages | One or more hotels, all by default |
| Channel | Executive, Channels | Channel group: Direct, OTA, Travel Agent, Corporate |
| Region | Guests | Region of guest nationality |

**Comparison period.** Actual data ends on 30 Nov 2026.

- 2026: figures run from January to the end of November, compared with January to November 2025.
- 2023 to 2025: full-year figures, compared with the full previous year.
- 2023: the data starts in 2023, so there is no previous year and "vs PY" is blank.
- Plan only counts months that already have actuals. For 2026, the comparison is with the January to November plan; the December plan is left out.

Page subtitles, chart subtitles and the Key Insight box change with the selected year.

**Reading a KPI card.**

- The large number is the value for the selected period.
- The **vs PY** line is the change from the same period last year: ▲ up, ▼ down.
- Rate metrics (Occupancy, Cancellation rate, Direct booking share, Repeat guests) show the change in **pts**, percentage points. For example, 63.6% to 68.0% is ▲ 4.4 pts.
- The second line adds context: last year's value (**PY**), the gap to plan (**vs Plan**), or a related metric (Canceled, Cancel rate, Unique guests and so on).

**Cross-filtering.** Click a column, bar or table row to filter the other visuals on the page. Click it again to clear the filter.

**Each group of metrics uses a different date.**

| Metric group | Date used |
|---|---|
| Revenue, room nights, Occupancy, ADR, RevPAR | Stay date (each night stayed) |
| Bookings, cancellations, lead time, channels | Arrival date |
| Guest metrics (stays, spend, reviews) | Arrival date of completed stays |
| Plan | Month |

So Room Revenue (by night stayed) and Guest Spend (by arrival date) can differ slightly at the start and end of a period.

**Occupancy and RevPAR.** Rooms available are split only by date and hotel. When you pick a channel in the Channel slicer, Occupancy and RevPAR show only that channel's contribution, not the hotel's occupancy.

### Pages

**Executive Overview**: revenue against last year and plan.

| Visual | Shows |
|---|---|
| 6 KPI cards | Net Room Revenue, Room Revenue, Occupancy, ADR, RevPAR, Bookings |
| Net Room Revenue by month | Columns: selected year and previous year. Dashed line: plan |
| Hotel performance | Each hotel: Net Rev, vs PY, vs Plan, Occupancy, RevPAR |
| Booking mix by channel | Share of bookings by channel group, last year vs this year |
| Cancel rate | Cancellation rate by channel group, last year and this year |
| Key Insight | Main finding for the selected year |

**Channels & Cancellations**: sales channels, commission and cancellations.

| Visual | Shows |
|---|---|
| 6 KPI cards | Bookings, Cancellation rate, Revenue lost, Commission cost, Direct booking share, Avg lead time |
| Cancellation rate by channel | Cancellation rate per channel group, last year vs this year |
| What drives cancellations | Heatmap of cancellation rate by lead time band × deposit type. The subtitle gives the rate for the riskiest group (OTA, no deposit, booked more than 90 days ahead) |
| Channel economics | Each channel group: share of bookings, ADR, commission, Net ADR, Net Room Revenue vs last year |
| Key Insight | Main finding for the selected year |

**Guest Insights**: who the guests are, how long they stay, how much they spend.

| Visual | Shows |
|---|---|
| 6 KPI cards | Completed stays, Repeat guests, Avg length of stay, Spend per stay, Ancillary revenue, Avg review score |
| European guests at our resorts | European share of room nights at the 3 resorts by month, this year vs last year. Grey background columns mark months with EU winter holidays |
| Top source markets | The 8 nationalities with the most room nights: share and change vs last year |
| Guest segments | Each guest group: share of stays, share of spend, nights, spend per stay, lead time |
| Key Insight | Main finding for the selected year |

### Metric dictionary

All measures live in the `_Measures` table, grouped in display folders. Currency is USD.

#### Revenue and occupancy (Revenue folder)

Calculated on `Fact_RoomNight` and `Fact_RoomInventory`, by stay date. Only bookings that were stayed (Checked-Out) count.

| Metric | Formula | Meaning |
|---|---|---|
| Room Revenue | Sum of RoomRevenue | Room revenue before commission |
| Commission Cost | Sum of CommissionAmount | Commission paid to sales channels |
| Net Room Revenue | Room Revenue − Commission Cost | Room revenue the hotel keeps. The report's main revenue metric |
| Commission % | Commission Cost / Room Revenue | Actual commission rate given the channel mix. Not the standard rate in Dim_Channel |
| Room Nights Sold | Rows in Fact_RoomNight | Room nights sold (stayed) |
| Rooms Available | Sum of RoomsAvailable | Room nights available for sale = rooms × days, minus rooms out of order |
| Occupancy % | Room Nights Sold / Rooms Available | Share of available rooms that were sold |
| ADR | Room Revenue / Room Nights Sold | Average rate per night sold |
| Net ADR | Net Room Revenue / Room Nights Sold | Average rate per night, after commission |
| RevPAR | Room Revenue / Rooms Available | Revenue per available room, = ADR × Occupancy. Combines rate and occupancy in one number |
| Net RevPAR | Net Room Revenue / Rooms Available | RevPAR after commission |
| Room Night Share | Room nights of the nationality / room nights of all nationalities | Share of one source market |
| Europe Share of Room Nights | Room nights of European guests / all room nights | Share of European guests |

#### Bookings and cancellations (Bookings folder)

Calculated on `Fact_Booking`, by arrival date, all statuses.

| Metric | Formula | Meaning |
|---|---|---|
| Bookings | Count of bookings | Includes canceled and no-show bookings |
| Canceled Bookings | Bookings with Status = Canceled | |
| Cancellation Rate | Canceled Bookings / Bookings | |
| No-Show Rate | No-show bookings / Bookings | Guests who booked but did not arrive |
| Revenue Lost to Cancellations | Sum of BookedRoomRevenue for canceled bookings | Room value at booking time of the canceled bookings. Potential revenue lost, before any resale of the room |
| Avg Lead Time | Average of LeadTime | How many days ahead guests book |
| Booking Share | Bookings of the channel / bookings of all channels | Share of one channel |
| Direct Booking Share | Direct-group bookings / all bookings | Share of direct bookings, which pay no commission |
| Bookings by Booking Date | Bookings by booking date | Uses the inactive BookingDate relationship |
| Cancellations by Cancel Date | Canceled bookings by cancellation date | Uses the inactive CancellationDate relationship |

#### Guests (Guests folder)

Calculated on `Fact_Booking`, completed stays (Checked-Out) only, by arrival date.

| Metric | Formula | Meaning |
|---|---|---|
| Completed Stays | Checked-Out bookings | Number of stays |
| Unique Guests | Distinct GuestID with a stay | Number of guests. Lower than Completed Stays because some guests stay more than once |
| Repeat Guest % | Stays by returning guests / Completed Stays | Loyalty |
| Avg Length of Stay | Average of Nights | Average nights per stay |
| Ancillary Revenue | Sum of AncillarySpend | Spend outside the room: food and drink, spa, tours and so on |
| Ancillary per Night | Ancillary Revenue / nights of completed stays | Ancillary spend per night |
| Guest Spend | RoomRevenue + AncillarySpend | Total guest spend |
| Spend per Stay | Guest Spend / Completed Stays | Average spend per stay |
| Avg Review Score | Average of ReviewScore | Review score 1–10, stays with a review only |
| Review Response Rate | Reviews / Completed Stays | Share of guests who left a review |
| Share of Stays | Stays of the guest group / all stays | Used in the Guest segments table |
| Share of Spend | Guest Spend of the guest group / all Guest Spend | Used in the Guest segments table |
| Avg Lead Time (Stays) | Average LeadTime of stays | Lead time of guests who actually came |

#### Plan (Plan folder)

| Metric | Formula | Meaning |
|---|---|---|
| Plan Room Revenue, Plan Net Room Revenue, Plan Room Nights, Plan Commission | Sum of the matching Fact_Plan column | Plan by month × hotel × channel |
| Room Revenue vs Plan %, Net Room Revenue vs Plan %, Room Nights vs Plan % | (Actual − Plan) / Plan | Above (▲) or below (▼) plan. Only against the plan for months that have actuals |

#### Time comparison

The `Time Comparison` table is a calculation group. It applies a comparison to any measure: Current, PY, YoY Δ, YoY %, PM, MoM %, YTD, YTD PY, YTD YoY %.

- PY takes the same period last year, but only dates that already have actuals. That way January to November 2026 is compared with January to November 2025, not with all of 2025.
- The measures in the **KPI Context** folder use this calculation group for the KPI cards, with this naming:

| Name ends in | Meaning | Example |
|---|---|---|
| PY | Value for the same period last year | ADR PY |
| YoY % | % change vs last year | Bookings YoY % |
| YoY pts | Change in percentage points (rate metrics) | Occupancy YoY pts |
| YoY days | Change in days | Avg Lead Time YoY days |

#### Grouping columns

| Column | Values |
|---|---|
| Fact_Booking[Lead Time Band] | 0–7 days, 8–30 days, 31–90 days, 90+ days |
| Fact_Booking[Guest Group] | Same as GuestSegment, but Family is split into European Family and Family, other markets |

#### Labels and text that follow the year (Labels and Insights folders)

| Measure | Where it shows |
|---|---|
| Subtitle Executive, Subtitle Channels, Subtitle Guests | Subtitle under the page title |
| Subtitle Revenue Trend | Subtitle of the Net Room Revenue by month chart |
| Subtitle Cancel Drivers | Subtitle of the What drives cancellations heatmap |
| Data As Of Label | "Data as of …" at the bottom of the menu: the last stay date with data |
| Insight &lt;Page&gt; Headline / Body | The Key Insight box; picks the text for the selected year |
| Insight &lt;Page&gt; &lt;Year&gt; Headline / Body | The Key Insight text written for each page and year |

## Dataset

### Overview

- **Hotels:** 3 resorts (Da Nang, Phuket, Bali) and 3 city hotels (Hanoi, Bangkok, Singapore)
- **Period:** bookings with an arrival date from 1 Jan 2023 to 30 Nov 2026
- **Currency:** USD
- **Format:** CSV, UTF-8, comma-separated, dates as YYYY-MM-DD
- **Model:** star schema with 4 fact tables and 6 dimension tables

Fact_Booking and Fact_RoomNight are split into one file per year. Each table has its own folder, and all files in a folder have the same columns.

### Load into Power BI

To build your own model from the CSV files instead of using the included report:

1. For Fact_Booking and Fact_RoomNight, use **Get Data > Folder**, select the folder inside `Dataset/`, then **Combine & Transform**. Power BI merges the yearly files into one table.
2. Load the other CSV files with **Get Data > Text/CSV**.
3. Check the data types against the column tables below.
4. Create the relationships listed in the Keys section.

### Tables

| Table | Type | One row per | Rows | Description |
|---|---|---|---|---|
| Fact_Booking | Fact | Booking | ~105,600 | All bookings, including canceled and no-show bookings |
| Fact_RoomNight | Fact | Room night stayed | ~241,100 | Each night of every completed stay |
| Fact_RoomInventory | Fact | Hotel per day | 8,580 | Rooms available for sale each day |
| Fact_Plan | Fact | Month, hotel and channel | 1,728 | Planned room nights and revenue, Jan 2023 to Dec 2026 |
| Dim_Date | Dimension | Day | 1,826 | Calendar from 1 Jan 2022 to 31 Dec 2026 |
| Dim_Hotel | Dimension | Hotel | 6 | Hotel details |
| Dim_RoomType | Dimension | Room type | 4 | Room types |
| Dim_Channel | Dimension | Sales channel | 6 | Booking channels |
| Dim_Country | Dimension | Country | 16 | Guest nationality |
| Dim_Guest | Dimension | Guest | ~87,300 | Guest details |

### Columns

#### Fact_Booking

| Column | Type | Description |
|---|---|---|
| BookingID | Text | Booking ID, primary key |
| BookingDate | Date | Date the booking was made |
| ArrivalDate | Date | Planned check-in date |
| DepartureDate | Date | Planned check-out date |
| CancellationDate | Date | Date the booking was canceled. Blank if not canceled |
| Nights | Whole number | Number of nights booked |
| HotelID | Text | Hotel ID, links to Dim_Hotel |
| RoomTypeID | Text | Room type ID, links to Dim_RoomType |
| ChannelID | Text | Channel ID, links to Dim_Channel |
| GuestID | Text | Guest ID, links to Dim_Guest |
| CountryCode | Text | Guest nationality (ISO 2-letter code), links to Dim_Country |
| GuestSegment | Text | Guest type: Couple, Family, Business, Friends & Group, Solo Leisure |
| Adults | Whole number | Number of adults |
| Children | Whole number | Number of children |
| DepositType | Text | Deposit policy: No Deposit, Partial Deposit, Non-Refundable |
| LeadTime | Whole number | Days between booking date and arrival date |
| Status | Text | Checked-Out (stayed), Canceled, or No-Show |
| IsRepeatGuest | Whole number | 1 if the guest booked before, otherwise 0 |
| ADR | Decimal | Average room rate per night for the booking (USD) |
| BookedRoomRevenue | Decimal | Room value at booking time (ADR × Nights). Filled for all statuses |
| RoomRevenue | Decimal | Actual room revenue. 0 for canceled and no-show bookings |
| CommissionRate | Decimal | Commission rate applied to this booking (0.18 = 18%) |
| CommissionAmount | Decimal | Commission paid to the channel (RoomRevenue × CommissionRate) |
| NetRoomRevenue | Decimal | Room revenue after commission (RoomRevenue − CommissionAmount) |
| AncillarySpend | Decimal | Spend outside the room, such as food, spa and tours. 0 if the guest did not stay |
| ReviewScore | Decimal | Guest review score from 1 to 10. Blank if no review |

#### Fact_RoomNight

| Column | Type | Description |
|---|---|---|
| BookingID | Text | Booking ID, links to Fact_Booking |
| StayDate | Date | Night of stay |
| HotelID | Text | Hotel ID |
| RoomTypeID | Text | Room type ID |
| ChannelID | Text | Channel ID |
| CountryCode | Text | Guest nationality |
| GuestSegment | Text | Guest type |
| RoomRevenue | Decimal | Room revenue for that night (USD) |
| CommissionAmount | Decimal | Commission for that night |
| NetRoomRevenue | Decimal | Room revenue after commission for that night |

#### Fact_RoomInventory

| Column | Type | Description |
|---|---|---|
| Date | Date | Date |
| HotelID | Text | Hotel ID |
| TotalRooms | Whole number | Total rooms in the hotel |
| RoomsOutOfOrder | Whole number | Rooms closed for maintenance or repair |
| RoomsAvailable | Whole number | Rooms available for sale (TotalRooms − RoomsOutOfOrder) |

#### Fact_Plan

| Column | Type | Description |
|---|---|---|
| MonthStart | Date | First day of the plan month |
| HotelID | Text | Hotel ID |
| ChannelID | Text | Channel ID |
| PlanRoomNights | Whole number | Planned room nights |
| PlanRoomRevenue | Decimal | Planned room revenue (USD) |
| PlanCommission | Decimal | Planned commission cost |
| PlanNetRoomRevenue | Decimal | Planned room revenue after commission |

#### Dim_Date

| Column | Type | Description |
|---|---|---|
| Date | Date | Date, primary key |
| Year | Whole number | Year |
| Quarter | Text | Quarter (Q1 to Q4) |
| MonthNo | Whole number | Month number (1 to 12) |
| MonthName | Text | Short month name (Jan to Dec) |
| YearMonth | Text | Year and month (YYYY-MM) |
| MonthStart | Date | First day of the month |
| WeekdayNo | Whole number | Day of week, 1 = Monday to 7 = Sunday |
| WeekdayName | Text | Short day name (Mon to Sun) |
| IsWeekend | Whole number | 1 for Saturday and Sunday |
| ISOWeek | Whole number | ISO week number |
| EUWinterHoliday | Whole number | 1 during European winter school holidays (20 Dec to 6 Jan, 10 Feb to 28 Feb) |
| IsActualPeriod | Whole number | 1 if the date falls in the actuals period (1 Jan 2023 to 30 Nov 2026) |

#### Dim_Hotel

| Column | Type | Description |
|---|---|---|
| HotelID | Text | Hotel ID, primary key |
| HotelName | Text | Hotel name |
| HotelType | Text | Resort or City |
| City | Text | City |
| Country | Text | Country |
| CountryCode | Text | Country code (ISO 2-letter) |
| Latitude | Decimal | Latitude |
| Longitude | Decimal | Longitude |
| TotalRooms | Whole number | Total rooms |
| Brand | Text | Brand name |
| OpenDate | Date | Opening date |

#### Dim_RoomType

| Column | Type | Description |
|---|---|---|
| RoomTypeID | Text | Room type ID, primary key |
| RoomTypeName | Text | Standard, Deluxe, Suite or Pool Villa |
| PriceIndex | Decimal | Price factor compared with Standard (Standard = 1.00) |
| AvailableAt | Text | Hotel type that offers this room: All or Resort only |

#### Dim_Channel

| Column | Type | Description |
|---|---|---|
| ChannelID | Text | Channel ID, primary key |
| ChannelName | Text | Channel name |
| ChannelGroup | Text | Direct, OTA, Travel Agent or Corporate |
| CommissionRate | Decimal | Standard commission rate for the channel |

#### Dim_Country

| Column | Type | Description |
|---|---|---|
| CountryCode | Text | Country code (ISO 2-letter), primary key |
| CountryName | Text | Country name |
| Region | Text | Southeast Asia, East Asia, South Asia, Oceania, Americas or Europe |

#### Dim_Guest

| Column | Type | Description |
|---|---|---|
| GuestID | Text | Guest ID, primary key |
| CountryCode | Text | Nationality |
| CompletedStays | Whole number | Number of completed stays |
| LoyaltyTier | Text | Member (0 to 1 stay), Silver (2 to 3 stays), Gold (4 or more stays) |
| FirstBookingDate | Date | Date of the first booking |

### Keys

| Column | Fact tables | Dimension table |
|---|---|---|
| HotelID | Fact_Booking, Fact_RoomNight, Fact_RoomInventory, Fact_Plan | Dim_Hotel |
| ChannelID | Fact_Booking, Fact_RoomNight, Fact_Plan | Dim_Channel |
| RoomTypeID | Fact_Booking, Fact_RoomNight | Dim_RoomType |
| CountryCode | Fact_Booking, Fact_RoomNight | Dim_Country |
| GuestID | Fact_Booking | Dim_Guest |
| BookingDate, ArrivalDate, DepartureDate, CancellationDate | Fact_Booking | Dim_Date |
| StayDate | Fact_RoomNight | Dim_Date |
| Date | Fact_RoomInventory | Dim_Date |
| MonthStart | Fact_Plan | Dim_Date |

Fact_Booking has several date columns. Only one relationship to Dim_Date can be active at a time. The others can be set as inactive and used in measures with USERELATIONSHIP.

## Disclaimer

All data in this repository is synthetic. Any match with real hotels, companies or people is a coincidence.
