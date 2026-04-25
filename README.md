# GitHub Trending CLI

Simple Node.js CLI that shows trending GitHub repositories by timeframe.

This project is built for:
https://roadmap.sh/projects/github-trending-cli

## Run

```bash
npm install
npm run trending-repos -- --duration week --limit 10
```

## Options

- `--duration` : `day`, `week`, or `month`
- `--limit` : number of repositories to show (1-100)
