# Application checker

Scores a funding application against one funder's criteria, and returns the weak
points and the questions a judge could ask. IdeaCodex is its first user, in
`server/check.js`. It is not published as a package yet.

```js
import { createChecker } from "./checker/index.js";
import tonyElumelu from "./checker/funders/tony-elumelu.js";

const check = createChecker({ funder: tonyElumelu, ask });
const report = await check(applicationText);
```

`ask({ system, messages, schema, effort, temperature, maxTokens, signal })` calls
your AI and returns its JSON answer as an object, or `null` if it can't be read.
`server/ai.js` has a working one.

## Add a funder

Copy a file in `funders/` and change:

- `id`: a short name
- `assesses`: what is being judged, to finish "You are a strict, fair assessor of..."
- `criteria`: each with an `id`, `label`, `weight` and `asks`. Weights must add up to 100.
- `scoreMeanings`: what each score range means
- `checklist`: optional yes or no questions, answered apart from the score
- `sources`: the funder's pages, and the date a person read them

Use only criteria the funder has published, link to them, and put them in your
own words. Listing a funder does not mean the funder has approved this checker.

## When a funder changes its criteria

`<funder>.published.js` holds what the page said when a person last read it, and
how to read it again. `updates.js` compares the two about once a week:

- A change is used at once if the page and the website's own copy agree, the
  table has the shape we know, the weights add up to 100, nothing in it could
  steer the AI, the score meanings are the same, and the edit is a day old.
- A big change waits for the owner: a criterion that counts for 20% or more is
  dropped or mostly rewritten, two or more are new, or 20 points of weight move.
- Anything else that looks different is left alone until a person has read it.

An update lives only as long as the page says it, so copy it into both funder
files afterwards. `/api/criteria` shows the last result, and `/api/notify` emails
the owner when `RESEND_API_KEY` and `OWNER_EMAIL` are set.
