# names = []
# for _ in range(3):
#     names.append(input("What's your name ? : "))

# for name in sorted(names):
#     print(f"Hello, {name}")

# name = input("What is your name ? :")

# file = open("names.txt", "a")
# file.write(f"{name}\n")
# file.close()

# with open("names.txt", "a") as file:
#     file.write(f"{name}\n")

# with open("names.txt", "r") as file:
#     lines = file.readlines()

# for line in lines:
#     # print(f"Hello, {line}", end="")
#     print(f"Hello, {line.rstrip()}")

# with open("names.txt", "r") as file:
#     for line in file:
#         print(f"Hello, {line.rstrip()}")

# names = []
# with open("names.txt", "r") as file:
#     for line in file:
#         names.append(line.rstrip())
# for name in sorted(names):
#     print(f"Hello, {name}")

with open("names.txt", "r") as file:
    # for line in sorted(file):
    for line in sorted(file, reverse=True):
        print(f"Hello, {line.rstrip()}")
