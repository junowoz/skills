# Prototype to answer a question

Write the question first: "Will people understand that the row can be swiped?" The question decides how much to build.

| Question | Build |
|---|---|
| Is the order right? | Boxes and real text |
| Does the gesture feel right? | One screen on a phone, with real physics |
| Do they understand it? | A clickable path with real content |
| Can it work with our data? | A thin version on real data |

## Rules

- **Side by side.** Put the versions on one page or behind a switch. People compare better than they judge.
- **Same content in each.** Otherwise you compare the content.
- **Real content**: the longest name, an empty account, 400 rows, a failed payment.
- **Mark it as a prototype** in the page and in the code. No login, no real data of people, no analytics.
- **Tune live.** For feel, put sliders on duration, spring and distance, and copy the final values.

## Try it with people

Give a task, not a tour: "Paula has not paid. Do something about it." Then stay silent. Note where they stop, what they say, what they tap first. Five people show most of the large problems, but they do not give you a percentage.

Do not ask "Do you like it?" Ask "What do you think happens if you tap here?"

## Choose

Pick one version. Take at most one part from another, or you get a mix with no idea. Write what you decided and why, delete the others, and keep a picture of them. Then build it properly: a prototype skipped errors, access and tests for a reason.

## Make the versions truly different

Three is a good number and five the limit. Before you build, name what differs: where the action lives, how much shows at once, what comes first. Three colors of one layout are one version.

- Bad: A blue, B green, C with larger corners.
- Good: A edits in the row, B opens a panel beside the list, C is a page with a next button.

Show one at a time, full size, with a switch that changes at once. Put the versions on a route of their own that production does not ship. Write the honest cost of each, for example "B needs 1,100 px, so on a phone it becomes C". The person chooses. Then the chosen one moves into the product and the route is deleted.
