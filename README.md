# CM You Games Selection Website (React + Node)

## Run
    npm install
    cp .env.example .env      # then edit PASSCODE
    npm run build
    PASSCODE=YourSecret npm start      # open http://localhost:3000

## Student data
Put your real list in `data/student.json` (use convert_excel_to_json.py).
That file lives on the SERVER only. It is never sent to the browser.
Details are returned only after the correct passcode is entered at the lock.

## GitHub Pages
The GitHub Actions workflow builds and publishes the frontend to:
https://saadi773.github.io/cm-games-verification/

In the repository settings, set **Pages → Build and deployment → Source** to
**GitHub Actions**. The first deployment runs after pushing a change to `main`.

GitHub Pages only hosts static files. CNIC checks and passcode unlock require
the Express server, so those API features need a Node host (for example Render,
Railway, or a VPS). Do not put private student data or secrets in the Pages
build or repository.
