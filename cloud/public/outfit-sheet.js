'use strict';

globalThis.packwellOutfitSheet = function makeOutfitSheet(React, model) {
  const { createElement: h, useEffect, useId, useRef, useState } = React;
  const fields = ['top', 'bottom'];
  const fieldLabel = { top: 'Top', bottom: 'Bottom' };

  function fitsFor(outfit) {
    return [outfit, ...(outfit.extraFits ?? [])].map(fit => ({
      id: fit.id,
      top: fit.top ?? '',
      bottom: fit.bottom ?? '',
    }));
  }

  function saveDailyOutfit(state, outfitId, draft) {
    const outfit = state.outfits.find(entry => entry.id === outfitId);
    if (!outfit || !draft.length) return state;
    const original = fitsFor(outfit);
    if (draft.length === original.length && draft.every((fit, index) => (
      fit.id === original[index].id && fields.every(field => fit[field] === original[index][field])
    ))) return state;

    const originalById = new Map([outfit, ...(outfit.extraFits ?? [])].map(fit => [fit.id, fit]));
    const packed = new Map(model.outfitChecklist(model.activeOutfits(state)).map(piece => [piece.key, piece.packed]));
    const updated = draft.map(fit => {
      const previous = originalById.get(fit.id);
      const result = { ...previous, ...fit };
      // The primary fit may start as a full outfit object. Keep only fit data
      // when moving it inside the extra-fits list.
      if (fit.id === outfit.id) {
        delete result.extraFits;
        delete result.date;
        delete result.label;
        delete result.required;
      }
      for (const field of fields) {
        const name = fit[field].trim();
        const samePiece = previous && (previous[field] ?? '').trim() === name;
        const key = field + 'Packed';
        result[key] = Boolean(name && (samePiece ? previous[key] : packed.get(model.garmentKey(field, name))));
      }
      return result;
    });
    const [primary, ...extraFits] = updated;
    const nextOutfit = {
      ...outfit,
      top: primary.top,
      bottom: primary.bottom,
      topPacked: primary.topPacked,
      bottomPacked: primary.bottomPacked,
      extraFits,
    };
    return {
      ...state,
      outfitsDone: false,
      outfits: state.outfits.map(entry => entry.id === outfitId ? nextOutfit : entry),
    };
  }

  function DailyOutfitCard({ outfit, onEdit }) {
    const title = model.outfitLabel(outfit);
    const planned = fitsFor(outfit).filter(fit => fields.some(field => fit[field].trim()));
    const pieces = planned.length === 1 ? fields.map(field => planned[0][field].trim()).filter(Boolean) : [];
    const summary = planned.length > 1 ? planned.length + ' fits planned' : pieces.join(' · ') || 'No outfit planned';
    return h('article', { className: 'daily-outfit-card' },
      h('div', { className: 'daily-outfit-card-copy' },
        h('div', { className: 'daily-outfit-day' }, title),
        h('div', { className: 'daily-outfit-summary' }, summary)),
      h('button', {
        type: 'button',
        className: 'daily-outfit-button',
        'aria-label': 'Edit outfit for ' + title,
        onClick: event => onEdit(outfit, event.currentTarget),
      }, 'Edit'));
  }

  function DailyOutfitSheet({ outfit, state, trigger, onCancel, onSave }) {
    const [fits, setFits] = useState(() => fitsFor(outfit));
    const [index, setIndex] = useState(0);
    const fit = fits[index];
    const [field, setField] = useState(fit.top && !fit.bottom ? 'bottom' : 'top');
    const [query, setQuery] = useState('');
    const [newName, setNewName] = useState(null);
    const [removeId, setRemoveId] = useState(null);
    const dialog = useRef(null);
    const heading = useRef(null);
    const library = useRef(null);
    const closing = useRef(null);
    const titleId = useId();
    const title = model.outfitLabel(outfit);
    const canAddFit = Boolean(outfit.date || outfit.id === 'required-pjs' || outfit.id === 'required-athletic');

    useEffect(() => {
      const element = dialog.current;
      const viewport = window.visualViewport;
      let frame;
      function measureViewport() {
        frame = undefined;
        const layoutHeight = document.documentElement.clientHeight;
        const top = Math.max(0, viewport.offsetTop);
        const height = Math.min(viewport.height, layoutHeight - top);
        if (height <= 0) return;
        element.style.setProperty('--outfit-viewport-height', height + 'px');
        element.style.setProperty('--outfit-viewport-bottom', Math.max(0, layoutHeight - top - height) + 'px');
      }
      function scheduleMeasure() {
        if (frame === undefined) frame = window.requestAnimationFrame(measureViewport);
      }

      if (viewport) {
        measureViewport();
        viewport.addEventListener('resize', scheduleMeasure);
        viewport.addEventListener('scroll', scheduleMeasure);
        window.addEventListener('resize', scheduleMeasure);
      }
      element.showModal();
      heading.current.focus({ preventScroll: true });
      return () => {
        closing.current?.cancel();
        if (viewport) {
          viewport.removeEventListener('resize', scheduleMeasure);
          viewport.removeEventListener('scroll', scheduleMeasure);
          window.removeEventListener('resize', scheduleMeasure);
          if (frame !== undefined) window.cancelAnimationFrame(frame);
        }
        element.close();
        trigger?.focus({ preventScroll: true });
      };
    }, [trigger]);

    useEffect(() => {
      if (library.current) library.current.scrollTop = 0;
    }, [index, field]);

    function browse(next, slot) {
      setIndex(next);
      setField(slot);
      setQuery('');
      setNewName(null);
      setRemoveId(null);
      document.getElementById(titleId + '-' + slot)?.focus();
    }

    function addFit() {
      const id = globalThis.crypto.randomUUID();
      setFits([...fits, { id, top: '', bottom: '' }]);
      browse(fits.length, 'top');
    }

    function removeFit() {
      setFits(fits.filter(entry => entry !== fit));
      browse(Math.max(0, index - 1), 'top');
    }

    const key = name => model.garmentKey(field, name);
    const pieces = new Map();
    for (const name of [...model.reusablePieces(state, field), ...fits.map(entry => entry[field].trim())]) {
      if (name && !pieces.has(key(name))) pieces.set(key(name), name);
    }
    const selected = fit[field].trim();
    const matches = [...pieces.values()].filter(name => name.toLowerCase().includes(query.trim().toLowerCase()));

    function choose(name) {
      setFits(fits.map(entry => entry === fit ? { ...fit, [field]: name } : entry));
      const next = name && field === 'top' && !fit.bottom.trim() ? 'bottom' : field;
      browse(index, next);
    }

    function closeSheet(action) {
      if (closing.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        action();
        return;
      }
      const element = dialog.current;
      element.dataset.closing = '';
      closing.current = element.animate(
        [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }],
        { duration: 130, easing: 'ease-in', fill: 'forwards' },
      );
      closing.current.finished.then(action, () => {});
    }

    function drawing(name, size) {
      return h('img', { src: globalThis.packwellArt.item(name), width: size, height: size, alt: '' });
    }

    function emptySlot() {
      return h('svg', {
        width: 56, height: 56, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M19 14a5 5 0 1 1 7 4.6Q24 19.5 24 22v1M24 23 5 33q-3.5 3 1 3h36q4.5 0 1-3Z' }));
    }

    function renderLibrary() {
      if (newName !== null) {
        const name = newName.trim();
        const existing = pieces.get(key(name));
        return h('form', { className: 'piece-form', onSubmit: event => {
          event.preventDefault();
          if (name) choose(existing || name);
        } },
          h('label', { htmlFor: titleId + '-name' }, 'New ' + field),
          h('input', {
            id: titleId + '-name', autoFocus: true, value: newName,
            placeholder: field === 'top' ? 'e.g. Blue sweatshirt' : 'e.g. Black jeans',
            onChange: event => setNewName(event.target.value),
          }),
          h('button', { type: 'button', className: 'daily-outfit-text-button', onClick: () => browse(index, field) }, 'Back'),
          h('button', { className: 'daily-outfit-button', disabled: !name }, existing ? 'Use existing ' + field : 'Add ' + field));
      }
      return h(React.Fragment, null,
        h('div', { className: 'piece-heading' },
          h('h3', null, fieldLabel[field] + 's'),
          selected && h('button', { type: 'button', className: 'daily-outfit-text-button', onClick: () => choose('') }, 'Clear ' + field)),
        pieces.size > 9 && h('input', {
          type: 'search', value: query, placeholder: 'Search ' + field + 's', 'aria-label': 'Search ' + field + 's',
          onChange: event => { setQuery(event.target.value); library.current.scrollTop = 0; },
        }),
        h('div', { className: 'piece-grid', ref: library },
          h('button', { type: 'button', className: 'piece-card piece-new', onClick: () => setNewName(query) },
            h('svg', { width: 26, height: 26, viewBox: '0 0 32 32', 'aria-hidden': true },
              h('path', { d: 'M16 5v22M5 16h22', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })),
            'New ' + field),
          matches.map(name => h('button', {
            type: 'button', key: name, className: 'piece-card', 'aria-pressed': key(selected) === key(name),
            onClick: () => choose(name),
          }, drawing(name, 46), name)),
          !matches.length && h('p', { role: 'status' }, pieces.size ? 'No matching pieces.' : 'Add your first ' + field + ' to start your library.')));
    }

    return h('dialog', {
      ref: dialog,
      className: 'daily-outfit-sheet',
      'aria-labelledby': titleId,
      onCancel: event => {
        event.preventDefault();
        if (newName !== null) browse(index, field);
        else if (removeId) setRemoveId(null);
        else closeSheet(onCancel);
      },
    },
    h('header', { className: 'daily-outfit-sheet-header' },
      h('button', { type: 'button', className: 'daily-outfit-text-button', onClick: () => closeSheet(onCancel) }, 'Cancel'),
      h('h2', { ref: heading, tabIndex: -1, id: titleId }, title),
      h('button', { type: 'button', className: 'daily-outfit-text-button daily-outfit-save', 'aria-label': 'Save outfit', disabled: newName !== null, onClick: () => closeSheet(() => onSave(fits)) }, 'Save')),
    h('div', { className: 'daily-outfit-sheet-body' },
      canAddFit && h('div', { className: 'fit-switch' },
        fits.map((entry, i) => h('button', {
          type: 'button', key: entry.id, 'aria-pressed': i === index,
          onClick: () => browse(i, entry.top && !entry.bottom ? 'bottom' : 'top'),
        }, 'Fit ' + (i + 1))),
        h('button', { type: 'button', onClick: addFit }, '+ Add fit')),
      h('div', { className: 'piece-preview' }, fields.map(slot => {
        const active = field === slot;
        const name = active && newName !== null ? newName.trim() : fit[slot].trim();
        return h('button', {
          key: slot, id: titleId + '-' + slot, type: 'button', 'aria-pressed': active,
          onClick: () => browse(index, slot),
        }, h('span', null, fieldLabel[slot]), name ? drawing(name, 86) : emptySlot(), h('strong', null, name || 'Choose ' + slot));
      })),
      renderLibrary(),
      fits.length > 1 && newName === null && (removeId
        ? h('div', { className: 'daily-outfit-remove' },
          h('p', null, 'Remove fit ' + (index + 1) + ' from this day?'),
          h('button', { type: 'button', className: 'daily-outfit-text-button', onClick: () => setRemoveId(null) }, 'Keep fit'),
          h('button', { type: 'button', className: 'daily-outfit-button', onClick: removeFit }, 'Remove fit'))
        : h('button', { type: 'button', className: 'daily-outfit-text-button remove-current',
          onClick: () => fit.top || fit.bottom ? setRemoveId(fit.id) : removeFit(),
        }, 'Remove fit ' + (index + 1)))));
  }

  return { DailyOutfitCard, DailyOutfitSheet, saveDailyOutfit };
};
