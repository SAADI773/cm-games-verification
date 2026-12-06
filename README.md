<<<<<<< HEAD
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
Deploy on any Node host (Render, Railway, a VPS). Static-only hosts
(GitHub Pages, plain Netlify) cannot keep the data hidden.
=======
# cm-games-verification
This is the Website for CM Games CNIC Verification 
>>>>>>> 25930860aa60e2a626802aefe98b975ae9904094
