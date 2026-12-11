def calculate_total(price_cents, seats):
    return price_cents * seats


sales = 1000
paid = calculate_total(1250, 2)
refund = calculate_total(1250, 2)
sales += calculate_total(1250, 2)

print(f"PAID = {paid}, REFUND = {refund}, SALES = {sales}")
