'use strict';

globalThis.packwellClayUI = function makeClayUI(React, model, weather, outfitUI, Transfer) {
  const { createElement: h, useEffect, useState } = React;
  const shortDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' });
  const { DailyOutfitSheet } = outfitUI;
  const dateValue = date => new Date(date + 'T00:00:00Z');
  const dateRange = dates => dates ? shortDate.format(dateValue(dates.start)) + ' – ' + shortDate.format(dateValue(dates.end)) + ', ' + dates.end.slice(0, 4) : 'Choose your trip dates';
  const plannedFits = outfit => [outfit, ...(outfit.extraFits ?? [])].filter(fit => fit.top?.trim() || fit.bottom?.trim());
  const fitSummary = outfit => plannedFits(outfit).map(fit => [fit.top?.trim(), fit.bottom?.trim()].filter(Boolean).join(' · ')).join('\n');

  const art = globalThis.packwellArt;
  function Illustration({ name, kit }) {
    return h('img', { className: 'piece', src: art.item(name, kit), width: 42, height: 42, alt: '' });
  }

  function Button({ children, onClick, primary, ...props }) {
    return h('button', { type: 'button', className: primary ? 'btn primary' : 'btn', onClick, ...props }, children);
  }

  function Glyph({ name }) {
    return h('span', { className: 'glyph ' + name, 'aria-hidden': true });
  }

  function Shell({ state, home, onBack, onManage, children }) {
    const [phone, setPhone] = useState(() => window.matchMedia('(max-width:670px)').matches);
    useEffect(() => {
      const media = window.matchMedia('(max-width:670px)');
      const update = () => setPhone(media.matches);
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }, []);
    return h('div', { className: phone ? 'clay-shell phone' : 'clay-shell', 'data-palette': 'graphite' },
      h('div', { className: 'app clay-app' },
        h('header', { className: 'tripbar' }, home
          ? h(React.Fragment, null,
              h('span', { className: 'brand' }, 'Packwell'),
              h('button', { type: 'button', className: 'inventory', onClick: onManage }, h(Glyph, { name: 'manage' }), 'My items'))
          : h(React.Fragment, null,
              h('button', { type: 'button', className: 'return', onClick: onBack }, h('span', { 'aria-hidden': true }, '‹'), 'Back to trip'),
              h('span', { className: 'tripname' }, state.trip || state.location?.label || 'Packwell'))),
        h('main', { className: 'main clay-main' }, children)));
  }

  function PageHeading({ title, description, children }) {
    return h('div', { className: 'page-head' },
      h('div', null, h('h1', null, title), description && h('p', null, description)), children);
  }

  function Progress({ packed, planned }) {
    const percent = planned ? Math.round(packed / planned * 100) : 0;
    return h('div', { className: 'progress', role: 'progressbar', 'aria-label': 'Packing progress', 'aria-valuemin': 0, 'aria-valuemax': planned || 1, 'aria-valuenow': packed },
      h('div', { style: { width: percent + '%' } }));
  }

  function Weather({ state }) {
    const [forecast, setForecast] = useState(null);
    const [failed, setFailed] = useState(false);
    const [retry, setRetry] = useState(0);
    const place = state.location;
    const dates = state.tripDates;
    const valid = Number.isFinite(place?.latitude) && Number.isFinite(place?.longitude) && dates;
    useEffect(() => {
      setForecast(null);
      setFailed(false);
      if (!valid) return;
      const controller = new AbortController();
      weather.loadWeather(place, dates, controller.signal).then(result => {
        if (!controller.signal.aborted) setForecast(result);
      }).catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
      return () => controller.abort();
    }, [place, dates, retry, valid]);
    function weatherIcon(description) {
      const text = description.toLowerCase();
      if (/snow/.test(text)) return '❄';
      if (/rain|drizzle|storm/.test(text)) return '☂';
      if (/cloud|fog/.test(text)) return '☁';
      return '☀';
    }
    let message;
    if (!valid) message = 'Choose a city in Edit trip to see the forecast.';
    else if (failed) message = 'The forecast is unavailable right now.';
    else if (!forecast) message = 'Loading the forecast…';
    else if (!forecast.days.length) message = dates.end < forecast.today ? 'These trip dates have passed.' : 'The forecast is available up to ' + weather.forecastWindow + ' days ahead.';
    return h('section', null,
      h('div', { className: 'section-heading' }, h('h2', null, 'Weather'), forecast?.days.length > 0 && h('span', null, forecast.unit + ' · ' + forecast.days.length + ' days')),
      h('div', { className: 'weather' }, message
        ? h('div', { className: 'weather-message', role: 'status' }, message, failed && h(Button, { onClick: () => setRetry(value => value + 1) }, 'Retry'))
        : h(React.Fragment, null,
            h('div', { className: 'weather-grid', tabIndex: 0, role: 'region', 'aria-label': 'Daily weather' }, forecast.days.map(day => h('div', { className: 'day', key: day.date },
              h('div', { className: 'date' }, shortDate.format(dateValue(day.date))),
              h('div', { className: 'weather-icon', role: 'img', 'aria-label': day.description, title: day.description }, weatherIcon(day.description)),
              h('div', { className: 'temps' }, Number.isFinite(day.high) ? Math.round(day.high) + '°' : '–', ' ', h('small', null, Number.isFinite(day.low) ? Math.round(day.low) + '°' : '–')),
              Number.isFinite(day.rain) && h('div', { className: 'rain' }, day.rain + '% rain/snow')))),
            (forecast.days[0].date > dates.start || forecast.days.at(-1).date < dates.end) && h('p', { className: 'weather-footer' }, 'Forecast shown for the trip days currently available.'),
            h('a', { className: 'weather-footer', href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener noreferrer' }, 'Weather by Open-Meteo'))));
  }

  function History({ trips }) {
    const [expanded, setExpanded] = useState(null);
    return h('section', null,
      h('div', { className: 'section-heading' }, h('h2', null, 'Past trips')),
      !trips.length && h('p', { className: 'empty-state' }, 'Your previous trips will appear here.'),
      trips.map(trip => h('div', { key: trip.id },
        h('button', { type: 'button', className: 'history', 'aria-expanded': expanded === trip.id, onClick: () => setExpanded(expanded === trip.id ? null : trip.id) },
          h('span', { className: 'hist-icon' }, h(Glyph, { name: 'pack' })),
          h('span', null, h('b', null, trip.trip || trip.location?.label || 'Past trip'),
            h('span', { className: 'history-meta' }, trip.location?.label),
            h('span', { className: 'history-meta' }, dateRange(trip.tripDates)),
            h('span', { className: 'status' }, (trip.packed ?? 0) + ' of ' + (trip.planned ?? 0) + ' packed')),
          h('span', { className: 'chev', 'aria-hidden': true }, expanded === trip.id ? '⌄' : '›')),
        expanded === trip.id && h('div', { className: 'history-details' },
          (trip.items ?? []).length > 0 && h('h3', null, 'Packing list'),
          (trip.items ?? []).map(item => h('p', { key: item.id }, item.name, item.quantity > 0 && ' × ' + item.quantity, item.wearToAirport && ' · Wear to airport')),
          model.outfitPieces(trip.outfits ?? []).length > 0 && h('h3', null, 'Outfits'),
          model.outfitPieces(trip.outfits ?? []).map(piece => h('p', { key: piece.key }, piece.label + ' · ' + piece.name))))));
  }

  function Home({ state, progress, onNewTrip, onEditTrip, onNavigate }) {
    const { packed, planned } = progress;
    const ready = planned > 0 && packed === planned && state.listDone;
    const scene = art.sceneFor(state.location?.label);
    const daily = model.activeOutfits(state).filter(outfit => outfit.date);
    const steps = [
      ['outfits', 'Daily outfits', daily.filter(o => plannedFits(o).length).length + ' of ' + daily.length + ' days planned', Boolean(state.outfitsDone)],
      ['list', 'Packing list', planned + ' selected', Boolean(state.listDone)],
      ['pack', 'Pack bag', packed + ' of ' + planned + ' items packed', ready],
    ];
    return h(React.Fragment, null,
      h('div', { className: 'topline' }, h('span', { className: 'crumb' }, 'Upcoming trip'), h('button', { type: 'button', className: 'link', onClick: onNewTrip }, '+ New trip')),
      h('div', { className: 'current-trip' },
        h('div', { className: 'trip-heading' },
          h('div', null, h('h1', null, state.trip || state.location?.label || 'Where to next?'),
            h('div', { className: 'meta' }, state.trip && h('span', null, state.location?.label), h('span', null, dateRange(state.tripDates)))),
          h('button', { type: 'button', className: 'edit-trip', 'aria-label': 'Edit trip', onClick: onEditTrip }, state.tripDates ? 'Edit' : 'Plan trip')),
        scene && h('img', { className: 'destination', src: scene, alt: '' }),
        h('section', { className: 'trip-progress' },
          h('div', { className: 'progress-title' }, h('span', null, 'Packing status'), h('span', { className: 'status-label' }, ready ? 'Ready' : packed ? 'In progress' : 'Not started')),
          h('div', { className: 'metric-row' }, h('div', null, h('span', { className: 'metric' }, planned - packed), h('span', { className: 'metric-unit' }, planned - packed === 1 ? 'item left' : 'items left')), h('span', { className: 'metric-note' }, packed + ' of ' + planned + ' packed')),
          h(Progress, progress),
          h(Button, { primary: true, onClick: () => onNavigate(state.listDone && planned ? 'pack' : 'list') },
            !planned ? 'Make packing list' : !state.listDone ? 'Finish packing list' : ready ? 'Review packed items' : packed ? 'Continue packing' : 'Start packing')),
        h('div', { className: 'section-heading' }, h('h2', null, 'Trip preparation'), h('span', null, steps.filter(step => step[3]).length + ' of 3 complete')),
        h('div', { className: 'steps' }, steps.map(([screen, title, subtitle, done]) => h('button', { type: 'button', className: 'step-row', key: screen, onClick: () => onNavigate(screen) },
          h('span', { className: 'step-symbol' + (done ? ' success' : '') }, done ? '✓' : h(Glyph, { name: screen })),
          h('span', null, h('strong', null, title), h('small', null, subtitle)),
          done ? h('span', { className: 'step-state' }, 'Complete') : h('span', { className: 'step-state pending' }, screen === 'pack' && packed ? 'In progress' : ''),
          h('span', { className: 'chev', 'aria-hidden': true }, '›')))),
        h(Weather, { state })),
      h(History, { trips: state.history ?? [] }));
  }

  function OutfitRow({ outfit, onEdit, special }) {
    const summary = fitSummary(outfit);
    const art = h('span', { className: 'wardrobe-thumbs' }, plannedFits(outfit).flatMap((fit, i) =>
      [fit.top, fit.bottom].filter(name => name?.trim()).map((name, j) => h(Illustration, { key: i + '-' + j, name }))));
    return special
      ? h('button', { type: 'button', className: 'outfit-cat', onClick: event => onEdit(outfit, event.currentTarget) },
          h('strong', null, model.outfitLabel(outfit)), h('small', null, art, summary || 'Not planned'), h('span', { className: 'open-ctl', 'aria-hidden': true }, '›'))
      : h('article', { className: 'fit', id: 'day-' + outfit.date, tabIndex: -1 },
          h('div', { className: 'fit-date' }, h('span', { className: 'weekday' }, weekday.format(dateValue(outfit.date))), h('span', { className: 'daynum' }, Number(outfit.date.slice(-2)))),
          h('p', { className: summary ? undefined : 'empty' }, art, summary || 'No outfit planned'),
          h('button', { type: 'button', className: 'link', 'aria-label': 'Edit outfit for ' + model.outfitLabel(outfit), onClick: event => onEdit(outfit, event.currentTarget) }, summary ? 'Edit' : '+ Add outfit'));
  }

  function ClayPlanner({ state, onBack, onFinish, onSaveDailyOutfit, onQuantityChange, onQuantityAdjust }) {
    const [editing, setEditing] = useState(null);
    const [underwear, setUnderwear] = useState(false);
    const daily = model.activeOutfits(state).filter(outfit => outfit.date);
    const required = state.outfits.filter(outfit => outfit.required);
    const garments = state.categories.find(category => category.name === 'Undergarments');
    const edit = (outfit, trigger) => setEditing({ outfit, trigger });
    return h(Shell, { state, onBack },
      h(PageHeading, { title: 'Daily outfits', description: 'Plan your looks and travel fits.' }, h(Button, { primary: true, onClick: onFinish }, 'Finish outfits')),
      h('div', { className: 'outfit-categories' },
        required.map(outfit => h(OutfitRow, { key: outfit.id, outfit, special: true, onEdit: edit })),
        garments && h('button', { type: 'button', className: 'outfit-cat', 'aria-expanded': underwear, onClick: () => setUnderwear(value => !value) },
          h('strong', null, 'Undergarments'), h('small', null, garments.items.filter(item => item.pack).length + ' selected'), h('span', { className: 'open-ctl', 'aria-hidden': true }, underwear ? '⌄' : '›'))),
      underwear && garments && h('section', { className: 'undergarments' },
        h('h2', null, 'Undergarments'),
        garments.items.map(item => h('div', { className: 'item', key: item.id },
          h('label', { className: 'itemname', htmlFor: 'quantity-' + item.id }, item.name),
          h('button', { type: 'button', className: 'quantity-step', 'aria-label': 'Decrease ' + item.name, onClick: () => onQuantityAdjust(garments.id, item.id, -1) }, '−'),
          h('input', { className: 'qty', type: 'number', inputMode: 'numeric', min: 0, value: item.quantity ?? 0, id: 'quantity-' + item.id, onChange: event => onQuantityChange(garments.id, item.id, event.target.value) }),
          h('button', { type: 'button', className: 'quantity-step', 'aria-label': 'Increase ' + item.name, onClick: () => onQuantityAdjust(garments.id, item.id, 1) }, '+')))),
      h('div', { className: 'section-heading' }, h('h2', null, 'Daily outfits'), h('span', null, daily.filter(outfit => plannedFits(outfit).length).length + ' of ' + daily.length + ' planned')),
      daily.length > 0 && h('div', { className: 'datestrip', 'aria-label': 'Jump to day' }, daily.map(outfit =>
        h('button', { type: 'button', key: outfit.id, onClick: () => document.getElementById('day-' + outfit.date)?.focus(),
          'aria-label': model.outfitLabel(outfit), className: plannedFits(outfit).length ? 'filled' : '' },
          weekday.format(dateValue(outfit.date)), h('strong', null, dateValue(outfit.date).getUTCDate())))),
      h('div', { className: 'outfits' }, daily.map(outfit => h(OutfitRow, { key: outfit.id, outfit, onEdit: edit }))),
      !daily.length && h('p', { className: 'empty-state' }, 'Add trip dates to plan your daily outfits.'),
      editing && h(DailyOutfitSheet, {
        key: editing.outfit.id, ...editing, state,
        onCancel: () => setEditing(null),
        onSave: fits => { onSaveDailyOutfit(editing.outfit.id, fits); setEditing(null); },
      }));
  }

  function CatalogRow({ item, groupId, mode, onToggle, onEdit }) {
    const [expanded, setExpanded] = useState(false);
    const manage = mode === 'manage';
    const checked = mode === 'pack' ? item.packed : item.pack;
    const id = groupId + '-' + item.id;
    return h('div', null,
      h('div', { className: 'item' + (mode === 'pack' ? ' packing' : '') },
        !manage && h('input', { id, type: 'checkbox', checked: Boolean(checked), 'aria-label': (mode === 'pack' ? 'Mark ' + item.name + ' packed' : 'Pack ' + item.name), onChange: () => onToggle(item.isKit ? 'kits' : groupId, item, mode === 'pack' ? 'packed' : 'pack') }),
        h(Illustration, { name: item.name, kit: item.isKit }),
        manage
          ? h('button', { type: 'button', className: 'itemname', onClick: () => onEdit(item.isKit ? 'kits' : groupId, item) }, item.name)
          : h('label', { className: 'itemname', htmlFor: id }, h('span', { className: 'pack-label' }, item.name),
              item.quantity > 0 && h('span', { className: 'note' }, 'Quantity ' + item.quantity), item.note && h('span', { className: 'note' }, item.note)),
        item.isKit && item.contents?.length > 0 && h('button', { type: 'button', className: 'link', 'aria-expanded': expanded, 'aria-label': (expanded ? 'Hide' : 'View') + ' contents of ' + item.name, onClick: () => setExpanded(value => !value) }, expanded ? 'Hide items' : item.contents.length + ' items'),
        item.isKit && h('button', { type: 'button', className: 'link', 'aria-label': 'Edit kit ' + item.name, onClick: () => onEdit('kits', item) }, 'Edit kit'),
        manage && !item.isKit && h('button', { type: 'button', className: 'link', onClick: () => onEdit(groupId, item), 'aria-label': 'Edit ' + item.name }, 'Edit')),
      expanded && h('ul', { className: 'kit-list' }, item.contents.map((name, index) => h('li', { key: index }, name))));
  }

  function ClayCatalog({ state, mode, progress, onToggle, onEditItem, onAddItem, onAddCategory, onAddKit, onReset, onRestore, onApplyBackup, onFinishList, onSwipe, onOutfitPacked, onNavigate }) {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState(mode === 'pack' && progress.planned > progress.packed ? 'Remaining' : 'All');
    const [collapsed, setCollapsed] = useState(() => new Set(mode === 'list' ? ['outfit-pieces', ...model.catalogGroups(state).map(group => group.id)] : []));
    const manage = mode === 'manage';
    const packing = mode === 'pack';
    const pieces = model.outfitChecklist(model.activeOutfits(state));
    const groups = model.catalogGroups(state);
    const search = query.trim().toLowerCase();
    const filters = packing ? ['All', 'Remaining', 'Done'] : ['All', 'Selected'];
    function visible(item) {
      if (packing && !item.pack) return false;
      if (filter === 'Remaining' && item.packed) return false;
      if (filter === 'Done' && !item.packed) return false;
      if (filter === 'Selected' && !item.pack) return false;
      return !search || [item.name, item.note, ...(item.contents ?? [])].filter(Boolean).join(' ').toLowerCase().includes(search);
    }
    const shown = groups.map(group => ({ ...group, all: group.items.filter(item => !packing || item.pack), items: group.items.filter(visible) })).filter(group => manage && !search && filter === 'All' || group.items.length);
    const shownPieces = !manage ? pieces.filter(piece => (!search || piece.name.toLowerCase().includes(search)) && (filter !== 'Remaining' || !piece.packed) && (filter !== 'Done' || piece.packed)) : [];
    const counts = { All: progress.planned, Remaining: progress.planned - progress.packed, Done: progress.packed };
    const sectionIds = shown.map(group => group.id);
    if (shownPieces.length) sectionIds.push('outfit-pieces');
    const allClosed = sectionIds.every(id => collapsed.has(id));
    function heading(id, name, entries) {
      const closed = collapsed.has(id);
      const count = entries.filter(item => packing ? item.packed : id === 'outfit-pieces' || item.pack).length;
      const status = filter === 'Remaining' ? (entries.length - count) + ' left' : count + ' / ' + entries.length;
      function toggle() {
        const next = new Set(collapsed);
        if (closed) next.delete(id); else next.add(id);
        setCollapsed(next);
      }
      return h('div', { className: 'group-head' },
        h('button', { type: 'button', className: 'collapse-btn', 'aria-expanded': !closed, onClick: toggle },
          h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round', 'aria-hidden': true },
            h('path', { d: art.category(name) })),
          h('h2', null, name), !manage && h('span', null, status), h('span', { 'aria-hidden': true }, closed ? '›' : '⌄')),
        manage && h(Button, { onClick: () => onAddItem(id) }, '+ Item'));
    }
    const selectors = h('div', { className: packing ? 'filters bag-filters' : 'filters', role: 'group', 'aria-label': 'Filter items' },
      filters.map(name => h('button', { type: 'button', key: name, className: filter === name ? 'on' : undefined,
        'aria-pressed': filter === name, onClick: () => { setFilter(name); setCollapsed(new Set()); } },
        name, packing && h('span', null, ' ' + counts[name]))));
    const [lastChange, setLastChange] = useState(null);
    function toggleItem(groupId, item, field) {
      if (packing) setLastChange({ groupId, id: item.id, packed: !item.packed });
      onToggle(groupId, item, field);
    }
    function togglePiece(piece) {
      setLastChange({ key: piece.key, packed: !piece.packed });
      onOutfitPacked(piece);
    }
    const changed = lastChange && (lastChange.key
      ? pieces.find(piece => piece.key === lastChange.key)
      : groups.flatMap(group => group.items).find(item => item.id === lastChange.id));
    function undo() {
      if (lastChange.key) onOutfitPacked(changed);
      else onToggle(lastChange.groupId, changed, 'packed');
      setLastChange(null);
    }
    const airport = packing ? state.categories.flatMap(group => group.items.filter(item => item.wearToAirport).map(item => ({ groupId: group.id, item }))) : [];
    return h(React.Fragment, null,
      h(PageHeading, { title: packing ? 'Pack bag' : manage ? 'My items' : 'Packing list', description: packing ? null : manage ? 'Reusable items and kits.' : 'Select items for your trip.' },
        packing ? h(Button, { onClick: () => { setLastChange(null); onReset(); } }, 'Reset checks') : !manage && h(Button, { primary: true, onClick: onFinishList }, 'Finish list')),
      packing && selectors,
      manage && h('div', { className: 'manage-tools' },
        h(Button, { onClick: onAddCategory }, '+ Category'), h(Button, { onClick: onAddKit }, '+ Kit'), h(Button, { onClick: onRestore }, 'Restore items')),
      h('div', { className: packing ? 'list-tools pack-search' : 'list-tools' },
        h('input', { type: 'search', className: 'search', placeholder: 'Search items', 'aria-label': 'Search items', value: query, onChange: event => { setQuery(event.target.value); setCollapsed(new Set()); } }),
        !packing && !manage && selectors,
        !packing && !manage && h('button', { type: 'button', className: 'link', onClick: onSwipe }, 'Swipe items')),
      airport.length > 0 && h('section', { className: 'airport-items' }, h('h2', null, 'Wear to airport'), airport.map(({ groupId, item }) => h('button', { type: 'button', className: 'link', key: item.id, onClick: () => onEditItem(groupId, item) }, item.name))),
      sectionIds.length > 0 && h('div', { className: 'fold-bar' },
        h('span', { role: 'status' }, packing ? (counts.Remaining ? counts.Remaining + ' left' : 'All packed') : counts.All + ' selected'),
        h('button', { type: 'button', className: 'link', onClick: () => setCollapsed(new Set(allClosed ? [] : sectionIds)) },
          allClosed ? 'Expand all' : 'Collapse all')),
      h('div', { className: 'check-grid' },
        shownPieces.length > 0 && h('section', { className: 'group' }, heading('outfit-pieces', 'Outfits to pack', pieces),
          !packing && !collapsed.has('outfit-pieces') && h('button', { type: 'button', className: 'link', onClick: () => onNavigate('outfits') }, 'Edit in Daily outfits'),
          !collapsed.has('outfit-pieces') && shownPieces.map(piece => h('div', { className: packing ? 'item packing' : 'item', key: piece.key },
            packing && h('input', { type: 'checkbox', id: 'piece-' + piece.key, checked: Boolean(piece.packed), 'aria-label': 'Mark ' + piece.name + ', ' + piece.field + ', packed', onChange: () => togglePiece(piece) }),
            h(Illustration, { name: piece.name }),
            h(packing ? 'label' : 'span', { className: 'itemname', htmlFor: packing ? 'piece-' + piece.key : undefined }, h('span', { className: 'pack-label' }, piece.name), h('span', { className: 'note' }, piece.matches.length > 1 ? 'Worn in ' + piece.matches.length + ' fits' : piece.label + ' · ' + piece.field))))),
        shown.map(group => {
          const closed = collapsed.has(group.id);
          return h('section', { className: 'group', key: group.id },
            heading(group.id, group.name, group.all),
            !closed && group.items.map(item => h(CatalogRow, { key: item.id, item, groupId: group.id, mode, onToggle: toggleItem, onEdit: onEditItem })),
            !closed && !group.items.length && h('p', { className: 'empty-state' }, 'Add your first item.'));
        })),
      !shown.length && !shownPieces.length && h('p', { className: 'empty-state', role: 'status' }, search || filter === 'Selected' ? 'No matching items.' :
        !counts.All ? 'Select items in Packing list to start your checklist.' :
        filter === 'Remaining' ? 'Nothing left to pack. All items are done.' : 'Nothing packed yet. Check items in Remaining to see them here.'),
      changed && Boolean(changed.packed) === lastChange.packed && h('div', { className: 'undo' },
        h('span', { role: 'status' }, changed.name + (changed.packed ? ' packed' : ' unpacked')),
        h('button', { type: 'button', className: 'link', onClick: undo }, 'Undo')),
      manage && h('div', { className: 'transfer-section' }, h(Transfer, { state, onApply: onApplyBackup })));
  }

  function ClaySurface(props) {
    const { state, mode, onNavigate } = props;
    return h(Shell, { key: mode, state, home: mode === 'home', onBack: () => onNavigate('home'), onManage: () => onNavigate('manage') },
      mode === 'home' ? h(Home, props) : h(ClayCatalog, { key: mode, ...props }));
  }

  return { ClaySurface, ClayPlanner };
};
