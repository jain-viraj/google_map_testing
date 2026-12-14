# Google Maps ABL practical project

This project runs browser checks against the public Google Maps website. It requires Node.js, npm, internet access, and installed Chrome and Edge. No Maps API key is needed.

```powershell
npm install
npm run test:headed
```

Use `npm run test:chrome` for Chrome alone. Each run uses a fresh browser profile and writes results to `runs/latest.json`. See **Practical-report.md** for the live observations, the full 12-case test matrix, performance trials, and the Android procedure. The browser suite automates TC01–TC07 and the slow-search check. TC12 summarizes the core browser checks, and its Android row is completed on a phone. Browser tests depend on Google's English UI labels and available routes.

The slow-network check uses Chrome browser-session throttling at 400 ms added latency, 50,000 bytes/s download and 20,000 bytes/s upload, with the browser cache disabled for that check. A timeout fails the slow-search check. Timings include URL navigation and the visible result wait, so they represent end-to-end measurements.
