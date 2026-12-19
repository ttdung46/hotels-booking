// Generates the 3 PBIR pages of hotels-booking.Report from _brief/report-spec.md.
// ponytail: re-running overwrites every page; port manual Desktop edits here first.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..', 'hotels-booking.Report');
const DEF = path.join(ROOT, 'definition');
const SCHEMA_VISUAL = 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.12.0/schema.json';
const SCHEMA_PAGE = 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.1.0/schema.json';
const M = '_Measures';
const hex = n => crypto.createHash('md5').update(n).digest('hex').slice(0, 20); // stable ids across runs
const guid = n => { const h = crypto.createHash('md5').update(n).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`; };

// ---------- expression helpers ----------
const L = v => ({ expr: { Literal: { Value: v } } });
const S = s => L(`'${String(s).replace(/'/g, "''")}'`);
const B = b => L(b ? 'true' : 'false');
const D = n => L(`${n}D`);
const C = c => ({ solid: { color: S(c) } });
const col = (t, c) => ({ Column: { Expression: { SourceRef: { Entity: t } }, Property: c } });
const mea = (m, t = M) => ({ Measure: { Expression: { SourceRef: { Entity: t } }, Property: m } });
const proj = (f, displayName) => {
  const k = f.Column ? f.Column : f.Measure;
  const p = { field: f, queryRef: `${k.Expression.SourceRef.Entity}.${k.Property}`, nativeQueryRef: k.Property };
  if (displayName) p.displayName = displayName;
  return p;
};
const qr = f => { const k = f.Column || f.Measure; return `${k.Expression.SourceRef.Entity}.${k.Property}`; };
const parseField = s => { // "Table[Col]" or "[Measure]"
  const m = s.match(/^(.*)\[(.*)\]$/);
  return m[1] === M || m[1] === '' ? mea(m[2]) : col(m[1], m[2]);
};

const vco = ({ title, subtitle, bg = true, border = true, pad = 12, alt } = {}) => {
  const o = {
    padding: [{ properties: { top: D(pad), bottom: D(pad), left: D(pad), right: D(pad) } }],
    dropShadow: [{ properties: { show: B(false) } }],
  };
  o.background = [{ properties: bg ? { show: B(true), color: C(bg === true ? '#FFFFFF' : bg), transparency: D(0) } : { show: B(false) } }];
  o.border = [{ properties: border ? { show: B(true), color: C(border === true ? '#E3E8F0' : border), radius: D(10) } : { show: B(false) } }];
  o.title = [{ properties: title ? { show: B(true), text: S(title), fontFamily: S('Segoe UI Semibold'), fontSize: D(13), fontColor: C('#0F1E33') } : { show: B(false) } }];
  if (subtitle) o.subTitle = [{ properties: { show: B(true), text: typeof subtitle === 'string' ? S(subtitle) : subtitle, fontFamily: S('Segoe UI'), fontSize: D(10), fontColor: C('#5A6577') } }];
  o.visualHeader = [{ properties: { show: B(false), showFilterRestatementButton: B(false) } }];
  if (alt) o.general = [{ properties: { altText: S(alt) } }];
  return o;
};

let z = 0;
const container = (id, [x, y, w, h], visual, extra = {}) => {
  z += 1000;
  return { $schema: SCHEMA_VISUAL, name: hex(id), position: { x, y, z, height: h, width: w, tabOrder: z }, visual, ...extra };
};

// ---------- text ----------
const run = (value, font, size, color, bold) => ({ value, textStyle: { fontFamily: font, fontSize: `${size}px`, color, ...(bold ? { fontWeight: 'bold' } : {}) } });
const textbox = (id, px, paragraphs, opts = {}) => container(id, px, {
  visualType: 'textbox',
  objects: { general: [{ properties: { paragraphs } }] },
  visualContainerObjects: vco({ bg: opts.bg || false, border: opts.bg || false, pad: opts.pad ?? 0 }),
});
const para = (...runs) => ({ textRuns: runs, horizontalTextAlignment: 'left' });

// ---------- shared chrome ----------
const PAGES = [
  { key: 'exec', name: 'Executive Overview' },
  { key: 'channels', name: 'Channels & Cancellations' },
  { key: 'guests', name: 'Guest Insights' },
];
PAGES.forEach(p => { p.id = hex('page-' + p.key); });

