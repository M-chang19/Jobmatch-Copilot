# JobMatch Copilot

A small starter website for a job-matching copilot experience.

## Run locally

From this folder, start a simple web server:

```bash
python -m http.server 3001
```

Then open http://localhost:3001 in your browser.

## Run with Docker

Build the image:

```bash
docker build -t jobmatch-copilot .
```

Run the container:

```bash
docker run -p 3000:80 jobmatch-copilot
```

Then open http://localhost:3000 in your browser.

## React web starter

A React version is available in the react-web folder.

```bash
cd react-web
npm install
npm run dev
```

Then open http://localhost:3002.

## React Native

You can also use this project as a base for a React Native app with Expo or React Native CLI for iOS and Android.
