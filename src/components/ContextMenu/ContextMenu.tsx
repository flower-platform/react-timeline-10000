import { TestsAreDemoCheat, createTestids } from '@famiprog-foundation/tests-are-demo';
import _ from 'lodash';
import React from 'react';
import { Icon, Menu, Popup, StrictPopupProps } from 'semantic-ui-react';
import { IAction, IActionParamForRun } from './IAction';

export type Point = { x: number, y: number };

type Position = StrictPopupProps["position"];

type IParamsForAction = {
  selection: any[];
  position?: Position;
  [key: string]: any;
}
interface ContextMenuProps {
  actions: IAction[];

  paramsForAction: IParamsForAction;
  /**
   * if undefined => the menu is closed else {x, y} position where the menu should open
   */
  positionToOpen?: Point;
  /**
   * While `true`, the menu ignores all close requests. Use it when some modals are
   * opened from the opened menu.
   * 
   * The `Popup`, used by menu, treats a click in those modals as an outside click, so
   * without this flag the menu would close and unmount the modals. The caller must set
   * it back to `false` when the modal closes.
   */
  preventMenuClose?: boolean;
  /**
   * it is given to the Popup in order to have possibility to customize its style
   */
  className?: string;
  /**
   * Callback for extra actions when the menu is closed
   */
  onClose?: () => void;
  /**
   * Callback to render some content in the popup before the menu with effective actions
   */
  preRenderContent?: () => React.ReactElement
}

const testids = createTestids('ContextMenu', {
  popup: '',
  menuItem: ''
});
export const contextMenuTestIds = testids;

export type ContextMenuState = {
  isOpened?: boolean,
  isAdjusted: boolean,
  x: number,
  y: number,
  /**
   * Keys (cf. `getKey()`, joined w/ "_" for nested groups) of the groups (i.e. `IAction.composed`) that are expanded.
   */
  expandedGroups: string[]
}

export class ContextMenu extends React.Component<ContextMenuProps, ContextMenuState> {

  id = _.uniqueId("ContextMenu");

  constructor(props: ContextMenuProps) {
    super(props);
    this.close = this.close.bind(this);
    this.state = {
      isOpened: props.positionToOpen ? true : false, isAdjusted: false,
      x: props.positionToOpen?.x ?? 0, y: props.positionToOpen?.y ?? 0, expandedGroups: []
    }
  }

  shouldComponentUpdate(nextProps: ContextMenuProps, nextState: ContextMenuState) {
    return (
      nextProps.positionToOpen !== this.props.positionToOpen ||
      nextProps.className !== this.props.className ||
      nextProps.preRenderContent !== this.props.preRenderContent ||
      nextProps.preventMenuClose !== this.props.preventMenuClose ||
      !_.isEqual(nextProps.actions, this.props.actions) ||
      !_.isEqual(nextProps.paramsForAction, this.props.paramsForAction) ||
      nextState.x !== this.state.x ||
      nextState.y !== this.state.y ||
      nextState.isOpened !== this.state.isOpened ||
      nextState.isAdjusted !== this.state.isAdjusted ||
      nextState.expandedGroups !== this.state.expandedGroups
    );
  }

  componentDidMount(): void {
    if (this.props.positionToOpen) {
      this.adjustPopup(this.props.positionToOpen.x, this.props.positionToOpen.y);
    }
  }

  componentDidUpdate(prevProps: Readonly<ContextMenuProps>, prevState: Readonly<ContextMenuState>, snapshot?: any): void {
    if (this.props.positionToOpen != prevProps.positionToOpen) {
      this.setState({ isAdjusted: false, isOpened: this.props.positionToOpen ? true : false, x: this.props.positionToOpen?.x ?? 0, y: this.props.positionToOpen?.y ?? 0, expandedGroups: [] }, () => {
        this.props.positionToOpen && this.adjustPopup(this.props.positionToOpen.x, this.props.positionToOpen.y)
      });
    }
  }