const navButton = (pageKey, p, px, active) => container(`${pageKey}-nav-${p.key}`, px, {
  visualType: 'actionButton',
  objects: {
    text: [
      { properties: { show: B(true) } },
      { properties: { text: S(p.name), fontSize: D(12), fontFamily: S(active ? 'Segoe UI Semibold' : 'Segoe UI'), fontColor: C(active ? '#FFFFFF' : '#C9D6E8'), horizontalAlignment: S('left'), leftMargin: D(8) }, selector: { id: 'default' } },
    ],
    icon: [
      { properties: { show: B(false) } },
      { properties: { shapeType: S('rightArrow'), placement: S('left') }, selector: { id: 'default' } },
    ],
    fill: [
      { properties: { show: B(true) } },
      { properties: { fillColor: C('#FFFFFF'), transparency: D(active ? 88 : 100) }, selector: { id: 'default' } },
      { properties: { fillColor: C('#FFFFFF'), transparency: D(80) }, selector: { id: 'hover' } },
    ],
    outline: [{ properties: { show: B(false) } }],
    shape: [
      { properties: { tileShape: S('rectangleRounded'), roundEdge: L('10L') } },
      { properties: { tileShape: S('rectangleRounded') }, selector: { id: 'default' } },
    ],
  },
  visualContainerObjects: {
    background: [{ properties: { show: B(false) } }],
    border: [{ properties: { show: B(false) } }],
    padding: [{ properties: { top: D(0), bottom: D(0), left: D(0), right: D(0) } }],
    visualLink: [{ properties: { show: B(true), type: S('PageNavigation'), navigationSection: S(p.id) } }],
  },
  drillFilterOtherVisuals: true,
}, { howCreated: 'InsertVisualButton' });

const chrome = pageKey => [
  container(`${pageKey}-nav_bg`, [0, 0, 300, 1080], {
    visualType: 'shape',
    objects: {
      shape: [{ properties: { tileShape: S('rectangle') }, selector: { id: 'default' } }],
      fill: [{ properties: { show: B(true) } }, { properties: { fillColor: C('#002F6C'), transparency: D(0) }, selector: { id: 'default' } }],
      outline: [{ properties: { show: B(false) } }],
    },
    visualContainerObjects: { background: [{ properties: { show: B(false) } }], border: [{ properties: { show: B(false) } }], padding: [{ properties: { top: D(0), bottom: D(0), left: D(0), right: D(0) } }] },
  }),
  textbox(`${pageKey}-logo`, [30, 30, 255, 75], [
    para(run('SAOLA', 'Georgia', 30, '#FFFFFF')),
    para(run('HOTELS & RESORTS', 'Segoe UI', 13, '#39B2B4')),
  ]),
  textbox(`${pageKey}-nav_label`, [30, 126, 240, 27], [para(run('REPORTS', 'Segoe UI Semibold', 14, '#8FA6C6'))]),
  ...PAGES.map((p, i) => navButton(pageKey, p, [24, 161 + i * 78, 252, 66], p.key === pageKey)),
  // ponytail: card text sits ~15px right of a textbox's at the same x, so x = textbox x - 15
  textCard(`${pageKey}-data_as_of`, [15, 966, 270, 40], 'Data As Of Label', 11, '#A9BBD4', '#002F6C'),
  textbox(`${pageKey}-usd_note`, [30, 1008, 255, 30], [para(run('All values in USD', 'Segoe UI', 15, '#A9BBD4'))]),
];

// Card showing one text measure, styled like a textbox
function textCard(id, px, measure, sizePt, color, bg, font = 'Segoe UI', top = false) {
  return container(id, px, {
    visualType: 'cardVisual',
    query: { queryState: { Data: { projections: [proj(mea(measure))] } } },
    objects: {
      value: [{ properties: { fontSize: D(sizePt), fontFamily: S(font), fontColor: C(color), horizontalAlignment: S('left'), textWrap: B(true) }, selector: { id: 'default' } }],
      label: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      fillCustom: [{ properties: { show: B(true), fillColor: C(bg), transparency: D(0) }, selector: { id: 'default' } }],
      layout: [{ properties: { backgroundShow: B(true), backgroundFillColor: C(bg), backgroundTransparency: D(0), paddingUniform: D(0), alignment: S('left') }, selector: { id: 'default' } }, // vertical 'top' only works in the selector-less entry (copied from a card saved by Desktop)
        { properties: { calloutSize: D(100), ...(top ? { alignment: S('top') } : {}) } }],
      outline: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      padding: [{ properties: { paddingUniform: D(0) }, selector: { id: 'default' } }],
    },
    visualContainerObjects: vco({ bg: false, border: false, pad: 0 }),
  });
}

// ---------- header + slicers ----------
const header = (pageKey, title, subtitleMeasure) => [
  textbox(`${pageKey}-title`, [330, 20, 840, 60], [para(run(title, 'Georgia', 38, '#0F1E33'))]),
  textCard(`${pageKey}-subtitle`, [315, 78, 855, 34], subtitleMeasure, 13, '#5A6577', '#F4F6F9'),
];

