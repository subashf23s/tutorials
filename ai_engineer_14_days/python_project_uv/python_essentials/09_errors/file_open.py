try:
    the_file = open("people.csv")
    print(the_file.name)
    print(the_file.wookems)
except Exception:
    print('Sorry, I don"t see a file named people.csv here')
