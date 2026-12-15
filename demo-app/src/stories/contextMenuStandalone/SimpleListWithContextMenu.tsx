import { createTestids } from '@famiprog-foundation/tests-are-demo';
import { computeSelection, ContextMenu, IAction, IActionParam, SelectionKey } from '@famiprog-foundation/react-gantt';
import React from 'react';

/**
 * Minimal host component that integrates the context menu (and the selection) of the lib.
 * It's meant as a guide for integrating them into any component: list, table, tree, etc.
 *
 * The selection is kept in the state of the host (here: the React state; in a real app it may be e.g. Redux).
 * The lib only provides the logic that computes the new selection: `computeSelection()`, a pure function.
 *
 * The steps are marked w/ "STEP n" in the code below:
 * 1. keep the selection (i.e. the keys of the selected items) in the state of the host;
 * 2. on mouse down on an item (or on the empty area) => `computeSelection()` and store the result;
 * 3. on right click => prevent the browser menu, and remember where to open our menu;
 * 4. render `ContextMenu`, w/ the actions provided by the user of the host, and w/ the current selection;
 * 5. when the items change (e.g. deleted, reloaded) => remove from the selection the keys that don't exist any more.
 */

type Point = { x: number, y: number };

export type SimpleListItem = {
    key: SelectionKey,
    title: string
}

export type SimpleListWithContextMenuProps = {
    items: SimpleListItem[],

    /**
     * Same contract as `Timeline.onContextMenuShow`: called each time the menu opens; returns the actions.
     * The actions receive `param.selection`, i.e. the keys of the selected items.
     */
    onContextMenuShow?: (actionParam: IActionParam) => IAction[],

    /**
     * Default `true`. If `false`, at most 1 item is selected (CTRL/SHIFT are ignored).
     */
    multipleSelection?: boolean,

    /**
     * Optional. If set, the selection is "forced", i.e. user interaction doesn't change it.
     */
    selectedItems?: SelectionKey[],

    onSelectionChange?: (selectedItems: SelectionKey[]) => void
}

type SimpleListWithContextMenuState = {
    /**
     * STEP 1: the selection. The keys are in the order they were selected (the last one is the "anchor" for SHIFT + click).
     */
    selectedItems: SelectionKey[],

    /**
     * `undefined` => menu closed.
     */
    contextMenuPosition?: Point
}

export const simpleListTestids = createTestids('SimpleList', {
    list: '',
    item: ''
});

export class SimpleListWithContextMenu extends React.Component<SimpleListWithContextMenuProps, SimpleListWithContextMenuState> {

    state: SimpleListWithContextMenuState = { selectedItems: this.props.selectedItems ?? [] };

    componentDidUpdate(prevProps: SimpleListWithContextMenuProps) {
        if (prevProps.selectedItems?.toString() !== this.props.selectedItems?.toString()) {
            // the forced selection was set/changed/removed
            this.setSelection(this.props.selectedItems ?? []);
        } else if (prevProps.items !== this.props.items && !this.props.selectedItems) {
            // STEP 5: the selection holds only keys, not items. So it's the job of the host to forget the keys that disappeared.
            // Not done when the selection is forced, because then the selection belongs to the caller.
            const keys = this.props.items.map(item => item.key);
            const cleaned = this.state.selectedItems.filter(key => keys.includes(key));
            if (cleaned.length !== this.state.selectedItems.length) {
                this.setSelection(cleaned);
            }
        }
    }

    protected setSelection(selectedItems: SelectionKey[]) {
        this.setState({ selectedItems });
        this.props.onSelectionChange?.(selectedItems);
    }

    /**
     * STEP 2: called on mouse down on an item (`clickedKeys` = `[key]`) or on the empty area (`clickedKeys` = `[]`).
     * `computeSelection()` handles:
     * - simple click => select only the clicked item (or nothing, for the empty area);
     * - CTRL + click => add/remove the item to/from the selection;
     * - SHIFT + click => select the range (because we pass `orderedKeys`; w/o it, SHIFT works like CTRL);
     * - right click on an already selected item => keep the selection (so that the actions run on all of them).
     */
    protected onMouseDown(clickedKeys: SelectionKey[], e: React.MouseEvent) {
        if (this.props.selectedItems) {
            return; // forced selection
        }
        const newSelection = computeSelection(this.state.selectedItems, clickedKeys, e.nativeEvent, {
            multiple: this.props.multipleSelection ?? true,
            orderedKeys: this.props.items.map(item => item.key)
        });
        if (newSelection !== this.state.selectedItems) { // same reference => unchanged
            this.setSelection(newSelection);
        }
    }

    render() {
        // what the actions receive. A richer host may add things here, cf. `IGanttActionParam` (`row`, `time`)
        const actionParam: IActionParam = { selection: this.state.selectedItems };

        return <>
            <div className="SimpleList" data-testid={simpleListTestids.list}
                // STEP 2b: mouse down on the empty area => empty selection (or unchanged, if CTRL is pressed)
                onMouseDown={e => this.onMouseDown([], e)}
                // STEP 3: right click (anywhere in the list). Note: "mousedown" is fired before "contextmenu", so at this
                // point the selection is already updated by STEP 2
                onContextMenu={e => {
                    e.preventDefault(); // otherwise the browser would show its own menu
                    // a new object each time => the menu (re)opens, even if it's already opened
                    this.setState({ contextMenuPosition: { x: e.clientX, y: e.clientY } });
                }}>

                {this.props.items.map((item, index) =>
                    <div key={item.key} data-testid={simpleListTestids.item + '_' + index}
                        className={'SimpleList_item' + (this.state.selectedItems.includes(item.key) ? ' SimpleList_item_selected' : '')}
                        // STEP 2a: mouse down (left or right button) on an item
                        onMouseDown={e => {
                            e.stopPropagation(); // don't reach STEP 2b
                            this.onMouseDown([item.key], e);
                        }}>
                        {item.title}
                    </div>
                )}
            </div>

            {/* STEP 4: rendered only while opened.
                IMPORTANT: NOT a child of the list <div>. ContextMenu uses a Popup, i.e. a React portal. React events bubble through
                portals to the React parents. If this were inside the list, a mouse down on a menu entry would reach STEP 2b
                => the selection would be cleared before the action runs. */}
            {this.state.contextMenuPosition &&
                <ContextMenu
                    positionToOpen={this.state.contextMenuPosition}
                    paramsForAction={actionParam}
                    actions={this.props.onContextMenuShow?.(actionParam) ?? []}
                    onClose={() => this.setState({ contextMenuPosition: undefined })} />}
        </>;
    }
}
