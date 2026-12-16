import "semantic-ui-css/semantic.min.css";

import '../src/stories/storybook.css';
import '../../src/style.css';

export const parameters = {
  // actions: { argTypesRegex: "^on[A-Z].*" },
  previewTabs: {
    'storybook/docs/panel': { hidden: true }
  },
  viewMode: 'story',
  controls: {
    disable: true,
    // matchers: {
    //   color: /(background|color)$/i,
    //   date: /Date$/,
    // },
  },
  actions: {
    disable: true
  },
  options: {
    storySort: {
      method: 'configure',
      includeNames: true,
      order: [
        'Features',
        ['Basic', 'Item Renderer', 'Background Layer', '*']
      ]
    }
  }
}

export const decorators = [
  (Story, context) => <>
    <div className="demo">
      <Story />
    </div>
  </>
];
