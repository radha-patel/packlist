// Browser-only demo data, scoped to one tab and kept out of the Worker.
(() => {
  const params = new URLSearchParams(location.search);
  const key = params.has('outfits') ? 'looksDemo' : params.has('empty') ? 'emptyDemo' : 'tripDemo';
  const paris = { label: 'Paris, France', latitude: 48.8566, longitude: 2.3522 };
  const looks = {
    'required-travel': ['Green sweater', 'Dark jeans'],
    'required-pjs': ['Lemon pajamas', ''],
    'required-athletic': ['Tank', 'Joggers'],
    'date-2027-01-12': ['Cream turtleneck', 'Dark jeans'],
    'date-2027-01-13': ['Green sweater', 'Skirt'],
    'date-2027-01-14': ['Dark turtleneck', 'Light jeans'],
  };

  function sampleTrip(model) {
    const state = model.setTripDates(model.loadList(null), '2027-01-12', '2027-01-16');
    return {
      ...state, trip: 'Paris getaway', location: paris,
      outfits: state.outfits.map(outfit => {
        const look = params.has('outfits') && looks[outfit.id];
        return look ? { ...outfit, top: look[0], bottom: look[1] } : outfit;
      }),
      categories: state.categories.map((group, i) => ({
        ...group, items: group.items.map((item, j) => ({
          ...item, pack: i < 5 && j < 2, packed: i === 0 && j === 0,
        })),
      })),
    };
  }

  const makeUI = window.packwellClayUI;
  window.packwellClayUI = (React, model, ...rest) => {
    window.packlistSync = {
      async getItem() {
        const saved = sessionStorage.getItem(key);
        if (!saved) return params.has('empty') ? null : JSON.stringify(sampleTrip(model));
        // Upgrade the original label-only demo without resetting packing or outfit edits.
        const trip = JSON.parse(saved);
        if (key !== 'emptyDemo' && trip.trip === 'Paris getaway' && trip.location?.label === paris.label
            && trip.location.latitude == null && trip.location.longitude == null) {
          return JSON.stringify({ ...trip, location: paris });
        }
        return saved;
      },
      async setItem(value) { sessionStorage.setItem(key, value); },
    };
    return makeUI(React, model, ...rest);
  };

  const changes = new EventSource('/changes');
  changes.onmessage = ({ data }) => {
    if (data === 'css') {
      const link = document.querySelector('link[rel="stylesheet"][href^="/clay.css"]');
      const next = link.cloneNode();
      next.href = '/clay.css?v=' + Date.now();
      next.onload = () => link.remove();
      link.after(next);
    } else if (!document.querySelector('dialog[open], .trip-form, [role="dialog"]')) {
      location.reload();
    }
  };
})();
