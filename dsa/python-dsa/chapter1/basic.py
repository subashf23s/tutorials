def basic():
    a = [2, 4, 6]
    b = a
    a.append(8)
    print(b)


x = 10
y = 20


def basic1():
    global x
    x = 11
    y = 21


def main():
    # basic()
    basic1()
    print(x)
    print(y)


if __name__ == "__main__":
    main()
