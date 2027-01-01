# Work that needs more than one skill

The order matters more than the number. Each step makes the next one cheaper: nobody polishes a screen that breaks, or tunes an animation that will be removed. Skip a step when it has nothing to do, and say that you did.

Copy a request, change the part in capitals, and let each skill finish its fixes before the next one starts.

## A new screen

1. `design-set-direction`: who it is for, what comes first, one direction.
2. `writing-write-interface-copy`: the real words, because they decide the sizes.
3. `design-set-type-and-color`, only if the project has no scale yet.
4. `design-build-data-view`, only if it has a table, a chart or a long list.
5. `design-test-screen`: widths, touch, slow network, the worst real data.

> Design and build THE SCREEN. Start with design-set-direction and write the real text before the layout. When it works, run design-test-screen and fix what it finds. Show me the one-page direction and the before and after pictures.

## A screen that exists and looks unfinished

1. `design-test-screen`: first what breaks.
2. `design-fix-layout`: then what is crooked, and what jumps.
3. `design-make-accessible`: keyboard, focus and contrast, while the structure is open.
4. `motion-animate-ui`: take out, fix, and only then add. Motion on a layout that jumps cannot be judged.
5. `design-polish-screen`: last, for what the others do not own.

> Go through THE SCREEN with design-test-screen, design-fix-layout, design-make-accessible, motion-animate-ui and design-polish-screen, in this order. Apply the fixes of each one before the next. One report at the end.

## A change in the code

1. `code-ship-change`: from request to a reviewed pull request.
2. `agents-learn-corrections`: if you had to correct the agent, so that it happens once.

> Ship THE CHANGE with code-ship-change. At the end, tell me which of my corrections should become rules.

## A launch

1. `code-prepare-launch`: the flows that cost money or trust.
2. `product-design-paywall`, if it charges.
3. `app-store-set-up-account` and `mobile-launch-app`, if it is an app. Start the account early, because others have to approve it.
4. `writing-remove-ai-tone`: the page and the store text.

> We launch PRODUCT on DATE. Run code-prepare-launch and give me what blocks the launch first, and the rest after it.

## While you are away

1. `agents-write-instructions`: a request with a check that says it is done.
2. `agents-work-alone`: the work, with limits.
3. `agents-close-session`: so that the next session starts where this one ended.

> Write the task prompt for THE WORK with agents-write-instructions, show it to me, and after my yes do it with agents-work-alone.