const inFilter = (alias, entity, prop, literals) => ({
  Version: 2,
  From: [{ Name: alias, Entity: entity, Type: 0 }],
  Where: [{ Condition: { In: { Expressions: [{ Column: { Expression: { SourceRef: { Source: alias } }, Property: prop } }], Values: literals.map(v => [{ Literal: { Value: v } }]) } } }],
});
const visFilter = (id, entity, prop, literals, extra = {}) => ({
  name: 'Filter' + hex('f-' + id).slice(0, 20) + '0000', field: col(entity, prop), type: 'Categorical',
  filter: inFilter('t', entity, prop, literals), howCreated: 'User', ...extra,
});

const slicer = (pageKey, id, px, entity, prop, label, opts = {}) => {
  const objects = {
    data: [{ properties: { mode: S('Dropdown') } }],
    header: [{ properties: { show: B(true), text: S(label), fontFamily: S('Segoe UI'), textSize: D(9), fontColor: C('#5A6577') } }],
    items: [{ properties: { fontFamily: S('Segoe UI Semibold'), textSize: D(11), fontColor: C('#0F1E33') } }],
  };
  if (opts.single) objects.selection = [{ properties: { singleSelect: B(true), strictSingleSelect: B(true) } }];
  if (opts.selected) objects.general = [{ properties: { filter: { filter: inFilter('s', entity, prop, opts.selected) } } }];
  const v = {
    visualType: 'slicer',
    query: { queryState: { Values: { projections: [proj(col(entity, prop))] } } },
    objects,
    visualContainerObjects: { ...vco({ border: true, pad: 0 }), padding: [{ properties: { top: D(4), bottom: D(4), left: D(10), right: D(10) } }] },
  };
  return container(`${pageKey}-${id}`, px, v, opts.items ? { filterConfig: { filters: [visFilter(`${pageKey}-${id}-items`, entity, prop, opts.items)] } } : {});
};

const slicers = (pageKey, xs, fourth) => [
  slicer(pageKey, 'year', [xs[0], 24, 156, 78], 'Dim_Date', 'Year', 'Year', { single: true, selected: ['2026L'] }),
  slicer(pageKey, 'hotel', [xs[2], 24, 140, 78], 'Dim_Hotel', 'HotelName', 'Hotel'),
  slicer(pageKey, 'fourth', [xs[3], 24, xs[4], 78], fourth[0], fourth[1], fourth[2]),
];

// ---------- KPI card ----------
// refs: [[measure, title], ...] shown as reference labels under the value
const kpi = (pageKey, id, px, label, valueMeasure, refs, fmt = {}) => {
  const main = mea(valueMeasure);
  const mainRef = qr(main);
  const refEntries = [];
  const titleEntries = [{ properties: { show: B(true), titleFontSize: D(9), titleFontFamily: S('Segoe UI'), titleFontColor: C('#5A6577') }, selector: { id: 'default' } }];
  const valueEntries = [{ properties: { show: B(true), valueFontSize: D(9), valueBold: B(true), valueFontFamily: S('Segoe UI'), valueFontColor: C('#0F1E33'), valueDisplayUnits: D(1) }, selector: { id: 'default' } }];
  refs.forEach(([m, title], i) => {
    const ph = `field-${guid(`${pageKey}-${id}-ph-${i}`)}`;
    const vid = `field-${guid(`${pageKey}-${id}-ref-${i}`)}`;
    const sel = idv => ({ data: [{ dataViewWildcard: { matchingOption: 0 } }], metadata: mainRef, id: idv, order: i });
    refEntries.push({ properties: {}, selector: sel(ph) });
    refEntries.push({ properties: { value: { expr: mea(m) } }, selector: sel(vid) });
    titleEntries.push({ properties: { titleContentType: S('custom'), titleText: S(title) }, selector: { metadata: mainRef, id: vid } });
  });
  refEntries.push({ properties: { paddingUniform: L('0L'), backgroundShow: B(false), paddingIndividual: B(false), paddingTop: L('1L') }, selector: { id: 'default' } });
  return container(`${pageKey}-${id}`, px, {
    visualType: 'cardVisual',
    query: { queryState: { Data: { projections: [proj(main, label)] } } },
    objects: {
      label: [{ properties: { show: B(true), position: S('aboveValue'), fontSize: D(11), fontFamily: S('Segoe UI Semibold'), fontColor: C('#5A6577'), horizontalAlignment: S('left') }, selector: { id: 'default' } }],
      value: [{ properties: { fontSize: D(32), fontFamily: S('Segoe UI Semibold'), fontColor: C('#0F1E33'), horizontalAlignment: S('left'), ...(fmt.units ? { labelDisplayUnits: D(fmt.units) } : {}), ...(fmt.precision !== undefined ? { labelPrecision: L(`${fmt.precision}L`) } : {}) }, selector: { id: 'default' } }],
      referenceLabel: refEntries,
      referenceLabelTitle: titleEntries,
      referenceLabelValue: valueEntries,
      referenceLabelLayout: [{ properties: { style: S('tabular'), horizontalAlignment: S('left'), labelSpace: D(2), valueArea: D(50) }, selector: { id: 'default' } }],
      fillCustom: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      outline: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      accentBar: [{ properties: { show: B(false) }, selector: { id: 'default' } }],
      divider: [{ properties: { show: B(true) }, selector: { id: 'default' } }],
      padding: [{ properties: { paddingUniform: D(0), bottomMargin: L('20L') }, selector: { id: 'default' } }],
      cardCalloutArea: [{ properties: { paddingUniform: L('0L') }, selector: { id: 'default' } }],
      // calloutSize only works in a selector-less entry (copied from a card saved by Desktop)
      layout: [{ properties: { paddingUniform: D(0), alignment: S('left') }, selector: { id: 'default' } }, { properties: { calloutSize: D(63) } }],
    },
    visualContainerObjects: { ...vco({ pad: 14, alt: `${label} KPI` }), spacing: [{ properties: { customizeSpacing: B(true), verticalSpacing: D(2) } }] },
  });
};
const KPI_X = [330, 593, 855, 1118, 1380, 1643];
const kpiRow = (pageKey, defs) => defs.map((d, i) => kpi(pageKey, `kpi${i}`, [KPI_X[i], 113, 248, 160], ...d));

