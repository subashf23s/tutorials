import datetime as dt

now = dt.datetime.now()

if now.hour < 12:
    print("Good Morning")
else:
    print("Good Afternoon")
print("I hope you are doing well!")
