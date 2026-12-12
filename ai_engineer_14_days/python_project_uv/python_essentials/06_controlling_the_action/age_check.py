age = 31
if age < 21:
    beverage = "milk"
elif age >= 21 and age < 80:
    beverage = "beer"
else:
    beverage = "prune juice"
print("Have a " + beverage)

taxable = False
sales_tax_rate = 0.065 if taxable else 0
print(f"Sales tax rate : {sales_tax_rate}")