// ---------- charts / tables ----------
const fillFor = (q, color) => ({ properties: { fill: C(color) }, selector: { metadata: q } });
const fillForSeries = (entity, prop, value, color) => ({
  properties: { fill: C(color) },
  selector: { data: [{ scopeId: { Comparison: { ComparisonKind: 0, Left: col(entity, prop), Right: { Literal: { Value: `'${value}'` } } } } }] },
});
const axisFont = { fontSize: D(10), labelColor: C('#5A6577') };

const table = (pageKey, id, px, fields, opts = {}) => {
  const projections = fields.map(([f, dn]) => proj(parseField(f), dn));
  const objects = {
    columnHeaders: [{ properties: { fontFamily: S('Segoe UI Semibold'), fontSize: D(10), fontColor: C('#5A6577'), backColor: C('#FFFFFF'), columnAdjustment: S('growToFit'), autoSizeColumnWidth: B(true), wordWrap: B(true) } }],
    values: [{ properties: { fontFamily: S('Segoe UI'), fontSize: D(opts.fontSize || 11), fontColorPrimary: C('#0F1E33'), backColorPrimary: C('#FFFFFF'), fontColorSecondary: C('#0F1E33'), backColorSecondary: C('#FFFFFF') } }],
    grid: [{ properties: { gridHorizontal: B(true), gridHorizontalColor: C('#EDF0F5'), gridVertical: B(false), rowPadding: D(opts.rowPadding ?? 6), outlineColor: C('#E3E8F0') } }],
    total: [{ properties: { totals: B(!!opts.totals), fontFamily: S('Segoe UI Semibold'), backColor: C('#F4F6F9') } }],
  };
  if (opts.dataBar) objects.columnFormatting = [{
    properties: { dataBars: { positiveColor: C('#39B2B4'), negativeColor: C('#C9D6E8'), axisColor: C('#FFFFFF'), reverseDirection: B(false), hideText: B(false) } },
    selector: { metadata: qr(parseField(opts.dataBar)) },
  }];
  const query = { queryState: { Values: { projections } } };
  if (opts.sortBy) query.sortDefinition = { sort: [{ field: parseField(opts.sortBy), direction: 'Descending' }], isDefaultSort: true };
  return container(`${pageKey}-${id}`, px, {
    visualType: 'tableEx', query, objects,
    visualContainerObjects: { ...vco({ title: opts.title, subtitle: opts.subtitle, alt: opts.alt }), stylePreset: [{ properties: { name: S('None') } }] },
  }, opts.filters ? { filterConfig: { filters: opts.filters } } : {});
};

// Navy box with a fixed label; headline and body come from measures that follow the Year slicer
// Image visual showing an SVG measure, no frame
const icon = (id, px, measure) => container(id, px, {
  visualType: 'image',
  objects: { image: [{ properties: { sourceType: S('imageData'), sourceField: { expr: mea(measure) }, fit: S('Fit'), transparency: D(0), effects: B(false) } }] },
  visualContainerObjects: vco({ bg: false, border: false, pad: 0 }),
});
const insight = (pageKey, [x, y, w, h], page) => [
  textbox(`${pageKey}-insight`, [x, y, w, h], [], { bg: '#002F6C', pad: 26 }),
  icon(`${pageKey}-insight_icon`, [x + 24, y + 18, 34, 34], 'Icon Insight SVG'),
  textbox(`${pageKey}-insight_label`, [x + 66, y + 22, 300, 28], [para(run('KEY INSIGHT', 'Segoe UI Semibold', 14, '#39B2B4'))]),
  textCard(`${pageKey}-insight_head`, [x + 11, y + 60, w - 37, 60], `Insight ${page} Headline`, 19, '#FFFFFF', '#002F6C', 'Georgia', true),
  textCard(`${pageKey}-insight_body`, [x + 11, y + 116, w - 37, h - 124], `Insight ${page} Body`, 12, '#C9D6E8', '#002F6C', 'Segoe UI', true),
];

