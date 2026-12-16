> **@/home/poweruser/git/react-timeline-10000/src/featurebookTs/MISC_MiscFeaturesTad.ts#15**  implement this
>
> **File refs**
>
> *@/home/poweruser/git/react-timeline-10000/src/featurebookTs/MISC_MiscFeaturesTad.ts#15*
> ```
>      * There is a GitHub Actions script to publish the storybook & sample app on each push.
> ```

> <pasted_content id="6b46">  
> error Error: getaddrinfo ENOTFOUND nexus.xops-online.com  
> info Visit https://yarnpkg.com/en/docs/cli/install for documentation about this command.  
>     at GetAddrInfoReqWrap.onlookupall [as oncomplete] (node:dns:123:26)  
> error Command failed with exit code 1.  
> info Visit https://yarnpkg.com/en/docs/cli/run for documentation about this command.  
> Error: Process completed with exit code 1.  
> </pasted_content id="6b46">
>
> I think you need to override the repo for featurebook, to go to public instead of nexus?

> no .npmrc needed?

> I mean for me? in the ~.npmrc @famiprog-foundation points to nexus

> if i change by hand the version and run yarn?

> so add .npmrc

> **@/home/poweruser/git/react-timeline-10000/src/featurebookTs/MISC_MiscFeaturesTad.ts#52**  is the text good? if not fix
>
> you need to add impl for **@/home/poweruser/git/react-timeline-10000/src/featurebookTs/MISC_MiscFeaturesTad.ts#45** . I hope you will manage to do a quick cat ... stuff in the one-liner of the script **@/home/poweruser/git/react-timeline-10000/package.json#10**
>
> **File refs**
>
> *@/home/poweruser/git/react-timeline-10000/src/featurebookTs/MISC_MiscFeaturesTad.ts#52*
> ```
>     feature_LL_link_lib() {
> ```
> *@/home/poweruser/git/react-timeline-10000/src/featurebookTs/MISC_MiscFeaturesTad.ts#45*
> ```
>      * That path: `file:/...` is printed by `yarn local-pack` as helper.
> ```
> *@/home/poweruser/git/react-timeline-10000/package.json#10*
> ```
>     "local-pack": "yarn lib-build && mkdir -p dist-local && yarn pack --filename dist-local/crispico-react-timeline-10000-$npm_package_version.tgz",
> ```

