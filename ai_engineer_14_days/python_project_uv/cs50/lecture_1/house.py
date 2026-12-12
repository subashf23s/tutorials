name = input("What's your name? ").lower()

match name:
    case "harry" | "hermoine" | "ron":
        print("Gryffindor")
    case "draco":
        print("Slytherin")
    case _:
        print("Who?")
