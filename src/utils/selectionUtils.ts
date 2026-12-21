export type SelectionKey = number | string;

/**
 * The subset of a mouse event needed to compute the selection. Both DOM events and React synthetic events fit.
 */
export interface SelectionEvent {
  type?: string;
  button?: number;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  metaKey?: boolean;
}

export interface ComputeSelectionOptions {
  /**
   * Default `true`. If `false`, CTRL/SHIFT are ignored, and at most one key is selected.
   */
  multiple?: boolean;

  /**
   * The keys of all items, in display order (e.g. the rows of a table). If provided, SHIFT + click selects the range between
   * the "anchor" and the clicked key; CTRL + SHIFT + click adds the range to the selection. The anchor is the last key of the
   * current selection; the range is built so that the anchor stays last, i.e. successive SHIFT + clicks pivot around the
   * same anchor (as in file explorers).
   *
   * If not provided, SHIFT behaves like CTRL (i.e. toggle), cf. the gantt, where items don't have a natural order.
   */
  orderedKeys?: SelectionKey[];
}

/**
 * Computes the new selection, for a host component (gantt, table, list, etc.) that keeps the selection in its own state.
 * Should be called when an item is clicked or right clicked (mouse down), or when the user clicks outside any item
 * (`clickedKeys` = `[]`), or for any other user action that selects items (e.g. in the gantt: the selection rectangle).
 *
 * * simple click => only the clicked keys are selected;
 * * CTRL/SHIFT + click => the clicked keys are added/removed to/from the selection (cf. `options.orderedKeys` for ranges);
 * * right click (mouse down) on an already selected item => the selection is not changed (so that the context menu acts on the whole selection).
 *
 * Doesn't modify `current`.
 *
 * @returns the new selection; or `current` itself (same reference) if it doesn't change.
 */
export function computeSelection(current: SelectionKey[], clickedKeys: SelectionKey[], event: SelectionEvent, options?: ComputeSelectionOptions): SelectionKey[] {
  if (event.type == 'mousedown' && event.button == 2 && clickedKeys.length == 1 && current.includes(clickedKeys[0])) {
    // right click on a selected item => doesn't change the selection
    return current;
  }

  const multiple = options?.multiple ?? true;
  if (!multiple) {
    return clickedKeys.length > 0 ? [clickedKeys[0]] : [];
  }

  const ctrl = event.ctrlKey || event.metaKey;
  const orderedKeys = options?.orderedKeys;

  if (event.shiftKey && orderedKeys && clickedKeys.length == 1) {
    const anchor = current.length > 0 ? current[current.length - 1] : undefined;
    const anchorIndex = anchor !== undefined ? orderedKeys.indexOf(anchor) : -1;
    const clickedIndex = orderedKeys.indexOf(clickedKeys[0]);
    if (anchorIndex >= 0 && clickedIndex >= 0) {
      // from the clicked key towards the anchor; so the anchor is last
      const step = anchorIndex >= clickedIndex ? 1 : -1;
      const range: SelectionKey[] = [];
      for (let i = clickedIndex; i != anchorIndex + step; i += step) {
        range.push(orderedKeys[i]);
      }
      return ctrl ? [...current.filter(key => !range.includes(key)), ...range] : range;
    }
    // no usable anchor => like a simple click
    return [...clickedKeys];
  }

  if (!(ctrl || event.shiftKey)) {
    // single selection
    return [...clickedKeys];
  }

  // multiple selection: toggle
  const newSelection = current.slice();
  clickedKeys.forEach(key => {
    const index = newSelection.indexOf(key);
    if (index > -1) {
      newSelection.splice(index, 1);
    } else {
      newSelection.push(key);
    }
  });
  return newSelection;
}
