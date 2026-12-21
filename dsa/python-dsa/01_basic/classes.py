class Dog:
    def __init__(self, name):
        self.name = name  # data stored on the object

    def bark(self):
        return f"{self.name} says woof"


d = Dog("Tommy")
print(d.bark())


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
s.push(1)
s.push(2)
print(s.pop())  # 2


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
