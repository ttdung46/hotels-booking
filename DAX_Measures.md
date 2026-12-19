# Saola Hotels & Resorts: DAX Measures

These are the DAX measures for the three report pages: Executive Overview, Channels & Cancellations, and Guest Insights.

The approach is simple. Base measures hold the business logic. One calculation group handles every time comparison (PY, YoY, PM, MoM, YTD). Plan measures sit in their own folder.

## Contents

1. [Model setup](#1-model-setup)
2. [Calculated columns](#2-calculated-columns)
3. [Base measures: revenue and occupancy](#3-base-measures-revenue-and-occupancy)
4. [Base measures: bookings and cancellations](#4-base-measures-bookings-and-cancellations)
5. [Base measures: guests](#5-base-measures-guests)
6. [Plan measures](#6-plan-measures)
7. [Time comparison calculation group](#7-time-comparison-calculation-group)
8. [Display measures for KPI cards](#8-display-measures-for-kpi-cards)
9. [Measures by page](#9-measures-by-page)

---

## 1. Model setup

**Mark Dim_Date as the date table** (Table tools > Mark as date table > `Dim_Date[Date]`).

**Relationships** (all one-to-many, single direction):

| From | To | Active |
|---|---|---|
| Fact_RoomNight[StayDate] | Dim_Date[Date] | Yes |
| Fact_Booking[ArrivalDate] | Dim_Date[Date] | Yes |
| Fact_Booking[BookingDate] | Dim_Date[Date] | No |
| Fact_Booking[CancellationDate] | Dim_Date[Date] | No |
| Fact_RoomInventory[Date] | Dim_Date[Date] | Yes |
| Fact_Plan[MonthStart] | Dim_Date[Date] | Yes |
| HotelID in all fact tables | Dim_Hotel[HotelID] | Yes |
| ChannelID in Fact_Booking, Fact_RoomNight, Fact_Plan | Dim_Channel[ChannelID] | Yes |
| RoomTypeID in Fact_Booking, Fact_RoomNight | Dim_RoomType[RoomTypeID] | Yes |
| CountryCode in Fact_Booking, Fact_RoomNight | Dim_Country[CountryCode] | Yes |
| Fact_Booking[GuestID] | Dim_Guest[GuestID] | Yes |

**Two rules about dates**

- Revenue, room nights and occupancy use the **stay date** (Fact_RoomNight). This is the hotel industry standard.
- Bookings, cancellations and guest measures use the **arrival date** (Fact_Booking).

**Actuals end on 30 Nov 2026.** `Dim_Date[IsActualPeriod]` is 1 for dates with actual data. The PY measures use it, so that Jan–Nov 2026 compares with Jan–Nov 2025, not with the full year 2025.

**Plan has a monthly grain.** It links to Dim_Date on the first day of each month. Plan values only show when the date filter includes the 1st of the month. Plan can be sliced by hotel and channel, but not by room type, country or guest segment.

---

## 2. Calculated columns

Add these columns in Fact_Booking.

```dax
Lead Time Band =
SWITCH (
    TRUE (),
    Fact_Booking[LeadTime] <= 7, "0–7 days",
    Fact_Booking[LeadTime] <= 30, "8–30 days",
    Fact_Booking[LeadTime] <= 90, "31–90 days",
    "90+ days"
)
```

```dax
Lead Time Band Sort =
SWITCH (
    TRUE (),
    Fact_Booking[LeadTime] <= 7, 1,
    Fact_Booking[LeadTime] <= 30, 2,
    Fact_Booking[LeadTime] <= 90, 3,
    4
)
```

Sort `Lead Time Band` by `Lead Time Band Sort`.

```dax
Guest Group =
VAR IsEurope = RELATED ( Dim_Country[Region] ) = "Europe"
RETURN
    SWITCH (
        TRUE (),
        Fact_Booking[GuestSegment] = "Family" && IsEurope, "European Family",
        Fact_Booking[GuestSegment] = "Family", "Family, other markets",
        Fact_Booking[GuestSegment]
    )
```

---

## 3. Base measures: revenue and occupancy

Display folder: `Revenue`

```dax
Room Revenue =
SUM ( Fact_RoomNight[RoomRevenue] )
```

```dax
Commission Cost =
SUM ( Fact_RoomNight[CommissionAmount] )
```

```dax
Net Room Revenue =
SUM ( Fact_RoomNight[NetRoomRevenue] )
```

```dax
Commission % =
DIVIDE ( [Commission Cost], [Room Revenue] )
```

```dax
Room Nights Sold =
COUNTROWS ( Fact_RoomNight )
```

```dax
Rooms Available =
SUM ( Fact_RoomInventory[RoomsAvailable] )
```

```dax
Occupancy % =
DIVIDE ( [Room Nights Sold], [Rooms Available] )
```

```dax
ADR =
DIVIDE ( [Room Revenue], [Room Nights Sold] )
```

```dax
Net ADR =
DIVIDE ( [Net Room Revenue], [Room Nights Sold] )
```

```dax
RevPAR =
DIVIDE ( [Room Revenue], [Rooms Available] )
```

```dax
Net RevPAR =
DIVIDE ( [Net Room Revenue], [Rooms Available] )
```

```dax
Room Night Share =
DIVIDE (
    [Room Nights Sold],
    CALCULATE ( [Room Nights Sold], REMOVEFILTERS ( Dim_Country ) )
)
```

Used for "Top source markets". Put `Dim_Country[CountryName]` on the axis.

```dax
Europe Share of Room Nights =
DIVIDE (
    CALCULATE ( [Room Nights Sold], KEEPFILTERS ( Dim_Country[Region] = "Europe" ) ),
    CALCULATE ( [Room Nights Sold], REMOVEFILTERS ( Dim_Country ) )
)
```

Used for "European guests at our resorts". Add a visual filter `Dim_Hotel[HotelType] = "Resort"`.

---

## 4. Base measures: bookings and cancellations

Display folder: `Bookings`

```dax
Bookings =
COUNTROWS ( Fact_Booking )
```

```dax
Canceled Bookings =
CALCULATE ( [Bookings], KEEPFILTERS ( Fact_Booking[Status] = "Canceled" ) )
```

```dax
Cancellation Rate =
DIVIDE ( [Canceled Bookings], [Bookings] )
```

```dax
No-Show Rate =
DIVIDE (
    CALCULATE ( [Bookings], KEEPFILTERS ( Fact_Booking[Status] = "No-Show" ) ),
    [Bookings]
)
```

```dax
Revenue Lost to Cancellations =
CALCULATE (
    SUM ( Fact_Booking[BookedRoomRevenue] ),
    KEEPFILTERS ( Fact_Booking[Status] = "Canceled" )
)
```

```dax
Avg Lead Time =
AVERAGE ( Fact_Booking[LeadTime] )
```

```dax
Booking Share =
DIVIDE (
    [Bookings],
    CALCULATE ( [Bookings], REMOVEFILTERS ( Dim_Channel ) )
)
```

Used for "Booking mix by channel". Put `Dim_Channel[ChannelGroup]` in the legend.

```dax
Direct Booking Share =
DIVIDE (
    CALCULATE ( [Bookings], KEEPFILTERS ( Dim_Channel[ChannelGroup] = "Direct" ) ),
    CALCULATE ( [Bookings], REMOVEFILTERS ( Dim_Channel ) )
)
```

**Optional: count by booking date or cancellation date.** These use the inactive relationships.

```dax
Bookings by Booking Date =
CALCULATE (
    [Bookings],
    USERELATIONSHIP ( Fact_Booking[BookingDate], Dim_Date[Date] )
)
```

```dax
Cancellations by Cancel Date =
CALCULATE (
    [Canceled Bookings],
    USERELATIONSHIP ( Fact_Booking[CancellationDate], Dim_Date[Date] )
)
```

---

## 5. Base measures: guests

Display folder: `Guests`

All guest measures count completed stays only (Status = "Checked-Out").

```dax
Completed Stays =
CALCULATE ( [Bookings], KEEPFILTERS ( Fact_Booking[Status] = "Checked-Out" ) )
```

```dax
Unique Guests =
CALCULATE (
    DISTINCTCOUNT ( Fact_Booking[GuestID] ),
    KEEPFILTERS ( Fact_Booking[Status] = "Checked-Out" )
)
```

```dax
Repeat Guest % =
DIVIDE (
    CALCULATE ( [Completed Stays], KEEPFILTERS ( Fact_Booking[IsRepeatGuest] = 1 ) ),
    [Completed Stays]
)
```

```dax
Avg Length of Stay =
CALCULATE (
    AVERAGE ( Fact_Booking[Nights] ),
    KEEPFILTERS ( Fact_Booking[Status] = "Checked-Out" )
)
```

```dax
Ancillary Revenue =
SUM ( Fact_Booking[AncillarySpend] )
```

```dax
Ancillary per Night =
DIVIDE (
    [Ancillary Revenue],
    CALCULATE ( SUM ( Fact_Booking[Nights] ), KEEPFILTERS ( Fact_Booking[Status] = "Checked-Out" ) )
)
```

```dax
Guest Spend =
SUM ( Fact_Booking[RoomRevenue] ) + SUM ( Fact_Booking[AncillarySpend] )
```

Room revenue here comes from Fact_Booking, so it follows the arrival date. It can differ a little from `[Room Revenue]`, which follows the stay date.

```dax
Spend per Stay =
DIVIDE ( [Guest Spend], [Completed Stays] )
```

```dax
Avg Review Score =
AVERAGE ( Fact_Booking[ReviewScore] )
```

```dax
Review Response Rate =
DIVIDE ( COUNT ( Fact_Booking[ReviewScore] ), [Completed Stays] )
```

```dax
Share of Stays =
DIVIDE (
    [Completed Stays],
    CALCULATE ( [Completed Stays], REMOVEFILTERS ( Fact_Booking[Guest Group] ) )
)
```

```dax
Share of Spend =
DIVIDE (
    [Guest Spend],
    CALCULATE ( [Guest Spend], REMOVEFILTERS ( Fact_Booking[Guest Group] ) )
)
```

```dax
Avg Lead Time (Stays) =
CALCULATE (
    AVERAGE ( Fact_Booking[LeadTime] ),
    KEEPFILTERS ( Fact_Booking[Status] = "Checked-Out" )
)
```

---

## 6. Plan measures

Display folder: `Plan`

```dax
Plan Room Revenue =
SUM ( Fact_Plan[PlanRoomRevenue] )
```

```dax
Plan Net Room Revenue =
SUM ( Fact_Plan[PlanNetRoomRevenue] )
```

```dax
Plan Room Nights =
SUM ( Fact_Plan[PlanRoomNights] )
```

```dax
Plan Commission =
SUM ( Fact_Plan[PlanCommission] )
```

The "vs Plan" measures only use plan months that have actuals. So a YTD view compares Jan–Nov actuals with the Jan–Nov plan, not the full-year plan.

```dax
Room Revenue vs Plan % =
VAR PlanToDate =
    CALCULATE ( [Plan Room Revenue], KEEPFILTERS ( Dim_Date[IsActualPeriod] = 1 ) )
RETURN
    DIVIDE ( [Room Revenue] - PlanToDate, PlanToDate )
```

```dax
Net Room Revenue vs Plan % =
VAR PlanToDate =
    CALCULATE ( [Plan Net Room Revenue], KEEPFILTERS ( Dim_Date[IsActualPeriod] = 1 ) )
RETURN
    DIVIDE ( [Net Room Revenue] - PlanToDate, PlanToDate )
```

```dax
Room Nights vs Plan % =
VAR PlanToDate =
    CALCULATE ( [Plan Room Nights], KEEPFILTERS ( Dim_Date[IsActualPeriod] = 1 ) )
RETURN
    DIVIDE ( [Room Nights Sold] - PlanToDate, PlanToDate )
```

In the monthly chart, use `[Plan Net Room Revenue]` for the plan line. It still shows December 2026, which has no actuals yet.

---

## 7. Time comparison calculation group

Create a calculation group named **Time Comparison**, with a column named **Comparison**. In Power BI Desktop: Model view > Calculation group. Or use Tabular Editor.

Every base measure above works with it. There is no need to write a PY or YoY measure for each KPI.

| Ordinal | Item | Format string |
|---|---|---|
| 0 | Current | (measure format) |
| 1 | PY | (measure format) |
| 2 | YoY Δ | (measure format) |
| 3 | YoY % | `0.0%` |
| 4 | PM | (measure format) |
| 5 | MoM % | `0.0%` |
| 6 | YTD | (measure format) |
| 7 | YTD PY | (measure format) |
| 8 | YTD YoY % | `0.0%` |

**Current**

```dax
SELECTEDMEASURE ()
```

**PY**: same period last year, only for dates that have actuals.

```dax
CALCULATE (
    SELECTEDMEASURE (),
    CALCULATETABLE (
        DATEADD ( Dim_Date[Date], -1, YEAR ),
        Dim_Date[IsActualPeriod] = 1
    )
)
```

**YoY Δ**: use this for rates. It shows Occupancy +4.5 pts, not +7%.

```dax
VAR CurrentValue = SELECTEDMEASURE ()
VAR PreviousValue =
    CALCULATE (
        SELECTEDMEASURE (),
        CALCULATETABLE (
            DATEADD ( Dim_Date[Date], -1, YEAR ),
            Dim_Date[IsActualPeriod] = 1
        )
    )
RETURN
    IF (
        NOT ISBLANK ( CurrentValue ) && NOT ISBLANK ( PreviousValue ),
        CurrentValue - PreviousValue
    )
```

**YoY %**

```dax
VAR CurrentValue = SELECTEDMEASURE ()
VAR PreviousValue =
    CALCULATE (
        SELECTEDMEASURE (),
        CALCULATETABLE (
            DATEADD ( Dim_Date[Date], -1, YEAR ),
            Dim_Date[IsActualPeriod] = 1
        )
    )
RETURN
    IF (
        NOT ISBLANK ( CurrentValue ),
        DIVIDE ( CurrentValue - PreviousValue, PreviousValue )
    )
```

**PM**

```dax
CALCULATE ( SELECTEDMEASURE (), DATEADD ( Dim_Date[Date], -1, MONTH ) )
```

**MoM %**

```dax
VAR CurrentValue = SELECTEDMEASURE ()
VAR PreviousValue =
    CALCULATE ( SELECTEDMEASURE (), DATEADD ( Dim_Date[Date], -1, MONTH ) )
RETURN
    IF (
        NOT ISBLANK ( CurrentValue ),
        DIVIDE ( CurrentValue - PreviousValue, PreviousValue )
    )
```

**YTD**

```dax
CALCULATE ( SELECTEDMEASURE (), DATESYTD ( Dim_Date[Date] ) )
```

**YTD PY**

```dax
CALCULATE (
    SELECTEDMEASURE (),
    CALCULATETABLE (
        DATEADD ( DATESYTD ( Dim_Date[Date] ), -1, YEAR ),
        Dim_Date[IsActualPeriod] = 1
    )
)
```

**YTD YoY %**

```dax
VAR CurrentValue =
    CALCULATE ( SELECTEDMEASURE (), DATESYTD ( Dim_Date[Date] ) )
VAR PreviousValue =
    CALCULATE (
        SELECTEDMEASURE (),
        CALCULATETABLE (
            DATEADD ( DATESYTD ( Dim_Date[Date] ), -1, YEAR ),
            Dim_Date[IsActualPeriod] = 1
        )
    )
RETURN
    IF (
        NOT ISBLANK ( CurrentValue ),
        DIVIDE ( CurrentValue - PreviousValue, PreviousValue )
    )
```

**How to use it**

- In a visual, add the **Comparison** column and filter it to the items you need. For example, a matrix with Current, PY and YoY %.
- For a single KPI value, wrap the measure in CALCULATE:

```dax
Net Room Revenue YoY % =
CALCULATE ( [Net Room Revenue], 'Time Comparison'[Comparison] = "YoY %" )
```

```dax
Occupancy YoY Δ =
CALCULATE ( [Occupancy %], 'Time Comparison'[Comparison] = "YoY Δ" )
```

- MoM makes sense in monthly visuals. Resorts are seasonal, so use YoY as the main comparison.
- The "Period: YTD" slicer on the mockup can be a slicer on the Comparison column, limited to Current and YTD.

---

## 8. Display measures for KPI cards

The report shows change with ▲ and ▼ only, in the same text color. These measures build the labels.

```dax
Arrow Label % =
-- Pass a ratio change, such as 0.035, and get "▲ 3.5%"
VAR Delta = [Net Room Revenue YoY %]
RETURN
    IF (
        NOT ISBLANK ( Delta ),
        IF ( Delta >= 0, "▲ ", "▼ " ) & FORMAT ( ABS ( Delta ), "0.0%" )
    )
```

Copy the pattern for each KPI and swap the measure in `Delta`. Some examples:

```dax
Net Room Revenue YoY Label =
VAR Delta = CALCULATE ( [Net Room Revenue], 'Time Comparison'[Comparison] = "YoY %" )
RETURN
    IF ( NOT ISBLANK ( Delta ), IF ( Delta >= 0, "▲ ", "▼ " ) & FORMAT ( ABS ( Delta ), "0.0%" ) )
```

```dax
Net Room Revenue vs Plan Label =
VAR Delta = [Net Room Revenue vs Plan %]
RETURN
    IF ( NOT ISBLANK ( Delta ), IF ( Delta >= 0, "▲ ", "▼ " ) & FORMAT ( ABS ( Delta ), "0.0%" ) )
```

For rates, show points instead of percent:

```dax
Occupancy YoY Label =
VAR Delta = CALCULATE ( [Occupancy %], 'Time Comparison'[Comparison] = "YoY Δ" )
RETURN
    IF (
        NOT ISBLANK ( Delta ),
        IF ( Delta >= 0, "▲ ", "▼ " ) & FORMAT ( ABS ( Delta ) * 100, "0.0" ) & " pts"
    )
```

```dax
Data As Of Label =
"Data as of "
    & FORMAT ( CALCULATE ( MAX ( Fact_RoomNight[StayDate] ), REMOVEFILTERS () ), "d mmm yyyy" )
```

---

## 9. Measures by page

### Executive Overview

| Visual | Measures |
|---|---|
| KPI: Net Room Revenue | `[Net Room Revenue]`, YoY %, `[Net Room Revenue vs Plan %]` |
| KPI: Room Revenue | `[Room Revenue]`, YoY %, `[Room Revenue vs Plan %]` |
| KPI: Occupancy | `[Occupancy %]`, YoY Δ, PY |
| KPI: ADR | `[ADR]`, YoY %, PY |
| KPI: RevPAR | `[RevPAR]`, YoY %, PY |
| KPI: Bookings | `[Bookings]`, YoY %, `[Cancellation Rate]` |
| Net Room Revenue by month | `[Net Room Revenue]` (Current, PY), `[Plan Net Room Revenue]` |
| Hotel performance table | `[Net Room Revenue]`, YoY %, `[Net Room Revenue vs Plan %]`, `[Occupancy %]`, `[RevPAR]` |
| Booking mix by channel | `[Booking Share]` by `Dim_Channel[ChannelGroup]` and year |
| Cancel rate 2025 → 2026 | `[Cancellation Rate]` (Current, PY) by `Dim_Channel[ChannelGroup]` |

### Channels & Cancellations

| Visual | Measures |
|---|---|
| KPI: Bookings | `[Bookings]`, YoY %, `[Canceled Bookings]` |
| KPI: Cancellation Rate | `[Cancellation Rate]`, YoY Δ, PY |
| KPI: Revenue Lost | `[Revenue Lost to Cancellations]`, YoY %, PY |
| KPI: Commission | `[Commission Cost]`, YoY %, `[Commission %]` |
| KPI: Direct Share | `[Direct Booking Share]`, YoY Δ, PY |
| KPI: Avg Lead Time | `[Avg Lead Time]`, YoY Δ, PY |
| Cancellation rate by channel | `[Cancellation Rate]` (Current, PY) by `Dim_Channel[ChannelGroup]` |
| What drives cancellations (heatmap) | `[Cancellation Rate]` in a matrix: rows `Fact_Booking[Lead Time Band]`, columns `Fact_Booking[DepositType]`, background color by value |
| Channel economics table | `[Booking Share]`, `[ADR]`, `[Commission %]`, `[Net ADR]`, `[Net Room Revenue]` YoY % |

### Guest Insights

| Visual | Measures |
|---|---|
| KPI: Completed Stays | `[Completed Stays]`, YoY %, `[Unique Guests]` |
| KPI: Repeat Guests | `[Repeat Guest %]`, YoY Δ, PY |
| KPI: Avg Length of Stay | `[Avg Length of Stay]`, YoY %, PY |
| KPI: Spend per Stay | `[Spend per Stay]`, YoY % |
| KPI: Ancillary Revenue | `[Ancillary Revenue]`, YoY %, `[Ancillary per Night]` |
| KPI: Review Score | `[Avg Review Score]`, PY, `[Review Response Rate]` |
| European guests at our resorts | `[Europe Share of Room Nights]` (Current, PY) by month, filter HotelType = Resort. Shade Dec, Jan, Feb with `Dim_Date[EUWinterHoliday]` |
| Top source markets | `[Room Night Share]`, YoY % by `Dim_Country[CountryName]`, Top N = 8 |
| Guest segments table | `[Share of Stays]`, `[Share of Spend]`, `[Avg Length of Stay]`, `[Spend per Stay]`, `[Avg Lead Time (Stays)]` by `Fact_Booking[Guest Group]` |

## Expected values (Jan–Nov 2026 vs Jan–Nov 2025)

Use these to check that the measures work.

| Measure | 2026 YTD | YoY |
|---|---|---|
| Net Room Revenue | $13.75M | +3.5% |
| Room Revenue | $15.40M | +6.2% |
| Net Room Revenue vs Plan | | −1.8% |
| Room Revenue vs Plan | | +1.6% |
| Occupancy % | 68.0% | +4.5 pts |
| ADR | $253.1 | +0.8% |
| RevPAR | $172.2 | +7.9% |
| Bookings | 29,834 | +22.0% |
| Cancellation Rate | 28.7% | +11.2 pts |
| Revenue Lost to Cancellations | $6.56M | +94.7% |
| Commission Cost | $1.65M | +35.2% |
| Direct Booking Share | 17.3% | −10.6 pts |
| Completed Stays | 20,836 | +5.1% |
| Repeat Guest % | 17.5% | −1.3 pts |
| Avg Length of Stay | 2.90 | −0.3% |
