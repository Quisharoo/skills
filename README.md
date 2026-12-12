# JavaScript to TypeScript, with and without a skill

What should a coding agent do when it can't infer a type? [The comparison](js-to-ts-demo.html) shows how two approaches handled three files. [The review page](js-to-ts-review-iteration-1.html) lets you read the outputs and record your own verdict.

## Try it locally

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the review page](http://127.0.0.1:8000/js-to-ts-review-iteration-1.html), type a comment, go to the next result and come back. Your comment should still be there.

Choose **Submit All Reviews**. Python's static server rejects writes, so the page should offer a download. Check that `feedback.json` contains your comment and has status `complete` before closing the tab.

If you host a review server, the page also supports `GET` and `POST` at `/api/feedback`. It only reports success after a 2xx response.
