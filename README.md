# Home Energy Monitor — Household Energy Management

A browser-based portfolio project for logging home electricity consumption, visualizing usage, and projecting energy costs. Built using HTML, CSS, and vanilla JavaScript; no external libraries, backend, API keys, or Python required.

## Features
- Add or update daily kWh readings; delete or export them to CSV.
- Interactive usage chart and totals.
- 30-day consumption projection based on the average of the last seven **recorded** days.
- Adjustable flat electricity rate (INR/kWh) and budget comparison.
- Estimate appliance energy consumption from watts and daily operating hours.
- Local browser storage; fictional demo readings are clearly identified.
- Responsive layout and keyboard-accessible forms.

## Run locally
Download and unzip the folder, then double-click `index.html` in a desktop web browser. Clear the sample readings before adding real ones. The app requires no internet connection once the files are extracted. Local storage support for file URLs varies by browser, so export CSV before closing if it is unavailable.

## How it works
- 1 kWh = 1 unit of electricity.
- Daily appliance kWh = watts × hours / 1000.
- Average daily consumption = total of up to seven latest recorded days / count of those days.
- Projected 30-day energy = average × 30.
- Estimated 30-day energy cost = projected kWh × rate.

Example: 3 and 7 kWh recorded → mean 5 kWh → 150 kWh per 30 days → ₹1,050 at ₹7/kWh.

Missing days are not counted as zero. The estimate assumes future consumption resembles the recent logged days and is not a trained ML forecast. Actual utility bills may include fixed charges, taxes and slab pricing. Appliance wattage varies in real use. There is no smart-meter integration or cross-device sync.

## File guide
- `index.html`: page structure and inputs
- `styles.css`: layout and styling
- `energy.js`: reusable validation and calculations
- `app.js`: browser interaction, charts, storage and CSV download
- `test.js`: optional Node.js calculation tests (run `node test.js`)

## Add this project to GitHub
1. Open https://github.com/new and sign in.
2. Enter repository name `household-energy-management`. Keep it Private while learning, or choose Public only if you want anyone to see the code. Leave the auto-generated README and other initialization options unchecked.
3. Create repository. On the empty-repository screen, choose the link to upload an existing file.
4. Extract the ZIP on your computer, open the project folder, and upload the six source files individually (not the ZIP and not an enclosing folder).
5. Commit with message `Initial household energy management dashboard`.
6. Optional live demo for public GitHub Free repos: Settings → Pages → Deploy from a branch → main → / (root) → Save. Use the published URL shown after deployment.
7. Before sharing publicly, make sure no real energy records, personal documents, or secrets are included. The repository contains fictional demo data only.

Official guide: https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository

## Practice before adding to your résumé
This is an AI-assisted starter project; review and run it yourself. Change the rate, log a reading, update the same date, verify the calculations by hand, export CSV and explain the code's file structure. Make and commit at least one genuine improvement. Describe your actual contribution honestly (e.g. "Tested and customized an AI-assisted household energy dashboard") once you have done that. Do not claim a machine-learning model or independent authorship.
