# with open("students.csv", "r") as file:
#     for line in file:
#         # row = line.rstrip().split(",")
#         # print(f"{row[0]} belongs to {row[1]} house")
#         name, house = line.rstrip().split(",")
#         print(f"{name} belongs to {house} house")

# with open("students.csv", "r") as file:
#     for line in sorted(file):
#         name, house = line.rstrip().split(",")
#         print(f"{name} belongs to {house} house")

# students = []
# with open("students.csv", "r") as file:
#     for line in file:
#         name, house = line.rstrip().split(",")
#         # student = {}
#         # student["name"] = name
#         # student["house"] = house
#         student = {"name": name, "house": house}
#         students.append(student)


# for student in students:
#     print(f"{student['name']} is in {student['house']}")
# def get_name(student):
#     return student["name"]


# def get_house(student):
#     return student["house"]


# for student in sorted(students, key=get_name):
# for student in sorted(students, key=get_house, reverse=True):
#     print(f"{student['name']} is in {student['house']}")

# for student in sorted(students, key=lambda student: student["name"]):
#     print(f"{student['name']} is in {student['house']}")

import csv

students = []
# with open("students.csv", "r") as file:
#     reader = csv.reader(file)
#     # for row in reader:
#     for name, house in reader:
#         # student = {"name": row[0], "house": row[1]}
#         # students.append(student)
#         students.append({"name": name, "house": house})


# updated students.csv with title name,house
with open("students.csv", "r") as file:
    reader = csv.DictReader(file)
    for row in reader:
        # students.append({"name": row["name"], "house": row["house"]})
        students.append(row)

for student in sorted(students, key=lambda student: student["name"]):
    print(f"{student['name']} is in {student['house']}")
