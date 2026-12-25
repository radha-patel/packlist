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
    const [picker, setPicker] = useState(null);
    const [removeId, setRemoveId] = useState(null);
    const dialog = useRef(null);
    const heading = useRef(null);
    const searchBox = useRef(null);
    const focusTarget = useRef(null);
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
      if (picker) searchBox.current?.focus();
    }, [picker?.fitId, picker?.field]);

    useEffect(() => {
      if (!focusTarget.current) return;
      document.getElementById(focusTarget.current)?.focus();
      focusTarget.current = null;
    }, [fits, picker]);

    function updateFit(fitId, field, value) {
      setFits(current => current.map(fit => fit.id === fitId ? { ...fit, [field]: value } : fit));
    }

    function fieldId(fitId, field) {
      return titleId + '-' + fitId + '-' + field;
    }

    function addFit() {
      const id = globalThis.crypto.randomUUID();
      focusTarget.current = fieldId(id, 'top');
      setPicker(null);
      setRemoveId(null);
      setFits(current => [...current, { id, top: '', bottom: '' }]);
    }

    function removeFit(fit) {
      if (picker?.fitId === fit.id) setPicker(null);
      setRemoveId(null);
      setFits(current => current.length > 1 ? current.filter(entry => entry.id !== fit.id) : current);
    }

    function closePicker() {
      focusTarget.current = fieldId(picker.fitId, picker.field) + '-reuse';
      setPicker(null);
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

    function renderPicker() {
      const saved = model.reusablePieces(state, picker.field);
      const search = picker.search.trim().toLowerCase();
      const matches = saved.filter(name => name.toLowerCase().includes(search));
      return h('section', { className: 'daily-outfit-picker', 'aria-label': 'Previous fits' },
        h('div', { className: 'daily-outfit-picker-heading' },
          h('h3', null, 'Reuse a ' + picker.field),
          h('button', { type: 'button', className: 'daily-outfit-text-button', onClick: closePicker }, 'Close')),
        h('input', {
          ref: searchBox,
          type: 'search',
          'aria-label': 'Search previous fits',
          placeholder: 'Search previous fits',
          value: picker.search,
          onChange: event => setPicker({ ...picker, search: event.target.value }),
        }),
        matches.length
          ? h('div', { className: 'daily-outfit-choices' }, matches.map(name => h('button', {
              type: 'button',
              key: name,
              className: 'daily-outfit-choice',
              onClick: () => {
                updateFit(picker.fitId, picker.field, name);
                closePicker();
              },
            }, h('img', { src: globalThis.packwellArt.item(name), width: 42, height: 42, alt: '' }), name)))
          : h('p', { className: 'daily-outfit-summary', role: 'status' },
              saved.length ? 'No matching pieces.' : 'Pieces from previous fits will appear here.'));
    }

    return h('dialog', {
      ref: dialog,
      className: 'daily-outfit-sheet',
      'aria-labelledby': titleId,
      onCancel: event => {
        event.preventDefault();
        if (picker) closePicker();
        else closeSheet(onCancel);
      },
    },
    h('header', { className: 'daily-outfit-sheet-header' },
      h('button', { type: 'button', className: 'daily-outfit-text-button', onClick: () => closeSheet(onCancel) }, 'Cancel'),
      h('h2', { ref: heading, tabIndex: -1, id: titleId }, title),
      h('button', { type: 'button', className: 'daily-outfit-text-button daily-outfit-save', 'aria-label': 'Save outfit', onClick: () => closeSheet(() => onSave(fits)) }, 'Save')),
    h('div', { className: 'daily-outfit-sheet-body' },
      fits.map((fit, index) => h('section', { className: 'daily-outfit-fit', key: fit.id },
        h('div', { className: 'daily-outfit-fit-heading' },
          h('h3', null, 'Fit ' + (index + 1)),
          fits.length > 1 && h('button', {
            type: 'button',
            className: 'daily-outfit-text-button',
            'aria-label': 'Remove fit ' + (index + 1),
            onClick: () => {
              if (fields.some(field => fit[field].trim())) setRemoveId(fit.id);
              else removeFit(fit);
            },
          }, 'Remove')),
        removeId === fit.id && h('div', { className: 'daily-outfit-remove' },
          h('p', null, 'Remove this fit? Its pieces will be removed from the checklist when you save.'),
          h('button', { type: 'button', className: 'daily-outfit-text-button', onClick: () => setRemoveId(null) }, 'Keep fit'),
          h('button', { type: 'button', className: 'daily-outfit-button', onClick: () => removeFit(fit) }, 'Remove fit')),
        h('div', { className: 'daily-outfit-fields' }, fields.map(field => {
          const id = fieldId(fit.id, field);
          const expanded = picker?.fitId === fit.id && picker.field === field;
          return h('div', { key: field },
            h('label', { htmlFor: id }, fieldLabel[field],
              fit[field].trim() && h('img', { src: globalThis.packwellArt.item(fit[field]), width: 38, height: 38, alt: '' })),
            h('textarea', {
              id,
              rows: 1,
              value: fit[field],
              placeholder: 'Add ' + field,
              onChange: event => updateFit(fit.id, field, event.target.value),
            }),
              h('button', {
                id: id + '-reuse',
                type: 'button',
                className: 'daily-outfit-text-button',
                'aria-label': 'Reuse a ' + field + ' for fit ' + (index + 1),
                'aria-expanded': expanded,
                onClick: () => expanded ? closePicker() : setPicker({ fitId: fit.id, field, search: '' }),
              }, 'Reuse'));
        })),
        picker?.fitId === fit.id && renderPicker())),
      canAddFit && h('button', { type: 'button', className: 'daily-outfit-button daily-outfit-add', onClick: addFit }, '+ Add fit')));
  }

  return { DailyOutfitCard, DailyOutfitSheet, saveDailyOutfit };
};
