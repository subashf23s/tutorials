Here's a compact tour of each piece, ending with how classes let you build the structures Python doesn't include.

## 1. Loops

```python
for i in range(3):          # 0, 1, 2
    print(i)

n = 3
while n > 0:
    print(n)
    n -= 1

for i in range(10):
    if i == 2: continue     # skip this round
    if i == 5: break        # stop the loop
```

## 2. Functions

```python
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Asha"))            # Hello, Asha!
print(greet("Asha", "Vanakkam"))
```

## 3. Lists (ordered, changeable)

```python
nums = [3, 1, 4]
nums.append(1)          # [3, 1, 4, 1]
nums[0] = 10            # change by index
nums.sort()             # [1, 1, 4, 10]
squares = [x * x for x in nums]   # list comprehension
```

## 4. Dictionaries (key → value)

```python
ages = {"Asha": 21, "Ravi": 25}
ages["Meena"] = 30                  # add
print(ages.get("Zoya", "unknown"))  # safe lookup

for name, age in ages.items():
    print(name, age)
```

## 5. Sets (unique items, fast membership checks)

```python
a = {1, 2, 3}
b = {3, 4}
print(a | b)    # union: {1, 2, 3, 4}
print(a & b)    # intersection: {3}
print(2 in a)   # True, very fast

unique = set([1, 1, 2, 2])  # removes duplicates -> {1, 2}
```

## 6. Classes and objects

A class bundles data and the functions that work on it.

```python
class Dog:
    def __init__(self, name):
        self.name = name        # data stored on the object

    def bark(self):
        return f"{self.name} says woof"

d = Dog("Tommy")
print(d.bark())
```

## Building your own structures with classes

Lists, dicts and sets are built in. Others, like stacks, queues and linked lists, you create yourself.

**Stack** (last in, first out):

```python
class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        return self.items.pop()

    def is_empty(self):
        return not self.items

s = Stack()
s.push(1); s.push(2)
print(s.pop())   # 2
```

**Linked list** (nodes pointing to the next node):

```python
class Node:
    def __init__(self, value):
        self.value = value
        self.next = None

class LinkedList:
    def __init__(self):
        self.head = None

    def add(self, value):
        node = Node(value)
        if not self.head:
            self.head = node
            return
        cur = self.head
        while cur.next:
            cur = cur.next
        cur.next = node

    def show(self):
        cur = self.head
        while cur:
            print(cur.value)
            cur = cur.next
```

## Practice order

1. Write a loop that prints a multiplication table.
2. Write a function that counts word frequencies using a dictionary.
3. Use a set to find the common items between two lists.
4. Build a `Queue` class (first in, first out) with `enqueue` and `dequeue`.
5. Finish the `LinkedList` with a `remove(value)` method.

I can give you solutions to check against, or move on to trees and graphs next.