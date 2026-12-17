import random
import storage


def create_account(name, balance):
    accounts = storage.load_accounts()
    balance = round(balance, 2)

    acc_no = str(random.randint(100000, 999999))
    while acc_no in accounts:
        acc_no = str(random.randint(100000, 999999))

    accounts[acc_no] = {
        "name": name,
        "balance": balance
    }
    storage.save_accounts(accounts)

    if balance > 0:
        storage.add_transaction(acc_no, "Opening Deposit", balance, balance)

    return acc_no


def get_account(acc_no):
    accounts = storage.load_accounts()
    if acc_no in accounts:
        return accounts[acc_no]
    return None


def get_all_accounts():
    return storage.load_accounts()