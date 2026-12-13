import sys

# try:
#     print("Hello, my name is ", sys.argv[1])
# except IndexError:
#     print("Too few arguments")

# if len(sys.argv) < 2:
#     print("Too few arguments")
# elif len(sys.argv) > 2:
#     print("Too many argument")
# else:
#     print("hello, my name is ", sys.argv[1])


# if len(sys.argv) < 2:
#     sys.exit("Too few arguments")
# elif len(sys.argv) > 2:
#     sys.exit("Too many argument")

# print("hello, my name is ", sys.argv[1])


if len(sys.argv) < 2:
    sys.exit("Too few arguments")

# for arg in sys.argv:
#     print("hello, my name is ", arg)
for arg in sys.argv[1:]:
    print("hello, my name is ", arg)
