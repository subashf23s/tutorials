# # side effect -> something that we wanted by the result of function
# # print("hello, world")
# # bug -> is a mistake in a program
# # pseudocode -> written human language to follow some steps to achieve the end result

# name = input("What is your name ? : ").strip().title()

# # first,last=name.split(" ")


# # Remove whitespace from string
# # strip(),uppercase(),title(),upper()
# # name = name.strip().title()
# print(f"Hello , {name}")


def main():
    hello()
    name = input("What's your name? : ")
    hello(name)


def hello(user_name="world"):
    print(f"Hello {user_name.strip().title()}")


main()
