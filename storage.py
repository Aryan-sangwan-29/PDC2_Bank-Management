import copy
import json
import os
from datetime import datetime

DATA_DIR = "/tmp" if os.environ.get("VERCEL") else "."
ACCOUNTS_FILE = os.path.join(DATA_DIR, "accounts.json")
TRANSACTIONS_FILE = os.path.join(DATA_DIR, "transactions.json")

_accounts_cache = None
_accounts_mtime = None
_transactions_cache = None
_transactions_mtime = None


def load_accounts():
    global _accounts_cache, _accounts_mtime
    if not os.path.exists(ACCOUNTS_FILE):
        _accounts_cache = {}
        _accounts_mtime = None
        return {}
    mtime = os.stat(ACCOUNTS_FILE).st_mtime_ns
    if _accounts_cache is not None and _accounts_mtime == mtime:
        return copy.deepcopy(_accounts_cache)
    with open(ACCOUNTS_FILE, "r") as f:
        data = json.load(f)
    _accounts_cache = data
    _accounts_mtime = mtime
    return copy.deepcopy(data)


def save_accounts(accounts):
    global _accounts_cache, _accounts_mtime
    with open(ACCOUNTS_FILE, "w") as f:
        json.dump(accounts, f)
    _accounts_cache = copy.deepcopy(accounts)
    _accounts_mtime = os.stat(ACCOUNTS_FILE).st_mtime_ns


def load_transactions():
    global _transactions_cache, _transactions_mtime
    if not os.path.exists(TRANSACTIONS_FILE):
        _transactions_cache = []
        _transactions_mtime = None
        return []
    mtime = os.stat(TRANSACTIONS_FILE).st_mtime_ns
    if _transactions_cache is not None and _transactions_mtime == mtime:
        return copy.deepcopy(_transactions_cache)
    with open(TRANSACTIONS_FILE, "r") as f:
        data = json.load(f)
    _transactions_cache = data
    _transactions_mtime = mtime
    return copy.deepcopy(data)


def save_transactions(transactions):
    global _transactions_cache, _transactions_mtime
    with open(TRANSACTIONS_FILE, "w") as f:
        json.dump(transactions, f)
    _transactions_cache = copy.deepcopy(transactions)
    _transactions_mtime = os.stat(TRANSACTIONS_FILE).st_mtime_ns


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