// ---------- pages ----------
const visualsByPage = {};
const interactions = {};

// Page 1 — Executive Overview
{
  const k = 'exec';
  const trend = container(`${k}-trend`, [330, 291, 870, 495], {
    visualType: 'lineClusteredColumnComboChart',
    query: {
      queryState: {
        Category: { projections: [proj(col('Dim_Date', 'MonthName'))] },
        Y: { projections: [proj(mea('Net Room Revenue'), 'Current year'), proj(mea('Net Room Revenue PY'), 'Last year')] },
        Y2: { projections: [proj(mea('Plan Net Room Revenue'), 'Plan')] },
      },
      sortDefinition: { sort: [{ field: col('Dim_Date', 'MonthName'), direction: 'Ascending' }], isDefaultSort: true },
    },
    objects: {
      dataPoint: [fillFor(`${M}.Net Room Revenue`, '#104C97'), fillFor(`${M}.Net Room Revenue PY`, '#C9D6E8'), fillFor(`${M}.Plan Net Room Revenue`, '#23898B')],
      lineStyles: [{ properties: { lineStyle: S('dashed'), strokeWidth: D(2), showMarker: B(false) }, selector: { metadata: `${M}.Plan Net Room Revenue` } }],
      legend: [{ properties: { show: B(true), position: S('TopRight'), fontSize: D(10), labelColor: C('#5A6577') } }],
      valueAxis: [{ properties: { ...axisFont, labelDisplayUnits: D(1000000), labelPrecision: L('1L'), gridlineColor: C('#EDF0F5'), sharedAxis: B(true), secShow: B(false), alignZeros: B(true) } }],
      categoryAxis: [{ properties: { ...axisFont, showAxisTitle: B(false) } }],
    },
    visualContainerObjects: vco({ title: 'Net Room Revenue by month', subtitle: { expr: mea('Subtitle Revenue Trend') }, alt: 'Monthly net room revenue, selected year vs prior year and plan' }),
  });
  const mix = container(`${k}-mix`, [330, 804, 615, 252], {
    visualType: 'hundredPercentStackedBarChart',
    query: {
      queryState: {
        Category: { projections: [proj(col('Time Comparison', 'Comparison'))] },
        Series: { projections: [proj(col('Dim_Channel', 'ChannelGroup'))] },
        Y: { projections: [proj(mea('Bookings'))] },
      },
    },
    objects: {
      dataPoint: [
        fillForSeries('Dim_Channel', 'ChannelGroup', 'OTA', '#39B2B4'),
        fillForSeries('Dim_Channel', 'ChannelGroup', 'Direct', '#104C97'),
        fillForSeries('Dim_Channel', 'ChannelGroup', 'Corporate', '#5E86BA'),
        fillForSeries('Dim_Channel', 'ChannelGroup', 'Travel Agent', '#C9D6E8'),
      ],
      labels: [{ properties: { show: B(true), fontSize: D(10), color: C('#FFFFFF'), labelDisplayUnits: D(0), labelPrecision: L('0L') } }],
      legend: [{ properties: { show: B(true), position: S('TopRight'), fontSize: D(10), labelColor: C('#5A6577'), showTitle: B(false) } }],
      valueAxis: [{ properties: { show: B(false), gridlineShow: B(false) } }],
      categoryAxis: [{ properties: { ...axisFont, showAxisTitle: B(false) } }],
    },
    visualContainerObjects: vco({ title: 'Booking mix by channel', subtitle: 'Share of bookings, last year (PY) vs now', alt: 'Booking mix by channel group, PY vs current' }),
  }, { filterConfig: { filters: [visFilter(`${k}-mix-cmp`, 'Time Comparison', 'Comparison', ["'PY'", "'Current'"])] } });
  visualsByPage[k] = [
    ...chrome(k),
    ...header(k, 'Executive Overview', 'Subtitle Executive'),
    ...slicers(k, [1407, 0, 1575, 1725, 165], ['Dim_Channel', 'ChannelGroup', 'Channel']),
    ...kpiRow(k, [
      ['Net Room Revenue', 'Net Room Revenue', [['Net Room Revenue YoY %', 'vs PY'], ['Net Room Revenue vs Plan %', 'vs Plan']], { units: 1000000, precision: 2 }],
      ['Room Revenue', 'Room Revenue', [['Room Revenue YoY %', 'vs PY'], ['Room Revenue vs Plan %', 'vs Plan']], { units: 1000000, precision: 2 }],
      ['Occupancy', 'Occupancy %', [['Occupancy YoY pts', 'vs PY'], ['Occupancy PY', 'PY']]],
      ['ADR', 'ADR', [['ADR YoY %', 'vs PY'], ['ADR PY', 'PY']]],
      ['RevPAR', 'RevPAR', [['RevPAR YoY %', 'vs PY'], ['RevPAR PY', 'PY']]],
      ['Bookings', 'Bookings', [['Bookings YoY %', 'vs PY'], ['Cancellation Rate', 'Cancel rate']], { units: 1 }],
    ]),
    trend,
    table(k, 'hotels', [1218, 291, 672, 495], [
      ['Dim_Hotel[HotelName]', 'Hotel'], ['[Net Room Revenue]', 'Net Rev'], ['[Net Room Revenue YoY %]', 'vs PY'],
      ['[Net Room Revenue vs Plan %]', 'vs Plan'], ['[Occupancy %]', 'Occ'], ['[RevPAR]', 'RevPAR'],
    ], { title: 'Hotel performance', subtitle: 'Net room revenue, ranked', totals: true, sortBy: '[Net Room Revenue]', rowPadding: 9, alt: 'Hotel performance table ranked by net room revenue' }),
    mix,
    table(k, 'cancel_shift', [954, 804, 246, 252], [
      ['Dim_Channel[ChannelGroup]', 'Channel'], ['[Cancellation Rate PY]', 'PY'], ['[Cancellation Rate]', 'Now'],
    ], { title: 'Cancel rate', subtitle: 'PY → now', sortBy: '[Cancellation Rate]', fontSize: 10, rowPadding: 4, alt: 'Cancellation rate by channel, PY vs now' }),
    ...insight(k, [1218, 804, 672, 252], 'Executive'),
  ];
  interactions[k] = [];
}

