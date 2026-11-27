# Job Application Landing Page

A clean, modern, responsive job application landing page built with **HTML5**, **CSS3**, and **Vanilla JavaScript**, prepared for future integration with an **n8n Webhook Trigger**.

## Project Files

- `index.html` — Semantic HTML5 structure for the job application form.
- `style.css` — Minimal corporate styling (white background, navy blue accents), responsive grid layout, and subtle animations.
- `script.js` — Client-side validation, single-PDF upload handling, `FormData` submission logic, and loading/duplicate-submission protection.
- `README.md` — Setup instructions and n8n configuration guide.

## Features

- **Form Fields:**
  - Full Name (`fullName`, required)
  - Email Address (`email`, required)
  - Phone Number (`phone`, required, preserved as a string)
  - Position (`position`, required dropdown: RPA Developer, Automation Engineer, Software Engineer, Data Analyst, AI Engineer)
  - Years of Experience (`experience`, required, `>= 0`, allows `0`)
  - LinkedIn URL (`linkedin`, optional)
  - CV Upload (`cv`, required, single PDF file only with name and size preview)
- **Validation:** Inline error messages for required fields, email format, phone number, non-negative experience, optional URL format, and PDF-only single file upload.
- **n8n-Ready Submission:** Sends `multipart/form-data` via `HTTP POST` using JavaScript `FormData`, handles loading states, prevents duplicate submissions, and displays a development notice until the webhook URL is configured.

## Running Locally

You can open `index.html` directly in your browser, or serve it with a lightweight local web server (recommended):

### Option 1: VS Code Live Server
1. Open this folder in Visual Studio Code.
2. Right-click `index.html` and select **Open with Live Server**.

### Option 2: Python HTTP Server
Run the following command in this directory:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

### Option 3: Node.js (`serve`)
```bash
npx serve .
```

## Configuring the n8n Webhook URL

When your n8n workflow is ready:

1. Open `script.js`.
2. Locate the `N8N_WEBHOOK_URL` constant at the top of the file:
   ```javascript
   const N8N_WEBHOOK_URL = "YOUR_N8N_WEBHOOK_URL_HERE";
   ```
3. Replace `"YOUR_N8N_WEBHOOK_URL_HERE"` with your n8n Webhook Trigger URL (using `POST`).
4. Ensure your n8n Webhook node is configured to accept `multipart/form-data` (n8n handles this automatically for `POST` requests with binary data).

> **Note:** Until `N8N_WEBHOOK_URL` is replaced with a valid `http://` or `https://` URL, submitting a valid form displays a development mode message instead of simulating a successful submission.

