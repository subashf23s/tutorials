# try:
#     x = int(input("What's x ? :"))
#     print(f"x is {x}")
# except ValueError:
#     print("x is not an integer")

# try:
#     x = int(input("What's x ? :"))
# except ValueError:
#     print("x is not an integer")

# print(f"x is {x}")


# try:
#     x = int(input("What's x ? :"))
# except ValueError:
#     print("x is not an integer")
# else:
#     print(f"x is {x}")

# while True:
#     try:
#         x = int(input("What's x ? :"))
#     except ValueError:
#         print("x is not an integer")
#     else:
#         break

# print(f"x is {x}")

# while True:
#     try:
#         x = int(input("What's x ? :"))
#         break
#     except ValueError:
#         print("x is not an integer")

# print(f"x is {x}")


def main():
    # x = get_int()
    x = get_int("Enter a number ? : ")
    print(f"number is {x}")


# def get_int():
#     while True:
#         try:
#             # x = int(input("What's x ? :"))
#             # return x
#             return int(input("What's x ? :"))
#         except ValueError:
#             print("x is not an integer")


def get_int():
    while True:
        try:
            # x = int(input("What's x ? :"))
            # return x
            return int(input("What's x ? :"))
        except ValueError:
            pass


def get_int(prompt):
    while True:
        try:
            # x = int(input("What's x ? :"))
            # return x
            return int(input(prompt))
        except ValueError:
            pass


main()