// Page 2 — Channels & Cancellations
{
  const k = 'channels';
  // ponytail: whole heatmap drawn by the [Cancel Heatmap SVG] measure (mockup look; pivot gradients could not match it)
  const heat = container(`${k}-heat`, [1218, 290, 672, 428], {
    visualType: 'image',
    objects: {
      image: [{ properties: { sourceType: S('imageData'), sourceField: { expr: mea('Cancel Heatmap SVG') }, fit: S('Fit'), transparency: D(0), effects: B(false) } }],
    },
    visualContainerObjects: { ...vco({ title: 'What drives cancellations', subtitle: { expr: mea('Subtitle Cancel Drivers') }, alt: 'Heatmap of cancellation rate by lead time band and deposit type' }) },
  });
  const cancelChart = container(`${k}-cancel`, [330, 290, 870, 428], {
    visualType: 'clusteredColumnChart',
    query: {
      queryState: {
        Category: { projections: [proj(col('Dim_Channel', 'ChannelGroup'))] },
        Y: { projections: [proj(mea('Cancellation Rate PY'), 'PY'), proj(mea('Cancellation Rate'), 'Now')] },
      },
      sortDefinition: { sort: [{ field: mea('Cancellation Rate'), direction: 'Descending' }], isDefaultSort: true },
    },
    objects: {
      dataPoint: [fillFor(`${M}.Cancellation Rate PY`, '#C9D6E8'), fillFor(`${M}.Cancellation Rate`, '#104C97')],
      labels: [{ properties: { show: B(true), fontSize: D(10), color: C('#0F1E33') } }],
      legend: [{ properties: { show: B(true), position: S('TopRight'), fontSize: D(10), labelColor: C('#5A6577') } }],
      valueAxis: [{ properties: { show: B(false), gridlineShow: B(false) } }],
      categoryAxis: [{ properties: { ...axisFont, fontSize: D(11), showAxisTitle: B(false) } }],
    },
    visualContainerObjects: vco({ title: 'Cancellation rate by channel', subtitle: 'Share of bookings canceled before arrival', alt: 'Cancellation rate by channel group, PY vs now' }),
  });
  visualsByPage[k] = [
    ...chrome(k),
    ...header(k, 'Channels & Cancellations', 'Subtitle Channels'),
    ...slicers(k, [1407, 0, 1575, 1725, 165], ['Dim_Channel', 'ChannelGroup', 'Channel']),
    ...kpiRow(k, [
      ['Bookings', 'Bookings', [['Bookings YoY %', 'vs PY'], ['Canceled Bookings', 'Canceled']], { units: 1 }],
      ['Cancellation rate', 'Cancellation Rate', [['Cancellation Rate YoY pts', 'vs PY'], ['Cancellation Rate PY', 'PY']]],
      ['Revenue lost', 'Revenue Lost to Cancellations', [['Revenue Lost YoY %', 'vs PY'], ['Revenue Lost PY', 'PY']], { units: 1000000, precision: 2 }],
      ['Commission cost', 'Commission Cost', [['Commission Cost YoY %', 'vs PY'], ['Commission %', '% of room rev.']], { units: 1000000, precision: 2 }],
      ['Direct booking share', 'Direct Booking Share', [['Direct Booking Share YoY pts', 'vs PY'], ['Direct Booking Share PY', 'PY']]],
      ['Avg lead time', 'Avg Lead Time', [['Avg Lead Time YoY days', 'vs PY'], ['Avg Lead Time PY', 'PY']]],
    ]),
    cancelChart,
    heat,
    table(k, 'economics', [330, 735, 870, 321], [
      ['Dim_Channel[ChannelGroup]', 'Channel'], ['[Booking Share]', 'Bookings'], ['[ADR]', 'ADR'], ['[Commission %]', 'Commission'],
      ['[Net ADR]', 'Net ADR'], ['[Net Room Revenue YoY %]', 'Net Rev vs PY'],
    ], { title: 'Channel economics', subtitle: 'Net ADR = room revenue after commission, per room night', sortBy: '[Booking Share]', rowPadding: 10, alt: 'Channel economics table' }),
    ...insight(k, [1218, 735, 672, 321], 'Channels'),
  ];
  interactions[k] = [];
}

