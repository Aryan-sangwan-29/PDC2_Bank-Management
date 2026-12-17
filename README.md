# Bank Management System

A modular Bank Management System built with Python and Flask, featuring a fast single-shell web dashboard with instant page switching alongside a terminal-based CLI interface.

**Live Demo:** [View on Vercel](https://YOUR-VERCEL-LINK.vercel.app)  
**Repository:** [Aryan-sangwan-29/PDC2_Bank-Management](https://github.com/Aryan-sangwan-29/PDC2_Bank-Management)

## Features

- **Account Management:** Create accounts with unique 6-digit account numbers, look up holder details and balances, and delete accounts with confirmation (available in both Web UI and CLI).
- **Transactions:** Deposit money, withdraw money, and transfer funds between accounts with balance validation.
- **Passbook History:** View account-wise single-line transaction statements with timestamps, transaction types, amounts, running balance, and total inflow/outflow summaries.
- **Fast Single-Shell Web UI:** Responsive dashboard using `history.pushState` and single-call JSON API endpoints (`fetch`) for instant page switching and updates without full-page reloads.
- **Optimized Storage & Hosting:** In-memory `mtime`-based caching in `storage.py` and Vercel `bom1` (Mumbai) region configuration for faster responses.
- **Modular Architecture:** Clean separation between storage, account logic, transaction handling, Flask API routes, frontend assets, and the terminal interface.

## Tech Stack

- **Backend:** Python 3.14.2, Flask
- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Jinja2
- **Terminal UI:** Colorama, Tabulate
- **Storage:** JSON (`accounts.json`, `transactions.json`)
- **Hosting:** Vercel (`bom1` region)

## Project Structure

```text
PDC2_Bank-Management/
├── app.py
├── main.py
├── account.py
├── transactions.py
├── storage.py
├── requirements.txt
├── vercel.json
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── app.js
```

## Key Dependencies

- `Flask` — Web framework handling routes, forms, JSON APIs, and responses
- `Jinja2` — HTML template rendering engine
- `Werkzeug` — WSGI toolkit powering Flask routing and HTTP handling
- `colorama` — Colored terminal output for the CLI interface
- `tabulate` — Formatted grid tables for the CLI interface

## Note on Storage

This project uses JSON files for lightweight data storage. On serverless platforms like Vercel, `/tmp` file storage is typically temporary and resets when the server instance restarts or cold-starts.
