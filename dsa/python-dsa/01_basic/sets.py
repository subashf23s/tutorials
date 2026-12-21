a = {1, 2, 3}
b = {3, 4}
print(a | b)  # union: {1, 2, 3, 4}
print(a & b)  # intersection: {3}
print(2 in a)  # True, very fast

unique = set([1, 1, 2, 2])  # removes duplicates -> {1, 2}

print(unique)
