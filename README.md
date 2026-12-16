# React Timeline 10000 (forked by the Flower Platform team)

## Interesting links

* [Demo](https://flower-platform.github.io/react-timeline-10000/)
* [Storybook (doc, more demos)](https://flower-platform.github.io/react-timeline-10000/storybook)
* [Featurebook](featurebook/FEATUREBOOK.md)
* [Changelog](CHANGELOG.md)

## About `demo-app`

Previously, there was a single project containing the lib + demo app. Now, the demo, scenarios, tests are demo: exist in the `demo-app` subproject. 

In `demo-app/tsconfig.json` and `demo-app/vite.config.ts`, we created the `@famiprog-foundation/react-gantt` alias. This means that from `demo-app` source files:

```ts
// we can do this
import { Timeline, ItemRenderer } from "@famiprog-foundation/react-gantt";

// instead of this 
import { ItemRenderer } from "../../src";
```

### Relation w/ `foundation`

<details>

#### Dependency towards foundation

TODO RM41475  
UPDATE: the following has been disabled, in order to allow building the project in CI/CD w/o dep needing foundation. See `demo-app/src/stories/table/TreeFixedDataTableGantt.stories.tsx`.

`demo-app` depends on `foundation`, which itself depends on this lib. Thanks to the separation, we don't have a dependency cycle.

Currently the dependency towards `foundation` is done by using its source dir. Hence 1/ `foundation` needs to be cloned from git, next to this repo. And 2/ one should run from `foundation-react`: `yarn install`. `foundation` can be also be used as a lib. This is experimental. Look in `demo-app/vite.config.ts` for info.

#### Deps from `@famiprog-foundation/...`, `@crispico/...`

Are published in an internal NPM repo. If the test fails complaining about this, here is the process:

```sh
# if on a PC w/ access to the internal NPM repo, this will download it from that repo
npm pack @famiprog-foundation/utils@1.0.0
tar zxf famiprog-foundation-scriptable-ui-2.0.1.tgz
cd package
npm publish --access public --@famiprog-foundation:registry=https://registry.npmjs.org/
```
</details>

---

## Intro

This fork is developed and maintained by the "Flower Platform" team (which FYI has authored in the past [Gantt4Flex](http://gantt4flex.crispico.com/), a popular (at that time) commercial Gantt diagramming component during the [Adobe Flex](http://flex.apache.org/) era). The motivation of our contributions is driven by the fact that we use "react-timeline-9000" in some of our industrial projects.

## Working with linked libraries in development

Sometimes even if I ```yarn link``` a library, when running storybook it doesn't take into account the linked library. 
This was noticed working with the ```fixed-data-table-2``` libray as a linked library.

The solution for this problem was mentioned here: https://dev.to/hontas/using-vite-with-linked-dependencies-37n7: it should be added in the ```vite.config.ts``` file, on the ```optimizeDeps``` section: ```exclude: ["fixed-data-table-2"]```

Even the above solution worked for our case, we don't understand very good from were the old library version was taken from. Because in our case, even if we removed the ```node_modules/.cached```, an old version of the library was used (could be that it was requested from the npm registry, because in ```package.json``` the old version was referenced). 

## Testing (TAD)

The `demo-app` uses `TAD` (see `*TestsAreDemo.tsx`).

For numbers derived from **layout** (pixel positions/sizes, or time from pixel math), prefer **`approximately`** with a small tolerance (usually **`delta = 1`**) instead of strict **`equal`**. Browsers, resolution, and DPI often cause differences of **≤ 1 px** without a logic bug.

Use a **larger delta** (e.g. **2–3 px**) only after you’ve verified there isn’t a real bug. Document *why* a wider tolerance is acceptable so it doesn’t hide incorrect behavior.

## Building

* make sure the tests pass, on GitHub Actions (CI/CD)
* increment version in `package.json`
* add the new version in `CHANGELOG.md`
* `yarn lib-build`
* `yarn publish`
* commit
* add tag

# Original `README.md` of the upstream repo is below

---

A performance focused timeline component in react
## Build Status
[![Build Status](https://travis-ci.org/BHP-DevHub/react-timeline-9000.svg?branch=master)](https://travis-ci.org/BHP-DevHub/react-timeline-9000)
[![CodeFactor](https://www.codefactor.io/repository/github/bhp-devhub/react-timeline-9000/badge)](https://www.codefactor.io/repository/github/bhp-devhub/react-timeline-9000)
[![npm (scoped)](https://img.shields.io/npm/v/react-timeline-9000.svg)](https://www.npmjs.com/package/react-timeline-9000)

## Demo
* http://react-timeline-9000.s3-website-ap-southeast-2.amazonaws.com/

## Documentation
* http://react-timeline-9000.s3-website-ap-southeast-2.amazonaws.com/docs/


## Getting Started

| Action         | Command                               |
| -------------- | ------------------------------------- |
| Build          | `$ make`                              |
| Test           | `$ make test` or  `$ make test-watch` |
| Run dev server | `$ make run`                          |

* Add `import react-timeline-9000/lib/style.css` (or use your own styles based on this file)

## Contributing
Feel free to make a PR :)

# Interaction

Default interaction for multiple selection is largely governed by the leading item, which is defined as the item that is directly interacted with when multiple items are selected.

## Dragging

All items will move by the same horizontal delta and row changes will be calculated by the row delta of the leading item

## Resizing

All items will gain the resize delta from the leading item.

### Overriding the default behaviour

TBA

`onInteraction(type, changes, leadTimeDelta, leaderGroupDelta,selectedItems)` 

# Props Summary

See http://react-timeline-9000.s3-website-ap-southeast-2.amazonaws.com/docs/ for detailed docs

## Props
| Name               | Default     | Description                                                                                                                                              |
| ----------------   | -------     | ------------------------------------------------------------------------------------------------------------                                             |
| groupOffset        |             |                                                                                                                                                          |
| startDate          |             |                                                                                                                                                          |
| endDate            |             |                                                                                                                                                          |
| snapMinutes        |             |                                                                                                                                                          |
| showCursorTime     |             |                                                                                                                                                          |
| cursorTimeFormat   |             |                                                                                                                                                          |
| itemHeight         |             |                                                                                                                                                          |
| timelineMode       |             |                                                                                                                                                          |
| timebarFormat      |             |                                                                                                                                                          |
| itemRenderer       |             |                                                                                                                                                          |
| itemClassName      | | Class name applied to all items |
| groupRenderer      |             |                                                                                                                                                          |
| shallowUpdateCheck | False       | If true timeline will try to minimize re-renders . Set to false if items don't show up/update on prop change                                             |
| forceRedrawFunc  | () => False | Function called when `shallowUpdateCheck`==true. If returns true the timeline will be redrawn. If false the library will decide if redrawing is required |
| useMoment        | True        | If true timeline will use moment for dates (including for items and rowLayers); otherwise the type for dates is number |

## Data
| Name             |
| ---------------- |
| items            |
| groups           |
| selectedItems    |

### Items

Required props:
* key - number or string

### Groups

Required props:
* id - number - needs to be consecutive

## Callbacks
| Name                  |
| ----------------      |
| onItemClick           |
| onItemDoubleClick     |
| onItemContext         |
| onInteraction         |
| onRowClick            |
| onRowContext          |
| onRowDoubleClick      |
| onItemHover           |
| onItemLeave           |
| onGroupRowClick       |
| onGroupRowDoubleClick |

# Styling
* View `src/style.css` for styling examples.
* For the default styles, import `react-timeline-9000/lib/style.css`

### Default Z-indexes
| Item                                  | Index |
| ------------------------------------- | ----- |
| Row Layers                            | 1     |
| Vertical markers                      | 2     |
| Timeline items                        | 3     |
| Timeline items when dragging/resizing | 4     |
| Selection box (for multi-select)      | 5     |