// Page 3 — Guest Insights
{
  const k = 'guests';
  const trend = container(`${k}-trend`, [330, 290, 870, 428], {
    visualType: 'lineClusteredColumnComboChart',
    query: {
      queryState: {
        Category: { projections: [proj(col('Dim_Date', 'MonthName'))] },
        Y: { projections: [proj(mea('EU Winter Holiday Band'), 'EU winter holidays')] },
        Y2: { projections: [proj(mea('Europe Share of Room Nights'), 'Current year'), proj(mea('Europe Share of Room Nights PY'), 'Last year')] },
      },
      sortDefinition: { sort: [{ field: col('Dim_Date', 'MonthName'), direction: 'Ascending' }], isDefaultSort: true },
    },
    objects: {
      dataPoint: [{ properties: { defaultColor: C('#E3E9F2') } }, fillFor(`${M}.EU Winter Holiday Band`, '#E3E9F2'), fillFor(`${M}.Europe Share of Room Nights`, '#104C97'), fillFor(`${M}.Europe Share of Room Nights PY`, '#8FA6C6')],
      lineStyles: [
        { properties: { strokeWidth: D(3), showMarker: B(true), markerSize: D(5) }, selector: { metadata: `${M}.Europe Share of Room Nights` } },
        { properties: { strokeWidth: D(2), showMarker: B(false), lineStyle: S('dashed') }, selector: { metadata: `${M}.Europe Share of Room Nights PY` } },
      ],
      legend: [{ properties: { show: B(true), position: S('TopRight'), fontSize: D(10), labelColor: C('#5A6577') } }],
      valueAxis: [{ properties: { ...axisFont, show: B(false), gridlineShow: B(false), start: D(0), end: D(0.6), sharedAxis: B(false), secShow: B(true), secStart: D(0), secFontSize: D(10), secLabelColor: C('#5A6577') } }],
      categoryAxis: [{ properties: { ...axisFont, showAxisTitle: B(false), innerPadding: L('5L') } }],
    },
    visualContainerObjects: vco({ title: 'European guests at our resorts', subtitle: 'Share of resort room nights from Europe; shaded months have EU winter holidays', alt: 'European share of resort room nights by month, selected year vs prior year' }),
  }, { filterConfig: { filters: [visFilter(`${k}-trend-resort`, 'Dim_Hotel', 'HotelType', ["'Resort'"])] } });

  const topN = {
    name: 'Filter' + hex('f-guests-top8').slice(0, 20) + '0000',
    field: col('Dim_Country', 'CountryName'),
    type: 'TopN',
    filter: {
      Version: 2,
      From: [
        { Name: 'subquery', Expression: { Subquery: { Query: {
          Version: 2,
          From: [{ Name: 'c', Entity: 'Dim_Country', Type: 0 }, { Name: 'r', Entity: 'Fact_RoomNight', Type: 0 }],
          Select: [{ Column: { Expression: { SourceRef: { Source: 'c' } }, Property: 'CountryName' }, Name: 'field' }],
          OrderBy: [{ Direction: 2, Expression: { Aggregation: { Expression: { Column: { Expression: { SourceRef: { Source: 'r' } }, Property: 'BookingID' } }, Function: 5 } } }],
          Top: 8,
        } } }, Type: 2 },
        { Name: 'd', Entity: 'Dim_Country', Type: 0 },
      ],
      Where: [{ Condition: { In: { Expressions: [{ Column: { Expression: { SourceRef: { Source: 'd' } }, Property: 'CountryName' } }], Table: { SourceRef: { Source: 'subquery' } } } } }],
    },
    howCreated: 'User',
  };

  visualsByPage[k] = [
    ...chrome(k),
    ...header(k, 'Guest Insights', 'Subtitle Guests'),
    ...slicers(k, [1407, 0, 1575, 1725, 165], ['Dim_Country', 'Region', 'Region']),
    ...kpiRow(k, [
      ['Completed stays', 'Completed Stays', [['Completed Stays YoY %', 'vs PY'], ['Unique Guests', 'Unique guests']], { units: 1 }],
      ['Repeat guests', 'Repeat Guest %', [['Repeat Guest YoY pts', 'vs PY'], ['Repeat Guest PY', 'PY']]],
      ['Avg length of stay', 'Avg Length of Stay', [['Avg Length of Stay YoY %', 'vs PY'], ['Avg Length of Stay PY', 'PY']]],
      ['Spend per stay', 'Spend per Stay', [['Spend per Stay YoY %', 'vs PY']]],
      ['Ancillary revenue', 'Ancillary Revenue', [['Ancillary Revenue YoY %', 'vs PY'], ['Ancillary per Night', 'Per night']], { units: 1000000, precision: 2 }],
      ['Avg review score', 'Avg Review Score', [['Avg Review Score PY', 'PY'], ['Review Response Rate', 'Review rate']]],
    ]),
    trend,
    table(k, 'markets', [1218, 290, 672, 428], [
      ['Dim_Country[CountryName]', 'Nationality'], ['[Room Night Share]', 'Share'], ['[Room Nights Sold YoY %]', 'vs PY'],
    ], { title: 'Top source markets', subtitle: 'Share of room nights by guest nationality', sortBy: '[Room Night Share]', dataBar: '[Room Night Share]', rowPadding: 5, filters: [topN], alt: 'Top 8 guest nationalities by share of room nights' }),
    table(k, 'segments', [330, 735, 870, 321], [
      ['Fact_Booking[Guest Group]', 'Segment'], ['[Share of Stays]', 'Stays'], ['[Share of Spend]', 'Spend'],
      ['[Avg Length of Stay]', 'Nights'], ['[Spend per Stay]', 'Spend/Stay'], ['[Avg Lead Time (Stays)]', 'Lead time'],
    ], { title: 'Guest segments', subtitle: 'Share of completed stays and guest spend', sortBy: '[Share of Spend]', rowPadding: 5, alt: 'Guest segments by share of stays and spend' }),
    ...insight(k, [1218, 735, 672, 321], 'Guests'),
  ];
  interactions[k] = [];
}

