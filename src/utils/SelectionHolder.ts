import React from "react";
import { computeSelection, ComputeSelectionOptions, SelectionEvent, SelectionKey } from "./selectionUtils";

interface SelectionHolderProps {

  /**
   * This property "dictates" the selection.
   * I.e. if this property is set, the selection doesn't change anymore when user interaction happens.
   */
  selectedItems?: SelectionKey[];

  /**
     * The host component should listen when the selection changes by passing this property
     * (e.g. of usecase: for updating the item renderers).
     *
     * When this is called, `getSelectedItems()` already returns the new selection. So the host may simply
     * re-render (e.g. `forceUpdate()`), and read the selection during render, via `getSelectedItems()`.
     */
  selectionChangedHandler?: (selectedItems: SelectionKey[]) => void;
}

/**
 * This is a  helper non-vizual component meant to compute and hold the selection for other host components like: gantt, table, etc
 * The host component should call `addRemoveItems` and listen for selection change by setting `selectionChangedHandler`
 *
 * The logic is in `computeSelection()`. Use directly that function, if the host prefers to keep the selection in its own state
 * (e.g. Redux). Use this component, if the host prefers not to keep the selection.
 *
 * The selection is NOT kept in the React state, but in a field, updated synchronously. Otherwise, when the host is notified
 * (from within a React event handler, i.e. w/ batched updates), the state wouldn't be updated yet; and a host that re-renders
 * (being a parent, it renders before this) would read the old selection.
 *
 * @author Daniela Buzatu
 */
export class SelectionHolder extends React.Component<SelectionHolderProps> {

  protected selectedItems: SelectionKey[];

  constructor(props: SelectionHolderProps) {
    super(props);
    this.selectedItems = props.selectedItems ?? [];
  }

  /**
   * The current selection. May be called during the render of the host.
   */
  getSelectedItems(): SelectionKey[] {
    return this.selectedItems;
  }

  componentDidUpdate(prevProps: SelectionHolderProps) {
    let selectedItems = this.props.selectedItems;
    const prevSelectedItems = prevProps.selectedItems;
    if (selectedItems && !prevSelectedItems || !selectedItems && prevSelectedItems || selectedItems && prevSelectedItems && selectedItems.toString() !== prevSelectedItems.toString()) {
          this.setSelection(this.props.selectedItems ? this.props.selectedItems : []);
    }
  }

  /**
   * Should be called by the host component when an item is clicked or right clicked (contextMenu event) or when user clicks outside any selectable items (for reseting the selection),
   * or when any other user action intended to select items happens
   * (e.g. in gantt: drawing selection rectangle)
   * It adds/removes from selection (in case of multiple selection) or set the selection (in case of single selection)
   *
   * Usually the right click on the host component works just as a left click regarding the selection.  So the host component calls should be the same in both click cases
   *
   * @see computeSelection
   */
  addRemoveItems(itemsKeys: SelectionKey[], event: SelectionEvent, options?: ComputeSelectionOptions) {
    if (this.props.selectedItems) {
      return;
    }
    const newSelection = computeSelection(this.selectedItems, itemsKeys, event, options);
    if (newSelection === this.selectedItems) {
      return;
    }
    this.setSelection(newSelection);
  }

  setSelection(itemsKeys: SelectionKey[]) {
    this.selectedItems = itemsKeys;

    // Notify the host component about selection change
    if (this.props.selectionChangedHandler) {
      this.props.selectionChangedHandler(itemsKeys);
    }
  }

  render(): React.ReactNode {
    return null;
  }

}
