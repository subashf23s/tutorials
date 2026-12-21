def greet(name, greeting="Hello"):
    return f"{greeting}, {name} "


def main():
    print(greet("Subash"))
    print(greet("Subash", "Vanakkam"))


if __name__ == "__main__":
    main()
