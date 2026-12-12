scores = [88, 92, 78, 90, 98, 84]
students = ["Mark", "Amber", "Todd", "Anita", "Sandy"]

print(students[0])
print(scores[4])

for score in scores:
    print(score)

has_anita = "Anita" in students
print(has_anita)
has_bob = "Bob" in students
print(has_bob)

print(len(students))

scores.extend(students)
print(scores)

# insert,remove,pop,count,index,sort,reverse,copy,
