arr = [10, 20, 30, 40]

arr[0]  # 10        O(1) access by index
arr[-1]  # 40        negative index counts from the end
arr[1:3]  # [20, 30]  slicing, O(k) for k items
len(arr)  # 4         O(1)

arr.append(50)  # O(1) amortized, add at end
arr.insert(0, 5)  # O(n), shifts everything right
arr.pop()  # O(1), remove from end
arr.pop(0)  # O(n), shifts everything left
# x in arr          # O(n), linear search