  close() {
    if (!this.props.preventMenuClose) {
      this.setState({ isOpened: false });
      this.props.onClose && this.props.onClose();
    }
  }

  /**
   * Adjusts the popup's coordinates to ensure it stays within the viewport boundaries.
   * This method is called exclusively when the popup is opened.
   * * @param x - The initial horizontal cursor coordinate
   * * @param y - The initial vertical cursor coordinate
   */
  adjustPopup(x: number, y: number) {
    // Get the current dimensions of the popup element
    const { width = 0, height = 0 } = document.getElementById(this.id)?.getBoundingClientRect() || {} as DOMRect;

    let finalX = x, finalY = y;
    // If the popup overflows the right edge of the screen, flip it to the left side of the cursor
    if (x + width > window.innerWidth) {
      // Ensure it doesn't go off the left edge of the screen (min boundary of 0)
      finalX = Math.max(0, x - width);
    }

    // If the popup overflows the bottom edge of the screen, flip it above the cursor
    if (y + height > window.innerHeight) {
      // Ensure it doesn't go off the top edge of the screen (min boundary of 0)
      finalY = Math.max(0, y - height);
    }

    // Update the component state with the safe, adjusted coordinates and mark as adjusted
    this.setState({ x: finalX, y: finalY, isAdjusted: true })
  }

  getPopupContext(): HTMLElement {
    const left = this.state.x;
    const top = this.state.y;
    return {
      getBoundingClientRect: () => ({
        left,
        top,
        right: left + 1,
        bottom: top + 1,
        height: 0,
        width: 0
      })
    } as HTMLElement;
  }

  protected getKey(action: IAction): string | undefined {
    return action.key instanceof Function ? action.key(this.props.paramsForAction) : action.key;
  }

  protected getLabel(action: IAction): string | undefined {
    return action.label instanceof Function ? action.label({ ...this.props.paramsForAction }) : action.label;
  }

  /**
   * Cf. `ActionHelper.processAndIterateActions()` from flower-platform. The actions are a flat list; a child points to its parent
   * (cf. `IAction.parentKey`).
   *
   * @returns parent key (`undefined` for the top level) => its actions, sorted by `orderIndex`
   */
  protected getActionsByParentKey(): Map<string | undefined, IAction[]> {
    const result = new Map<string | undefined, IAction[]>();
    // stable sort => the same orderIndex keeps the order from the list
    _.sortBy(this.props.actions, action => action.orderIndex ?? 0).forEach(action => {
      const siblings = result.get(action.parentKey);
      siblings ? siblings.push(action) : result.set(action.parentKey, [action]);
    });
    return result;
  }

  /**
   * @param ancestors keys of the groups above; protects against cycles (e.g. a group which is its own parent)
   */
  protected getVisibleActions(parentKey: string | undefined, actionsByParentKey: Map<string | undefined, IAction[]>, ancestors: string[]): IAction[] {
    return (actionsByParentKey.get(parentKey) || []).filter(action => {
      if (action.isVisible && !action.isVisible(this.props.paramsForAction)) {
        return false;
      }
      if (!action.composed) {
        return true;
      }
      const key = this.getKey(action);
      // a group w/o visible children is useless
      return key !== undefined && !ancestors.includes(key) && this.getVisibleActions(key, actionsByParentKey, [...ancestors, key]).length > 0;
    });
  }

  protected toggleGroup(groupKey: string) {
    const expandedGroups = this.state.expandedGroups;
    this.setState({ expandedGroups: expandedGroups.includes(groupKey) ? expandedGroups.filter(k => k !== groupKey) : [...expandedGroups, groupKey] });
  }

  /**
   * @param parentKey `undefined` for the top level actions; the key of the group (i.e. `IAction.key`) otherwise.
   * @param keyPrefix "" for the top level actions; "<groupKey>_" for the children of a group (nested groups => the keys of all ancestors).
   * @param level 0 for the top level actions; used for the indentation.
   */
  protected renderActions(parentKey: string | undefined, actionsByParentKey: Map<string | undefined, IAction[]>, ancestors: string[], keyPrefix: string, level: number): React.ReactNode[] {
    return _.flatMap(this.getVisibleActions(parentKey, actionsByParentKey, ancestors),
      (action, index) => this.renderAction(action, index, actionsByParentKey, ancestors, keyPrefix, level));
  }

