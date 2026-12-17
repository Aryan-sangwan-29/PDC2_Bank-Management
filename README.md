# Bank Management System

A modular Bank Management System built with Python and Flask, featuring a responsive multi-page web dashboard alongside a terminal-based interface.

**Deployment:** Hosted on Vercel

## Features

- **Account Management:** Create accounts with unique 6-digit account numbers and look up holder details and balances.
- **Transactions:** Deposit money, withdraw money, and transfer funds between accounts with balance validation.
- **Passbook History:** View account-wise transaction statements with timestamps, transaction types, amounts, running balance, and total inflow/outflow summaries.
- **Multi-Page Web UI:** Responsive Flask dashboard with dedicated views for Dashboard, Accounts, Transactions, and History.
- **Modular Architecture:** Clean separation between storage, account logic, transaction handling, web routes, and terminal UI.

## Pages Overview

| Route | Page | Purpose |
| :--- | :--- | :--- |
| `/` | Dashboard | Combined balance, KPIs, recent transactions, and quick account access |
| `/accounts` | Accounts | Create new accounts, check balances, and browse all holders |
| `/transactions` | Transactions | Deposit, withdraw, and internal transfer forms |
| `/history` | History | Account-wise passbook statements with inflow and outflow totals |

## Tech Stack

- **Backend:** Python 3.14.2, Flask
- **Frontend:** HTML5, CSS3, Jinja2
- **Terminal UI:** Colorama, Tabulate
- **Storage:** JSON (`accounts.json`, `transactions.json`)
- **Hosting:** Vercel

## Project Structure

```text
PDC2_Bank-Management/
├── app.py
├── main.py
├── account.py
├── transactions.py
├── storage.py
├── requirements.txt
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── accounts.html
│   ├── transactions.html
│   └── history.html
└── static/
    └── style.css
```

## Key Dependencies

- `Flask` — Web framework handling routes, forms, and responses
- `Jinja2` — HTML template rendering engine
- `Werkzeug` — WSGI toolkit powering Flask routing and HTTP handling
- `colorama` — Colored terminal output for the CLI interface
- `tabulate` — Formatted grid tables for the CLI interface

## Note on Storage

This project uses JSON files for lightweight data storage. On serverless platforms like Vercel, local file storage is typically temporary and resets when the server instance restarts.

## Repository

[Aryan-sangwan-29/PDC2_Bank-Management](https://github.com/Aryan-sangwan-29/PDC2_Bank-Management)
