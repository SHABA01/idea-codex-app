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
- `sources`: the funder's pages, the date a person read them, and a fingerprint.
  For a web page, `section` marks where the criteria start and end, in lower case.

Use only criteria the funder has published, link to them, and put them in your
own words. Listing a funder does not mean the funder has approved this checker.

## When a funder changes its criteria

`sources.js` compares each page with its fingerprint. IdeaCodex does this about
once a day at `/api/criteria`, and shows people the date, or a warning if a page
has changed. It never changes the scoring by itself, because a misread page would
quietly change people's scores. To update, read the page, change the funder's
file, then set the new `readOn` and `sha256`.
