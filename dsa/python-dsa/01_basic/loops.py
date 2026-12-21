def forloop(n):
    for i in range(n):
        print(i)


def whileloop(n):
    num = n
    while num > 0:
        print(num)
        num -= 1


def forcontinuebreak(n):
    for i in range(n):
        if i == 2:
            continue
        if i == 5:
            break
        print(i)


def main():
    # forloop(5)
    # whileloop(4)
    forcontinuebreak(10)


if __name__ == "__main__":
    main()
