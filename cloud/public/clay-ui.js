'use strict';

globalThis.packwellClayUI = function makeClayUI(React, model, weather, outfitUI, Transfer) {
  const { createElement: h, useEffect, useState } = React;
  const shortDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' });
  const { DailyOutfitSheet } = outfitUI;
  const dateValue = date => new Date(date + 'T00:00:00Z');
  const fullDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  function dateRange(dates) {
    if (!dates) return 'Choose your trip dates';
    const first = fullDate.format(dateValue(dates.start));
    if (dates.start === dates.end) return first;
    const sameYear = dates.start.slice(0, 4) === dates.end.slice(0, 4);
    return (sameYear ? shortDate.format(dateValue(dates.start)) : first) + ' – ' + fullDate.format(dateValue(dates.end));
  }
  const plannedFits = outfit => [outfit, ...(outfit.extraFits ?? [])].filter(fit => fit.top?.trim() || fit.bottom?.trim());
  const fitSummary = outfit => plannedFits(outfit).map(fit => [fit.top?.trim(), fit.bottom?.trim()].filter(Boolean).join(' · ')).join('\n');

  const art = globalThis.packwellArt;
  function picture(name, kit, image) {
    return /^data:image\/(webp|png);base64,/.test(image) ? image : art.item(name, kit);
  }
  function Illustration({ name, kit, image }) {
    return h('img', { className: 'piece', src: picture(name, kit, image), width: 42, height: 42, alt: '' });
  }

  // Keep one thumbnail per reusable item, outside archived trip snapshots.
  function withArtwork(state, change) {
    if (!change) return state;
    const illustrations = { ...state.illustrations };
    if (change.image) illustrations[change.id] = change.image;
    else delete illustrations[change.id];
    return { ...state, illustrations };
  }

  // Remove only edge-connected paper so white details inside an outline survive.
  function cropArtwork({ data, width: w, height: h }) {
    const queue = new Int32Array(w * h);
    let end = 0;
    function clear(i) {
      const p = i * 4;
      if (!data[p+3] || Math.min(data[p], data[p+1], data[p+2]) < 236) return;
      data[p+3] = 0;
      queue[end++] = i;
    }
    for (let x = 0; x < w; x++) { clear(x); clear((h-1)*w+x); }
    for (let y = 0; y < h; y++) { clear(y*w); clear(y*w+w-1); }
    function neighbors(i, visit) {
      if (i % w) visit(i-1);
      if (i % w < w-1) visit(i+1);
      if (i >= w) visit(i-w);
      if (i < w*(h-1)) visit(i+w);
    }
    for (let k = 0; k < end; k++) neighbors(queue[k], clear);

    // Ignore isolated JPEG specks when fitting the object, but keep paired items.
    const seen = new Uint8Array(w*h);
    function collect(i) {
      if (seen[i] || !data[i*4+3]) return;
      seen[i] = 1;
      queue[end++] = i;
    }
    let left = w, top = h, right = -1, bottom = -1;
    for (let i = 0; i < w*h; i++) {
      if (seen[i] || !data[i*4+3]) continue;
      end = 0;
      collect(i);
      for (let k = 0; k < end; k++) neighbors(queue[k], collect);
      for (let k = 0; k < end; k++) {
        const index = queue[k], p = index*4;
        if (end < Math.max(4, w*h*0.0001)) {
          data[p+3] = 0;
          continue;
        }
        const x = index % w, y = Math.floor(index/w);
        left = Math.min(left,x);
        top = Math.min(top,y);
        right = Math.max(right,x);
        bottom = Math.max(bottom,y);
      }
    }
    if (right < left) throw Error('Empty illustration');
    return [left, top, right-left+1, bottom-top+1];
  }

  function artworkBox(width, height, size) {
    const scale = size * 0.84 / Math.max(width, height);
    const w = Math.round(width * scale), h = Math.round(height * scale);
    return [(size-w)/2, (size-h)/2, w, h];
  }

  // Ink inside the silhouette so an existing stroke isn't doubled on the outside.
  function inkArtwork({ data, width: size }) {
    const radius = Math.round(size * 1.55 / 48);
    const offsets = [];
    for (let y = -radius; y <= radius; y++) {
      for (let x = -radius; x <= radius; x++) {
        if (x*x + y*y <= radius*radius) offsets.push((y*size+x)*4);
      }
    }
    for (let p = 0; p < data.length; p += 4) {
      if (!data[p+3]) continue;
      const high = Math.max(data[p], data[p+1], data[p+2]);
      const low = Math.min(data[p], data[p+1], data[p+2]);
      const darkInk = high < 95 && high-low < 24;
      if (darkInk || offsets.some(offset => data[p+offset+3] < 128)) {
        data[p] = 57;
        data[p+1] = 55;
        data[p+2] = 53;
      }
    }
  }

  async function thumbnail(base64) {
    const image = new Image();
    image.src = 'data:image/jpeg;base64,' + base64;
    await image.decode();
    const source = document.createElement('canvas');
    source.width = image.naturalWidth;
    source.height = image.naturalHeight;
    const ctx = source.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, source.width, source.height);
    const crop = cropArtwork(pixels);
    ctx.putImageData(pixels, 0, 0);

    // Work at twice the saved resolution to smooth the outline when downsampling.
    const stage = document.createElement('canvas');
    stage.width = stage.height = 256;
    const paint = stage.getContext('2d');
    paint.imageSmoothingQuality = 'high';
    paint.drawImage(source, ...crop, ...artworkBox(crop[2], crop[3], stage.width));
    const icon = paint.getImageData(0, 0, stage.width, stage.height);
    inkArtwork(icon);
    paint.putImageData(icon, 0, 0);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    canvas.getContext('2d').drawImage(stage, 0, 0, 128, 128);
    return canvas.toDataURL('image/webp', 0.84);
  }

  function ArtworkEditor({ name, image, onChange, state }) {
    const [preview, setPreview] = useState('');
    const [details, setDetails] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const active = React.useRef(null);
    useEffect(() => () => active.current?.abort(), []);
    async function generate() {
      if (busy || !name.trim()) return;
      setError('');
      setBusy(true);
      const controller = new AbortController();
      active.current = controller;
      const timer = setTimeout(() => controller.abort(), 45000);
      let received = false;
      try {
        const response = await fetch('/api/illustration', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim().slice(0, 200), details }),
          signal: controller.signal
        });
        received = true;
        if (response.status === 422) {
          setError('The image service declined this description. You can still save the item.');
          return;
        }
        if (!response.ok) throw Error();
        const result = await thumbnail((await response.json()).image);
        const size = new TextEncoder().encode(JSON.stringify(state)).length;
        if (size + result.length > 950000) {
          setError('Too little sync space for a new picture. You can still save the item.');
        } else if (!controller.signal.aborted) setPreview(result);
      } catch {
        if (active.current !== controller) return;
        if (controller.signal.aborted) setError('Drawing took too long. Try again or save the current picture.');
        else if (!received && location.hostname === '127.0.0.1') {
          setError('Can’t reach the preview server. Run npm run dev:ai in the cloud folder and keep Terminal open.');
        } else if (!received) setError('Can’t reach Packwell. Check your connection and try again.');
        else setError('Couldn’t generate a picture. Try again or save with the current one.');
      } finally {
        clearTimeout(timer);
        setBusy(false);
      }
    }
    return h('div', { className: 'art-editor' },
      h('div', { className: 'art-swatch', 'aria-busy': busy },
        h('img', { width: 80, height: 80, src: preview || picture(name, false, image), alt: preview ? 'New illustration preview' : 'Current illustration' }),
        !preview && h('button', { type: 'button', className: 'art-brush', onClick: generate,
          disabled: busy || !name.trim(), 'aria-label': 'Generate illustration', title: 'Generate illustration' },
          h('svg', { width: 21, height: 21, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinejoin: 'round', 'aria-hidden': true },
            h('path', { d: 'M9 13 19 3q3-2 2 2L12 16ZM9 13q-4-1-5 4 0 2-2 3 9 3 10-4Z' })))),
      h('div', { role: 'status' }, busy ? 'Drawing…' : error && preview ? 'Showing the previous picture. ' + error : error || (preview ? 'New illustration' : '')),
      preview && h(React.Fragment, null,
        h('button', { type: 'button', className: 'art-use', disabled: busy, onClick: () => { onChange(preview); setPreview(''); setDetails(''); setError(''); } }, error ? 'Use previous picture' : 'Use illustration'),
        h('input', { value: details, maxLength: 300, placeholder: 'Optional details for another try', 'aria-label': 'Details for another try', onChange: e => setDetails(e.target.value) }),
        h('div', null,
          h('button', { type: 'button', disabled: busy, onClick: generate }, 'Try again'),
          h('button', { type: 'button', onClick: () => { active.current?.abort(); active.current = null; setPreview(''); setDetails(''); setError(''); } }, 'Discard preview'))),
      image && !preview && !busy && h('button', { type: 'button', onClick: () => onChange(null) }, 'Restore automatic picture'));
  }

  function Button({ children, onClick, primary, ...props }) {
    return h('button', { type: 'button', className: primary ? 'btn primary' : 'btn', onClick, ...props }, children);
  }

  function Glyph({ name }) {
    return h('span', { className: 'glyph ' + name, 'aria-hidden': true });
  }

  const overviewPaths = {
    pin: 'M20 10C20 15 12 22 12 22S4 15 4 10A8 8 0 1 1 20 10ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
    bag: 'M8 6V4Q8 2 10 2H14Q16 2 16 4V6 M5 6H19Q22 6 22 9V18Q22 21 19 21H5Q2 21 2 18V9Q2 6 5 6ZM7 6V21M17 6V21',
    shirt: 'M8 3Q12 10 16 3L23 7L20 12L17 10V21H7V10L4 12L1 7Z',
    list: 'M9 6H21M9 12H21M9 18H21M2 5L4 7L6 4M2 11L4 13L6 10M2 17L4 19L6 16',
    next: 'M9 5L16 12L9 19',
    calendar: 'M3 7Q3 4 6 4H18Q21 4 21 7V19Q21 21 18 21H6Q3 21 3 19ZM3 9H21M8 2V6M16 2V6',
    home: 'M3 11L12 3L21 11V22H15V15H9V22H3ZM9 22H15',
    tick: 'M3 12L9 18L21 6',
    spark: 'M8 8Q9 14 14 15Q9 16 8 22Q7 16 2 15Q7 14 8 8ZM17 2Q18 6 21 7Q18 8 17 12Q16 8 13 7Q16 6 17 2Z',
    items: 'M3 4H21V9H3ZM5 9V21H19V9M10 13H14',
    sun: 'M7 12A5 5 0 1 0 17 12A5 5 0 1 0 7 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
    check: 'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M7 12L10.5 15.5L17 8',
    cloud: 'M6 18A4 4 0 0 1 6 10A6 6 0 0 1 18 10A4 4 0 0 1 18 18Z',
    rain: 'M6 14A4 4 0 0 1 6 6A6 6 0 0 1 18 6A4 4 0 0 1 18 14ZM8 17L7 20M13 17L12 20M18 17L17 20',
    edit: 'M15 5L19 9M4 20L9 19L21 7L17 3L5 15Z',
    snow: 'M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7L15 4M9 20L12 17L15 20',
  };
  function overviewIcon(name, size = 21) {
    return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
      strokeWidth: name === 'tick' ? 3.2 : size > 23 ? 1.35 : 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      h('path', { d: overviewPaths[name] }));
  }

  function Shell({ state, home, library, onBack, past, children }) {
    const [phone, setPhone] = useState(() => window.matchMedia('(max-width:670px)').matches);
    useEffect(() => {
      const media = window.matchMedia('(max-width:670px)');
      const update = () => setPhone(media.matches);
      media.addEventListener('change', update);
      return () => media.removeEventListener('change', update);
    }, []);
    return h('div', { className: phone ? 'clay-shell phone' : 'clay-shell', 'data-palette': 'graphite' },
      h('div', { className: home ? 'app clay-app overview' : library ? 'app clay-app trip-detail library' : 'app clay-app trip-detail' },
        !home && !library && h('header', { className: 'tripbar' },
          h('button', { type: 'button', className: 'return', autoFocus: past, onClick: onBack }, overviewIcon('next', 16), past ? 'Past trips' : 'Back to trip'),
          h('span', { className: 'tripname' }, past ? 'Read only' : state.trip || state.location?.label || 'Packwell')),
        h('main', { className: 'main clay-main' }, children)));
  }

  function TripDate({ label, value, onChange }) {
    return h('label', { className: 'trip-field' }, label,
      h('span', { className: 'trip-date' },
        h('span', { 'aria-hidden': true }, value ? fullDate.format(dateValue(value)) : 'Choose date'),
        overviewIcon('calendar', 17),
        h('input', { type: 'date', value, onChange: event => onChange(event.target.value),
          onClick: event => {
            // Some mobile browsers only support their default date input behavior.
            try { event.currentTarget.showPicker?.(); } catch {}
          } })));
  }

  function TripForm({ state, isNew, onSave, onCancel }) {
    const [name, setName] = useState(isNew ? '' : state.trip);
    const [start, setStart] = useState(isNew ? '' : state.tripDates?.start ?? '');
    const [end, setEnd] = useState(isNew ? '' : state.tripDates?.end ?? '');
    const [place, setPlace] = useState(isNew ? null : state.location);
    const [query, setQuery] = useState(place?.label ?? '');
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const request = React.useRef(null);
    useEffect(() => () => request.current?.abort(), []);

    function changeDestination(text, selected = null) {
      request.current?.abort();
      setQuery(text);
      setPlace(selected);
      setResults([]);
      setSearching(false);
      setNotice('');
      setError('');
    }

    async function search(event) {
      event.preventDefault();
      if (!query.trim() || searching) return;
      const controller = new AbortController();
      request.current = controller;
      setSearching(true);
      setNotice('');
      setResults([]);
      try {
        const matches = await weather.findPlaces(query.trim(), controller.signal);
        if (controller.signal.aborted) return;
        setResults(matches);
        if (!matches.length) setNotice('No matches. Try a nearby city or use the name you entered.');
      } catch {
        if (!controller.signal.aborted) setNotice('City search is unavailable. You can still save your trip.');
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }

    function save() {
      if (!model.validTripDates(start, end)) {
        setError('Choose a start and end date. The end date can be the same day or later.');
      } else if (!place) {
        setError('Search for a city and choose it from the results.');
      } else {
        onSave(start, end, place, name.trim());
      }
    }

    return h(Shell, { state, onBack: onCancel },
      h(PageHeading, { title: isNew ? 'New trip' : state.location ? 'Edit trip' : 'Plan a Trip',
        description: isNew ? 'Saving this trip moves your current trip to history and starts a fresh checklist.' : null }),
      h('section', { className: 'glass trip-form' },
        h('label', { className: 'trip-field' }, 'Trip name',
          h('input', { value: name, placeholder: 'Optional', onChange: event => setName(event.target.value) })),
        h('form', { className: 'trip-field', onSubmit: search },
          h('label', { htmlFor: 'trip-city' }, 'Destination'),
          h('div', { className: 'trip-search' },
            overviewIcon('pin', 19),
            h('input', { id: 'trip-city', placeholder: 'Search for a city', enterKeyHint: 'search',
              value: query, onChange: event => changeDestination(event.target.value) }),
            h(Button, { type: 'submit', disabled: searching || !query.trim() }, searching ? 'Searching…' : 'Search')),
          place && h('p', { className: 'trip-selected', role: 'status' }, overviewIcon('check', 16), 'Selected: ' + place.label),
          results.map(match => h(Button, { key: match.id, onClick: () => changeDestination(match.label, match) }, match.label)),
          notice && h('p', { role: 'alert' }, notice),
          notice && h(Button, { onClick: () => changeDestination(query.trim(), { label: query.trim() }) }, 'Use ' + query.trim())),
        h('div', { className: 'trip-date-fields' },
          h(TripDate, { label: 'Start date', value: start, onChange: date => { setStart(date); setError(''); } }),
          h(TripDate, { label: 'End date', value: end, onChange: date => { setEnd(date); setError(''); } })),
        error && h('p', { role: 'alert' }, error),
        h(Button, { primary: true, onClick: save }, 'Save trip')));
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

  function hasPartialForecast({ days, today }, dates) {
    // Open-Meteo starts at the destination's local today. Past days need no forecast.
    const start = dates.start > today ? dates.start : today;
    return days.length > 0 && (days[0].date > start || days.at(-1).date < dates.end);
  }

  function Weather({ state }) {
    const [selectedDate, selectDate] = useState(null);
    const [forecast, setForecast] = useState(null);
    const [failed, setFailed] = useState(false);
    const [retry, setRetry] = useState(0);
    const place = state.location;
    const dates = state.tripDates;
    const valid = Number.isFinite(place?.latitude) && Number.isFinite(place?.longitude) && dates;
    useEffect(() => {
      selectDate(null);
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
      if (/snow/.test(text)) return 'snow';
      if (/rain|drizzle|storm|shower/.test(text)) return 'rain';
      if (/cloud|fog|overcast/.test(text)) return 'cloud';
      return 'sun';
    }
    const selected = forecast?.days.find(day => day.date === selectedDate);
    let message;
    if (!valid) message = 'Choose a city in Edit trip to see the forecast.';
    else if (failed) message = 'The forecast is unavailable right now.';
    else if (!forecast) message = 'Loading the forecast…';
    else if (!forecast.days.length) message = dates.end < forecast.today ? 'These trip dates have passed.' : 'The forecast is available up to ' + weather.forecastWindow + ' days ahead.';
    return h('section', { className: 'forecast' },
      h('div', { className: 'overview-line' }, h('h2', null, 'Trip weather'),
        !message && h('a', { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener noreferrer' }, 'Open-Meteo · ' + forecast.unit)),
      h('div', { className: 'glass weather' }, message
        ? h('div', { className: 'weather-message', role: 'status' }, message, failed && h(Button, { onClick: () => setRetry(value => value + 1) }, 'Retry'))
        : h(React.Fragment, null,
            h('div', { className: 'weather-grid', tabIndex: 0, role: 'region', 'aria-label': 'Daily weather' }, forecast.days.map(day => {
              const icon = weatherIcon(day.description);
              return h('button', { type: 'button', className: 'day', key: day.date,
                'aria-current': day.date === forecast.today ? 'date' : undefined,
                'aria-expanded': selectedDate === day.date, onClick: () => selectDate(selectedDate === day.date ? null : day.date) },
                h('span', { className: 'date' }, weekday.format(dateValue(day.date)) + ' ' + Number(day.date.slice(-2))),
                h('span', { className: 'weather-icon ' + icon, role: 'img', 'aria-label': day.description }, overviewIcon(icon, 24)),
                h('span', { className: 'temps' }, Number.isFinite(day.high) ? Math.round(day.high) + '°' : '–', ' ',
                  h('small', null, Number.isFinite(day.low) ? Math.round(day.low) + '°' : '–')));
            })),
            selected && h('p', { className: 'forecast-detail', role: 'status' },
              shortDate.format(dateValue(selected.date)) + ' · ' + selected.description,
              Number.isFinite(selected.rain) && ' · ' + selected.rain + '% chance of rain or snow'),
            hasPartialForecast(forecast, dates) && h('p', { className: 'weather-footer' }, 'Forecast shown for the trip days currently available.'))));
  }

  function History({ trips, onOpen, returnTo }) {
    return h('section', { className: 'past-trips' },
      h('h2', null, 'Past trips'),
      !trips.length && h('p', { className: 'empty-state' }, 'Your previous trips will appear here.'),
      trips.map(trip => h('button', { key: trip.id, type: 'button', className: 'glass history',
        autoFocus: returnTo === trip.id, onClick: () => onOpen(trip.id) },
        h('img', { src: art.sceneFor(trip.location?.label) || art.mountains, alt: '' }),
        h('span', null, h('b', null, trip.trip || trip.location?.label || 'Past trip'),
          h('span', { className: 'history-meta' }, dateRange(trip.tripDates) + ' · ' + (trip.planned ?? 0) + (trip.planned === 1 ? ' item' : ' items'))),
        overviewIcon('next', 16))));
  }

  // Archives store selected items in a flat array. Borrow only category metadata
  // from the catalog so later edits never replace saved names or packing status.
  function pastTripState(trip, current) {
    const catalog = model.catalogGroups(current);
    const byItem = new Map(catalog.flatMap(group => group.items.map(item => [item.id, group])));
    const groups = new Map();
    for (const item of trip.items ?? []) {
      const group = byItem.get(item.id) ?? catalog.find(group => group.id === item.categoryId);
      const id = group?.id ?? 'archive-other';
      if (!groups.has(id)) groups.set(id, { id, name: group?.name ?? 'Other', items: [] });
      groups.get(id).items.push({ ...item, isKit: item.isKit || Boolean(item.contents?.length) });
    }
    return { ...trip, illustrations: current.illustrations, categories: [...groups.values()], kits: [], outfits: trip.outfits ?? [] };
  }

  function PastTrip({ trip, current, onBack }) {
    const [view, setView] = useState('Daily outfits');
    const state = pastTripState(trip, current);
    const progress = model.progress(state);
    return h(Shell, { state, onBack, past: true },
      h(PageHeading, { title: trip.trip || trip.location?.label || 'Past trip',
        description: [trip.trip && trip.location?.label, dateRange(trip.tripDates)].filter(Boolean).join(' · ') }),
      h('div', { className: 'filters history-tabs', role: 'group', 'aria-label': 'Past trip views' },
        ['Daily outfits', 'Packing list'].map(name => h('button', { key: name, type: 'button',
          className: view === name ? 'on' : undefined, 'aria-pressed': view === name, onClick: () => setView(name) }, name))),
      view === 'Daily outfits' ? h(OutfitPlan, { state, readOnly: true })
        : h(ClayCatalog, { state, mode: 'history', progress }));
  }

  function TripCard({ state, onEditTrip }) {
    const dates = state.tripDates;
    const duration = dates && 1 + (dateValue(dates.end) - dateValue(dates.start)) / 86400000;
    const title = state.trip || state.location?.label || 'Where to next?';
    const today = new Date();
    const localDay = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    const label = !dates ? 'Your trip' : dates.start > localDay ? 'Upcoming trip' : dates.end < localDay ? 'Last trip' : 'Current trip';
    return h('section', { className: 'glass trip-card' },
      h('img', { className: 'suitcase', src: '/suitcase.png', alt: '' }),
      h('small', null, label),
      h('h1', { className: title.length > 18 ? 'long-title' : undefined }, title),
      h('div', { className: 'trip-dates' }, overviewIcon('calendar', 17),
        h('span', null, dateRange(dates), dates && h('span', { className: 'duration' }, '  ·  ' + duration + (duration === 1 ? ' day' : ' days')))),
      h('button', { type: 'button', className: 'edit-trip', 'aria-label': 'Edit trip', title: state.location?.label || 'Edit trip', onClick: onEditTrip }, overviewIcon('edit', 16)));
  }

  function Badge({ done }) {
    return h('span', { className: 'badge', 'aria-label': done ? 'Complete' : undefined, role: done ? 'img' : undefined },
      overviewIcon(done ? 'tick' : 'bag', 20));
  }

  function PackingStatus({ packed, planned, ready, listDone, onNavigate }) {
    const left = planned - packed;
    const headline = ready ? 'You’re all packed!' : !planned ? 'Make a packing list' : !listDone ? 'Finish packing list' : left + ' left to pack';
    return h('button', { type: 'button', className: 'glass packing-status', onClick: () => onNavigate(listDone && planned ? 'pack' : 'list') },
      h(Badge, { done: ready }),
      h('span', null, h('strong', null, headline),
        h('small', null, packed + ' of ' + planned + (planned === 1 ? ' item' : ' items') + (ready ? '' : ' packed')),
        !ready && planned > 0 && h(Progress, { packed, planned })));
  }

  function StepRow({ title, icon, subtitle, done, fraction, onClick }) {
    return h('button', { type: 'button', className: 'prep-row', onClick },
      h('span', { className: 'prep-icon' }, overviewIcon(icon, 32)),
      h('span', { className: 'prep-copy' }, h('strong', null, title), h('small', null, subtitle),
        !done && fraction != null && h('span', { className: 'meter', 'aria-hidden': true },
          h('span', { style: { width: fraction * 100 + '%' } }))),
      done && h(Badge, { done }),
      overviewIcon('next', 16));
  }

  function Preparation({ state, planned, packed, ready, onNavigate }) {
    const daily = model.activeOutfits(state).filter(outfit => outfit.date);
    const days = daily.filter(o => plannedFits(o).length).length;
    return h('section', { className: 'preparation' }, h('h2', null, 'Trip preparation'),
      h('div', { className: 'glass' },
        h(StepRow, { icon: 'shirt', title: 'Daily outfits', subtitle: days + ' of ' + daily.length + (daily.length === 1 ? ' day' : ' days') + ' planned',
          done: state.outfitsDone, fraction: daily.length ? days / daily.length : 0, onClick: () => onNavigate('outfits') }),
        h(StepRow, { icon: 'list', title: 'Packing list', subtitle: planned + (planned === 1 ? ' item' : ' items') + ' selected',
          done: state.listDone, onClick: () => onNavigate('list') }),
        h(StepRow, { icon: 'bag', title: 'Pack bag', subtitle: packed + ' of ' + planned + ' packed',
          done: ready, onClick: () => onNavigate('pack') })));
  }

  function TripNav({ mode, onNavigate }) {
    const tabs = [['home', 'bag', 'Trips'], ['manage', 'items', 'My Items']];
    return h('nav', { className: 'glass trip-nav', 'aria-label': 'Packwell' },
      tabs.map(([target, icon, label]) => h('button', {
        key: target, type: 'button', 'aria-current': mode === target ? 'page' : undefined,
        onClick: event => mode === target ? event.currentTarget.closest('main').scrollTo(0, 0) : onNavigate(target),
      }, overviewIcon(icon, 20), label)));
  }

  function Home(props) {
    const { state, progress, onNewTrip, onEditTrip, onNavigate } = props;
    const { packed, planned } = progress;
    const ready = planned > 0 && packed === planned && state.listDone;
    return h(React.Fragment, null,
        h('header', { className: 'overview-nav' },
          h('span', { className: 'brand' }, 'Packwell'),
          h('button', { type: 'button', onClick: onNewTrip }, '+  New trip')),
        h(TripCard, { state, onEditTrip }),
        h(PackingStatus, { packed, planned, ready, listDone: state.listDone, onNavigate }),
        h(Preparation, { state, planned, packed, ready, onNavigate }),
        h(Weather, { state }),
        h(History, { trips: state.history ?? [], onOpen: props.onOpen, returnTo: props.returnTo }));
  }

  function OutfitRow({ outfit, onEdit, special }) {
    const summary = fitSummary(outfit);
    const art = h('span', { className: 'wardrobe-thumbs' }, plannedFits(outfit).flatMap((fit, i) =>
      [fit.top, fit.bottom].filter(name => name?.trim()).map((name, j) => h(Illustration, { key: i + '-' + j, name }))));
    return special
      ? h(onEdit ? 'button' : 'div', { type: onEdit ? 'button' : undefined, className: 'outfit-cat', onClick: onEdit && (event => onEdit(outfit, event.currentTarget)) },
          h('strong', null, model.outfitLabel(outfit)), h('small', null, art, summary || 'Not planned'), onEdit && h('span', { className: 'open-ctl' }, overviewIcon('next', 15)))
      : h('article', { className: 'fit', id: 'day-' + outfit.date, tabIndex: -1 },
          h('div', { className: 'fit-date' }, h('span', { className: 'weekday' }, weekday.format(dateValue(outfit.date))), h('span', { className: 'daynum' }, Number(outfit.date.slice(-2)))),
          h('p', { className: summary ? undefined : 'empty' }, art, summary || 'No outfit planned'),
          onEdit && h('button', { type: 'button', className: 'link', 'aria-label': 'Edit outfit for ' + model.outfitLabel(outfit), onClick: event => onEdit(outfit, event.currentTarget) }, summary ? 'Edit' : '+ Add outfit'));
  }

  function ClayPlanner(props) {
    const { state, onBack, onFinish } = props;
    return h(Shell, { state, onBack },
      h(PageHeading, { title: 'Daily outfits', description: 'Plan your looks and travel fits.' }, h(Button, { primary: true, onClick: onFinish }, 'Finish outfits')),
      h(OutfitPlan, props));
  }

  function OutfitPlan({ state, readOnly, onSaveDailyOutfit, onQuantityChange, onQuantityAdjust }) {
    const [editing, setEditing] = useState(null);
    const [underwear, setUnderwear] = useState(false);
    const daily = model.activeOutfits(state).filter(outfit => outfit.date);
    const required = state.outfits.filter(outfit => outfit.required);
    const garments = state.categories.find(category => category.name === 'Undergarments');
    const edit = readOnly ? null : (outfit, trigger) => setEditing({ outfit, trigger });
    return h(React.Fragment, null,
      h('div', { className: 'glass outfit-categories' },
        required.map(outfit => h(OutfitRow, { key: outfit.id, outfit, special: true, onEdit: edit })),
        !readOnly && garments && h('button', { type: 'button', className: 'outfit-cat', 'aria-expanded': underwear, onClick: () => setUnderwear(value => !value) },
          h('strong', null, 'Undergarments'), h('small', null, garments.items.filter(item => item.pack).length + ' selected'), h('span', { className: 'open-ctl' }, overviewIcon('next', 15)))),
      underwear && garments && h('section', { className: 'glass undergarments' },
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
      h('div', { className: 'glass outfits' }, daily.map(outfit => h(OutfitRow, { key: outfit.id, outfit, onEdit: edit }))),
      !daily.length && h('p', { className: 'empty-state' }, readOnly ? 'No daily outfits saved.' : 'Add trip dates to plan your daily outfits.'),
      editing && h(DailyOutfitSheet, {
        key: editing.outfit.id, ...editing, state,
        onCancel: () => setEditing(null),
        onSave: fits => { onSaveDailyOutfit(editing.outfit.id, fits); setEditing(null); },
      }));
  }

  function CatalogRow({ image, item, groupId, mode, onToggle, onEdit, onQuantity }) {
    const [expanded, setExpanded] = useState(false);
    const manage = mode === 'manage';
    const readOnly = mode === 'history';
    const packing = readOnly || mode === 'pack';
    const checked = packing ? item.packed : item.pack;
    const id = groupId + '-' + item.id;
    return h('div', null,
      h('div', { className: 'item' + (packing ? ' packing' : '') },
        !manage && h('input', { id, type: 'checkbox', checked: Boolean(checked), disabled: readOnly, 'aria-label': readOnly ? item.name : (packing ? 'Mark ' + item.name + ' packed' : 'Pack ' + item.name), onChange: readOnly ? undefined : () => onToggle(item.isKit ? 'kits' : groupId, item, packing ? 'packed' : 'pack') }),
        h(Illustration, { name: item.name, kit: item.isKit, image }),
        manage
          ? h('button', { type: 'button', className: 'itemname', onClick: () => onEdit(item.isKit ? 'kits' : groupId, item) }, item.name)
          : h('label', { className: 'itemname', htmlFor: id }, h('span', { className: 'pack-label' }, item.name),
              packing && item.quantity > 0 && h('span', { className: 'note' }, 'Quantity ' + item.quantity), item.note && h('span', { className: 'note' }, item.note)),
        item.isKit && item.contents?.length > 0 && h('button', { type: 'button', className: 'link', 'aria-expanded': expanded, 'aria-label': (expanded ? 'Hide' : 'View') + ' contents of ' + item.name, onClick: () => setExpanded(value => !value) }, expanded ? 'Hide items' : item.contents.length + ' items'),
        mode === 'list' && item.pack && !item.isKit && h('label', { className: 'trip-qty' }, 'Qty',
          h('input', { type: 'text', inputMode: 'numeric', 'aria-label': item.name + ' quantity',
            value: item.quantity || '', placeholder: '1', onFocus: e => e.target.select(),
            onChange: e => {
              const value = e.target.value;
              if (!value || (/^[1-9]\d*$/.test(value) && Number.isSafeInteger(Number(value)))) onQuantity(groupId, item, value);
            } })),
        manage && item.isKit && h('button', { type: 'button', className: 'link', 'aria-label': 'Edit kit ' + item.name, onClick: () => onEdit('kits', item) }, 'Edit kit'),
        manage && !item.isKit && h('button', { type: 'button', className: 'link', onClick: () => onEdit(groupId, item), 'aria-label': 'Edit ' + item.name }, 'Edit')),
      expanded && h('ul', { className: 'kit-list' }, item.contents.map((name, index) => h('li', { key: index }, name))));
  }

  function ClayCatalog({ state, mode, progress, onToggle, onEditItem, onAddItem, onAddCategory, onAddKit, onReset, onRestore, onApplyBackup, onFinishList, onSwipe, onOutfitPacked, onNavigate, onQuantity, visitItems, resume, backToList }) {
    const [query, setQuery] = useState(resume?.query ?? '');
    const [adding, setAdding] = useState(false);
    const tools = React.useRef(null);
    React.useLayoutEffect(() => {
      if (resume && !backToList) tools.current.closest('main').scrollTop = resume.scroll;
    }, []);
    const [filter, setFilter] = useState(resume?.filter ?? (mode === 'pack' && progress.planned > progress.packed ? 'Remaining' : 'All'));
    const readOnly = mode === 'history';
    const [collapsed, setCollapsed] = useState(() => (!backToList && resume?.collapsed) || new Set(readOnly || mode === 'list' ? ['outfit-pieces', ...model.catalogGroups(state).map(group => group.id)] : []));
    const manage = mode === 'manage';
    const packing = readOnly || mode === 'pack';
    const pieces = model.outfitChecklist(model.activeOutfits(state));
    const groups = model.catalogGroups(state);
    const search = query.trim().toLowerCase();
    const filters = packing ? ['All', 'Remaining', 'Done'] : ['All', 'Selected', 'Not selected'];
    function visible(item) {
      if (packing && !item.pack) return false;
      if (filter === 'Remaining' && item.packed) return false;
      if (filter === 'Done' && !item.packed) return false;
      if (filter === 'Not selected' && item.pack) return false;
      if (filter === 'Selected' && !item.pack) return false;
      return !search || [item.name, item.note, ...(item.contents ?? [])].filter(Boolean).join(' ').toLowerCase().includes(search);
    }
    const shown = groups.map(group => ({ ...group, all: group.items.filter(item => !packing || item.pack), items: group.items.filter(visible) })).filter(group => manage && !search && filter === 'All' || group.items.length);
    const shownPieces = !manage && filter !== 'Not selected' ? pieces.filter(piece => (!search || piece.name.toLowerCase().includes(search)) && (filter !== 'Remaining' || !piece.packed) && (filter !== 'Done' || piece.packed)) : [];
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
          h('h2', null, name), h('span', null, manage ? entries.length : status), overviewIcon('next', 15)),
        manage && h(Button, { onClick: () => onAddItem(id, query.trim()), 'aria-label': 'Add item to ' + name }, '+ Item'));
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
      backToList && h(Button, { onClick: backToList }, '‹ Back to packing list'),
      readOnly ? h('p', { className: 'history-count' }, progress.packed + ' of ' + progress.planned + ' packed') : h(PageHeading, { title: packing ? 'Pack bag' : manage ? 'My Items' : 'Packing list', description: packing ? null : manage ? 'Reusable items and kits.' : 'Select items for your trip.' },
        packing ? h(Button, { onClick: () => { setLastChange(null); onReset(); } }, 'Reset checks') : manage ? h(Button, { primary: true, 'aria-expanded': adding, onClick: () => setAdding(!adding) }, adding ? 'Cancel' : '+ Add item') : h(Button, { primary: true, onClick: onFinishList }, 'Finish list')),
      packing && selectors,
      manage && adding && h('section', { className: 'glass category-picker' },
        h('h2', null, 'Choose a category'),
        state.categories.map(group => h(Button, { key: group.id, onClick: () => {
          setAdding(false);
          onAddItem(group.id, query.trim());
        } }, group.name)),
        h(Button, { onClick: onAddCategory }, '+ Category')),
      manage && h('details', { className: 'library-actions' },
        h('summary', null, 'Manage categories, kits & backups'),
        h('div', { className: 'manage-tools' },
          h(Button, { onClick: onAddCategory }, '+ Category'), h(Button, { onClick: onAddKit }, '+ Kit'), h(Button, { onClick: onRestore }, 'Restore items')),
        h(Transfer, { state, onApply: onApplyBackup })),
      h('div', { ref: tools, className: packing ? 'list-tools pack-search' : 'list-tools' },
        h('input', { type: 'search', className: 'search', placeholder: 'Search items', 'aria-label': 'Search items', value: query, onChange: event => { setQuery(event.target.value); setCollapsed(new Set()); } }),
        !packing && !manage && selectors,
        !packing && !manage && h('button', { type: 'button', className: 'link', onClick: onSwipe }, 'Swipe items')),
      airport.length > 0 && h('section', { className: 'glass airport-items' }, h('h2', null, 'Wear to airport'), airport.map(({ item }) => h('p', { key: item.id }, item.name))),
      sectionIds.length > 0 && h('div', { className: 'fold-bar' },
        h('span', { role: 'status' }, manage ? shown.reduce((sum, group) => sum + group.items.length, 0) + ' items' : readOnly ? 'Packing list' : packing ? (counts.Remaining ? counts.Remaining + ' left' : 'All packed') : counts.All + ' selected'),
        h('button', { type: 'button', className: 'link', onClick: () => setCollapsed(new Set(allClosed ? [] : sectionIds)) },
          allClosed ? 'Expand all' : 'Collapse all')),
      h('div', { className: 'glass check-grid' },
        shownPieces.length > 0 && h('section', { className: 'group' }, heading('outfit-pieces', 'Outfits to pack', pieces),
          !packing && !collapsed.has('outfit-pieces') && h('button', { type: 'button', className: 'link', onClick: () => onNavigate('outfits') }, 'Edit in Daily outfits'),
          !collapsed.has('outfit-pieces') && shownPieces.map(piece => h('div', { className: packing ? 'item packing' : 'item', key: piece.key },
            packing && h('input', { type: 'checkbox', id: 'piece-' + piece.key, checked: Boolean(piece.packed), disabled: readOnly, 'aria-label': readOnly ? piece.name : 'Mark ' + piece.name + ', ' + piece.field + ', packed', onChange: readOnly ? undefined : () => togglePiece(piece) }),
            h(Illustration, { name: piece.name }),
            h(packing ? 'label' : 'span', { className: 'itemname', htmlFor: packing ? 'piece-' + piece.key : undefined }, h('span', { className: 'pack-label' }, piece.name), h('span', { className: 'note' }, piece.matches.length > 1 ? 'Worn in ' + piece.matches.length + ' fits' : piece.label + ' · ' + piece.field))))),
        shown.map(group => {
          const closed = collapsed.has(group.id);
          return h('section', { className: 'group', key: group.id },
            heading(group.id, group.name, group.all),
            !closed && group.items.map(item => h(CatalogRow, { image: state.illustrations?.[item.id], key: item.id, item, groupId: group.id, mode, onToggle: toggleItem, onEdit: onEditItem, onQuantity })),
            !closed && !group.items.length && h('p', { className: 'empty-state' }, 'Add your first item.'));
        })),
      !shown.length && !shownPieces.length && (mode === 'list' ? h('div', { className: 'empty-state' },
        filter !== 'All' ? h(Button, { onClick: () => setFilter('All') }, 'Search all items') :
          h(React.Fragment, null, h('p', null, 'No items found. Add it to My Items first.'),
            h(Button, { onClick: () => visitItems({ query, filter, collapsed, scroll: tools.current.closest('main').scrollTop }) }, 'Go to My Items'))) :
        h('p', { className: 'empty-state', role: 'status' }, search ? 'No matching items.' :
        !counts.All && readOnly ? 'No packing list saved.' :
        !counts.All ? 'Select items in Packing list to start your checklist.' :
        filter === 'Remaining' ? 'Nothing left to pack. All items are done.' : readOnly ? 'No items were marked packed.' : 'Nothing packed yet. Check items in Remaining to see them here.')),
      changed && Boolean(changed.packed) === lastChange.packed && h('div', { className: 'undo' },
        h('span', { role: 'status' }, changed.name + (changed.packed ? ' packed' : ' unpacked')),
        h('button', { type: 'button', className: 'link', onClick: undo }, 'Undo')));
  }

  function ClaySurface(props) {
    const { state, mode, onNavigate } = props;
    const savedList = React.useRef(null);
    const [visiting, setVisiting] = useState(false);
    const [pastId, setPastId] = useState(null);
    const returnTo = React.useRef(null);
    useEffect(() => { returnTo.current = null; }, [pastId]);
    const trip = pastId && state.history?.find(trip => trip.id === pastId);
    if (trip) return h(PastTrip, { trip, current: state, onBack: () => {
      returnTo.current = trip.id;
      setPastId(null);
    } });
    const library = mode === 'manage' || visiting;
    const screen = library ? 'manage' : mode;
    return h(Shell, { key: screen, state, home: screen === 'home', library, onBack: () => onNavigate('home') },
      screen === 'home' ? h(Home, { ...props, onOpen: setPastId, returnTo: returnTo.current }) :
        h(ClayCatalog, { ...props, mode: screen, resume: savedList.current,
          visitItems: snapshot => { savedList.current = snapshot; setVisiting(true); },
          backToList: visiting ? () => setVisiting(false) : null }),
      (library || screen === 'home') && h(TripNav, { mode: screen, onNavigate }));

  }

  return { cropArtwork, artworkBox, inkArtwork, ArtworkEditor, withArtwork, ClaySurface, ClayPlanner, TripForm, hasPartialForecast, pastTripState };
};
