import { createTestids } from '@famiprog-foundation/tests-are-demo';
import { Alert } from 'antd';
import { IAction } from '@famiprog-foundation/react-gantt';
import { useState } from 'react';
import { Button } from 'semantic-ui-react';
import { contextMenuStandaloneScenarios } from './ContextMenuStandaloneScenarios';
import { SimpleListItem, SimpleListWithContextMenu } from './SimpleListWithContextMenu';
import './SimpleListWithContextMenu.css';

export default {
    title: 'Features/Context Menu Standalone',
    includeStories: /^[A-Z]/
};

export const contextMenuStandaloneStoryTestids = createTestids('ContextMenuStandaloneStory', {
    selectedItemsSpan: '',
    lastActionSpan: ''
});

const initialItems: SimpleListItem[] = [
    { key: 1, title: 'Buy milk' },
    { key: 2, title: 'Walk the dog' },
    { key: 3, title: 'Write the report' },
    { key: 4, title: 'Call mom' },
    { key: 5, title: 'Fix the bike' },
];

/**
 * The user of the host component: provides the actions, and reacts to the selection.
 */
export const SimpleList = () => {
    const [items, setItems] = useState<SimpleListItem[]>(initialItems);
    const [done, setDone] = useState<(number | string)[]>([]);
    const [selectedItems, setSelectedItems] = useState<(number | string)[]>([]);
    const [lastAction, setLastAction] = useState<string>('');
    const [isSelectionForced, setIsSelectionForced] = useState<boolean>(false);

    const count = (keys: (number | string)[]) => keys.length + (keys.length === 1 ? ' item' : ' items');
    const titles = (keys: (number | string)[]) => items.filter(item => keys.includes(item.key)).map(item => item.title).join(', ');

    // Similar to `Timeline.onContextMenuShow`. Each action decides, based on the selection, if it's visible/enabled.
    const onContextMenuShow = (): IAction[] => [
        {
            // only for an empty selection, i.e. right click on the empty area
            icon: 'plus',
            label: 'Add item',
            isVisible: param => param.selection.length === 0,
            run: () => {
                const key = Math.max(0, ...items.map(item => item.key as number)) + 1;
                setItems([...items, { key, title: 'New item ' + key }]);
                setLastAction('Add item');
            }
        },
        {
            // only for a single item; disabled (but visible) when several items are selected
            icon: 'info circle',
            label: param => param.selection.length === 1 ? 'Show details for: ' + titles(param.selection) : 'Show details (only for 1 item)',
            isVisible: param => param.selection.length > 0,
            isDisabled: param => param.selection.length !== 1,
            run: param => setLastAction('Show details: ' + titles(param.selection))
        },
        {
            // works on the whole (multiple) selection
            icon: 'check',
            label: param => 'Toggle done (' + count(param.selection) + ')',
            isVisible: param => param.selection.length > 0,
            run: param => {
                setDone(done.filter(key => !param.selection.includes(key)).concat(param.selection.filter(key => !done.includes(key))));
                setLastAction('Toggle done: ' + titles(param.selection));
            }
        },
        {
            // a group ("composed" action): click => expands/collapses the children, which receive the same params.
            // The group doesn't know its children: they point to it via `parentKey`.
            key: 'priority',
            icon: 'flag',
            label: 'Set priority',
            isVisible: param => param.selection.length > 0,
            composed: true
        },
        ...['High', 'Normal', 'Low'].map((priority, index): IAction => ({
            key: priority.toLowerCase(),
            parentKey: 'priority',
            orderIndex: index,
            label: param => priority + ' (' + count(param.selection) + ')',
            run: param => setLastAction('Set priority ' + priority + ': ' + titles(param.selection))
        })),
        {
            // a group w/ a single visible child (only for a single item) => the child is shown directly, as "Share by email"
            key: 'share',
            icon: 'share',
            label: 'Share',
            composed: true,
            delegateIfSingleChild: true
        },
        {
            key: 'email',
            parentKey: 'share',
            label: 'by email',
            isVisible: param => param.selection.length > 0,
            run: param => setLastAction('Share by email: ' + titles(param.selection))
        },
        {
            key: 'link',
            parentKey: 'share',
            label: 'as link',
            isVisible: param => param.selection.length === 1,
            run: param => setLastAction('Share as link: ' + titles(param.selection))
        },
        {
            icon: 'trash',
            label: param => 'Delete (' + count(param.selection) + ')',
            isVisible: param => param.selection.length > 0,
            run: param => {
                setItems(items.filter(item => !param.selection.includes(item.key)));
                setLastAction('Delete: ' + titles(param.selection));
            }
        },
    ];

    return <>
        <Alert message={<>
            Click to select; <b>CTRL</b> + click to add/remove; <b>SHIFT</b> + click to select a range. Right click on items or on the empty area.
            Source code of the host component: <code>SimpleListWithContextMenu.tsx</code>
        </>} />
        <span>
            <Button toggle active={isSelectionForced} onClick={() => setIsSelectionForced(!isSelectionForced)}>Force selection programmatically</Button>
            (to items 1 and 2; the user cannot change the selection via interaction)
        </span>
        <Alert type="info" message={<>
            Selected: <span data-testid={contextMenuStandaloneStoryTestids.selectedItemsSpan}>{[...selectedItems].sort().join(', ')}</span>
            <br />Last action: <span data-testid={contextMenuStandaloneStoryTestids.lastActionSpan}>{lastAction}</span>
        </>} />
        <SimpleListWithContextMenu
            items={items.map(item => done.includes(item.key) ? { ...item, title: '✔ ' + item.title } : item)}
            onContextMenuShow={onContextMenuShow}
            selectedItems={isSelectionForced ? [1, 2] : undefined}
            onSelectionChange={setSelectedItems} />
    </>;
};

SimpleList.parameters = {
    scenarios: Object.values(contextMenuStandaloneScenarios)
};
