prices = (29.95, 9.98, 4.95, 79.98, 2.95)
print(len(prices))
print(prices.count(4.95))
print(4.95 in prices)

for price in prices:
    print(f"${price:.2f}")
