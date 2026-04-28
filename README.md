# Form Submission Board

A mini HTML, CSS, and JavaScript project with a tiny Node.js backend.

Users can fill out a form, submit it, and see the submitted data on the page. The backend also saves every submission into a separate text file called `submissions.txt`.

## Features

- Clean responsive front-end form
- Basic JavaScript form handling
- Tiny Node.js backend without Express
- Saves submitted form data into `submissions.txt`
- Shows submitted entries on the page
- Clear button removes saved submissions
- No database required

## Project Files

```text
index.html        Front-end page with HTML, CSS, and JavaScript
server.js         Node.js backend server
package.json      Project start script
submissions.txt   Text file where form submissions are saved
```

## How To Run

Open the project folder in VS Code, then open a terminal and run:

```powershell
npm start
```

Or run the server directly:

```powershell
node server.js
```

Then open this URL in your browser:

```text
http://localhost:3000
```

## How It Works

1. The user fills out the form on `index.html`.
2. JavaScript sends the form data to the backend using `fetch()`.
3. `server.js` receives the form data.
4. The backend saves the data into `submissions.txt`.
5. The saved submission is shown on the page.

## API Routes

```text
GET    /api/submissions     Get all saved submissions
POST   /api/submissions     Save a new submission
DELETE /api/submissions     Clear all submissions
```

## Note

This project mimics a backend using a text file instead of a database. It is good for learning basic front-end and backend communication.
