# skills

Compare JavaScript to TypeScript migrations with and without a coding skill, then review the outputs in your browser.

## use

[The comparison](js-to-ts-demo.html) shows how a coding agent handled three files with and without a skill, including what it should do when it can't infer a type. [The review page](js-to-ts-review-iteration-1.html) lets you read each output and record your own verdict.

Serve the folder, then open [the review page](http://127.0.0.1:8000/js-to-ts-review-iteration-1.html):

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Type a comment on each result, then choose **Submit All Reviews**. Python's static server rejects writes, so the page downloads `feedback.json` with your comments and status `complete`. Check it's in your downloads before closing the tab.

If you host a review server, the page uses `GET` and `POST` at `/api/feedback`.

## how it works

Each page is one self-contained HTML file. The review page carries its outputs as embedded data, so any static server can show it and there is nothing to build.

A review only counts as saved when the server says so. Saves are sent in order, so an older draft can't overwrite the final review, and the page reports success only after a 2xx response. Anything else falls back to downloading `feedback.json`.

## develop

```sh
node --test
```

The tests run the review page's own script against a small fake DOM and check that comments survive navigation and that a rejected submit downloads `feedback.json`.

## license

MIT, see [LICENSE](LICENSE).
