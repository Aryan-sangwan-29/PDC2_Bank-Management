import json
import os
from datetime import datetime

DATA_DIR = "/tmp" if os.environ.get("VERCEL") else "."
ACCOUNTS_FILE = os.path.join(DATA_DIR, "accounts.json")
TRANSACTIONS_FILE = os.path.join(DATA_DIR, "transactions.json")


def load_accounts():
    if not os.path.exists(ACCOUNTS_FILE):
        return {}
    with open(ACCOUNTS_FILE, "r") as f:
        return json.load(f)


def save_accounts(accounts):
    with open(ACCOUNTS_FILE, "w") as f:
        json.dump(accounts, f, indent=4)


def load_transactions():
    if not os.path.exists(TRANSACTIONS_FILE):
        return []
    with open(TRANSACTIONS_FILE, "r") as f:
        return json.load(f)


def save_transactions(transactions):
    with open(TRANSACTIONS_FILE, "w") as f:
        json.dump(transactions, f, indent=4)


def add_transaction(acc_no, tx_type, amount, balance):
    transactions = load_transactions()
    new_tx = {
        "account_no": acc_no,
        "type": tx_type,
        "amount": amount,
        "balance": balance,
        "time": datetime.now().strftime("%d-%m-%Y %H:%M")
    }
    transactions.append(new_tx)
    save_transactions(transactions)