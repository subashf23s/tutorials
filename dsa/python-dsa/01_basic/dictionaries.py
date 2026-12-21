ages = {"Asha": 21, "Ravi": 25}
ages["meena"] = 30
print(ages.get("Zoya", "unknown"))

for name, age in ages.items():
    print(name, age)