// ---------- write ----------
const pagesDir = path.join(DEF, 'pages');
for (const d of fs.readdirSync(pagesDir)) {
  if (d !== 'pages.json') fs.rmSync(path.join(pagesDir, d), { recursive: true, force: true });
}
const write = (p, obj) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n'); };
for (const p of PAGES) {
  const page = {
    $schema: SCHEMA_PAGE, name: p.id, displayName: p.name, displayOption: 'FitToPage', height: 1080, width: 1920,
    objects: { background: [{ properties: { color: C('#F4F6F9'), transparency: D(0) } }], outspace: [{ properties: { color: C('#F4F6F9') } }] },
  };
  if (interactions[p.key].length) page.visualInteractions = interactions[p.key].map(([s, t]) => ({ source: hex(s), target: hex(t), type: 'NoFilter' }));
  write(path.join(pagesDir, p.id, 'page.json'), page);
  for (const v of visualsByPage[p.key]) write(path.join(pagesDir, p.id, 'visuals', v.name, 'visual.json'), v);
}
write(path.join(pagesDir, 'pages.json'), {
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json',
  pageOrder: PAGES.map(p => p.id), activePageName: PAGES[0].id,
});

// theme: register user theme as custom theme
const THEME = 'Saola_Seafoam_Theme.json';
const theme = JSON.parse(fs.readFileSync(path.join(__dirname, '..', THEME), 'utf8'));
theme.name = THEME;
write(path.join(ROOT, 'StaticResources', 'RegisteredResources', THEME), theme);
const reportPath = path.join(DEF, 'report.json');
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
report.themeCollection.customTheme = { name: THEME, reportVersionAtImport: report.themeCollection.baseTheme.reportVersionAtImport, type: 'RegisteredResources' };
report.resourcePackages = report.resourcePackages.filter(r => r.name !== 'RegisteredResources');
report.resourcePackages.push({ name: 'RegisteredResources', type: 'RegisteredResources', items: [{ name: THEME, path: THEME, type: 'CustomTheme' }] });
write(reportPath, report);
console.log('pages:', PAGES.map(p => `${p.name}=${visualsByPage[p.key].length}`).join(', '));
