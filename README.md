# CampusShare

Web & Mobile I · Project 2

CampusShare lets university members lend and borrow equipment for free or rent it by the day.
This repository contains the React frontend. The team uses the supplied API without changes.

## Run the API

Use Node.js 24. Extract `wm1-2026-fall-final-project-backend-fixed.zip` outside this repo.
In the extracted folder containing the backend's `package.json`, run these commands.

```sh
npm ci
npm start
```

The default scenario is `campus-share`. If you used a different scenario before, set
`SCENARIO=campus-share` in the backend's `.env` and remove any shell override before restarting.
Check [the active scenario](http://127.0.0.1:3001/api/meta) or open [Swagger](http://127.0.0.1:3001/api-docs/).

For a demo, use `usr-001` as the owner of `lst-001` and `usr-021` as the borrower.