  /**
   * @param index of the action among its visible siblings; used as key if the action has no key.
   * @param labelPrefix not empty when a group w/ `delegateIfSingleChild` is replaced by its single visible child.
   */
  protected renderAction(action: IAction, index: number, actionsByParentKey: Map<string | undefined, IAction[]>, ancestors: string[],
    keyPrefix: string, level: number, labelPrefix: string = ""): React.ReactNode[] {
    const ownKey = this.getKey(action);
    const key = keyPrefix + (ownKey || index);
    const label = labelPrefix + (this.getLabel(action) ?? "");
    // 1.14285714em = the default left padding of a semantic menu item
    const style = level > 0 ? { paddingLeft: 'calc(1.14285714em + ' + (1.5 * level) + 'em)' } : undefined;

    if (action.composed) {
      // visible => has key (cf. getVisibleActions())
      const childAncestors = [...ancestors, ownKey!];
      if (action.delegateIfSingleChild) {
        const visibleChildren = this.getVisibleActions(ownKey, actionsByParentKey, childAncestors);
        if (visibleChildren.length === 1) {
          return this.renderAction(visibleChildren[0], 0, actionsByParentKey, childAncestors, key + "_", level, label + " ");
        }
      }
      const expanded = this.state.expandedGroups.includes(key);
      const result: React.ReactNode[] = [<Menu.Item
        data-testid={testids.menuItem + "_" + key}
        key={key}
        className="rct9k-context-menu-group"
        style={style}
        icon={action.icon}
        disabled={action.isDisabled ? action.isDisabled(this.props.paramsForAction) : false}
        content={<span>
          {label}
          <Icon name={expanded ? 'caret down' : 'caret right'} style={{ marginLeft: '0.5em' }} />
        </span>}
        onClick={() => this.toggleGroup(key)}>
      </Menu.Item>];
      if (expanded) {
        result.push(...this.renderActions(ownKey, actionsByParentKey, childAncestors, key + "_", level + 1));
      }
      return result;
    } else if (!action.renderInMenu) {
      return [<Menu.Item
        data-testid={testids.menuItem + "_" + key}
        key={key}
        style={style}
        icon={action.icon}
        disabled={action.isDisabled ? action.isDisabled(this.props.paramsForAction) : false}
        content={label}
        onClick={(event) => {
          let params: IActionParamForRun = { ...this.props.paramsForAction, closeContextMenu: this.close, eventPoint: { x: event.clientX, y: event.clientY } }
          action.run && action.run(params);
          if (!params.dontCloseContextMenuAfterRunAutomatically) {
            this.close();
          }
        }}>
      </Menu.Item>];
    } else {
      return [React.cloneElement(action.renderInMenu({ ...this.props.paramsForAction, closeContextMenu: this.close }), { key, "data-testid": testids.menuItem + "_" + key })];
    }
  }

  render() {
    const actionsByParentKey = this.getActionsByParentKey();
    const visibleActions = this.getVisibleActions(undefined, actionsByParentKey, []);
    return <>
      <TestsAreDemoCheat objectToPublish={this} />
      <Popup id={this.id} className={this.props.className} basic wide='very' data-testid={testids.popup} context={this.getPopupContext()}
        style={{ maxHeight: '80vh', maxWidth: '80vw', overflow: 'auto', visibility: this.state.isAdjusted ? 'visible' : 'hidden' }}
        positionFixed
        position='bottom left'
        onClose={() => {
          this.close();
        }} open={(this.state.isOpened && visibleActions.length > 0)}>
        {this.props.preRenderContent?.()}
        <Menu className="rct9k-context-menu" secondary vertical >
          {this.renderActions(undefined, actionsByParentKey, [], "", 0)}
        </Menu>
      </Popup>
    </>
  }
}
