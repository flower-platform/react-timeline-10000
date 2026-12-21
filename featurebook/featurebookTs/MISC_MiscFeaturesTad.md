# Featurebook > MISC_MiscFeaturesTad.md
Go to [Featurebook > Index](../FEATUREBOOK.md)

## TOC

* [`@Scenario` `feature_SB_storybook()`](#feature_SB_storybook)
* [`@Scenario` `feature_ILL_instead_of_link_lib()`](#feature_ILL_instead_of_link_lib)

## Scenarios

<a id="feature_SB_storybook"></a>
<table>
<tr><td> 

`@Scenario` `feature_SB_storybook()`<br />
</td></tr>
<tr><td>

This lib has a lot of stuff built around storybook. Doc and demo.

```sh
# in demo
yarn storybook
```

Some of the demos are also used by TAD during tests.

There is a GitHub Actions script to publish the storybook & sample app on each push.
See `.github/workflows/demo-app-test-and-deploy-gh-pages.yml`. It runs the TAD tests, then publishes to GitHub Pages:
* sample app: https://flower-platform.github.io/react-timeline-10000/
* storybook: https://flower-platform.github.io/react-timeline-10000/storybook/
</td></tr>
</table>

<a id="feature_ILL_instead_of_link_lib"></a>
<table>
<tr><td> 

`@Scenario` `feature_ILL_instead_of_link_lib()`<br />
</td></tr>
<tr><td>

Using `yarn link` on this lib, so that your app uses it from source (instead of the version from the npm registry), doesn't really work.
This is not specific to this lib. When linking, node looks for the deps of this lib in the lib's own directory, and finds a React there.
Your app has its own React. Hence 2 copies of React, which is not OK.

The workaround we propose:

```sh
yarn local-pack
```

This packages the lib into a `.tgz`.

```jsonc
// Temporarily replace this, in your app's package.json:
"@crispico/react-timeline-10000": "^2.18.0"

// w/ this:
"@crispico/react-timeline-10000": "file:/.../react-timeline-10000/dist-local/crispico-react-timeline-10000-2.19.0-beta.3.tgz",
```

You don't need to write that `file:/...` line yourself: `yarn local-pack` prints it at the end, ready to copy/paste.

One more thing: after each modif in `react-timeline-10000`: increase the version in `package.json`, `yarn local-pack`, update your app's `package.json`, `yarn install` there.

Not a great dev experience, but an acceptable workaround.
</td></tr>
</table>
