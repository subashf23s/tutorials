# Time and space complexity (Big O)
# Big O describes how an algorithm's running time (time complexity) or memory use (space complexity) grows as the input size n grows. It ignores constants and small terms, so 3n + 10 is just O(n).


# O(1): the work doesn't depend on n
def first(lst):
    return lst[0]


# O(n): one pass
def total(lst):
    s = 0
    for x in lst:  # runs n times
        s += x
    return s


# O(n²): a loop inside a loop
def has_duplicate(lst):
    for i in range(len(lst)):
        for j in range(i + 1, len(lst)):
            if lst[i] == lst[j]:
                return True
    return False


# O(log n): the problem halves each step
def binary_search(lst, target):  # lst must be sorted
    lo, hi = 0, len(lst) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if lst[mid] == target:
            return mid
        elif lst[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1


# O(n) with a set: the same duplicate check, faster
def has_duplicate_fast(lst):
    seen = set()
    for x in lst:
        if x in seen:  # O(1) lookup
            return True
        seen.add(x)
    return False


# Space complexity

# This is the extra memory you use, not counting the input.


def sum_list(lst):  # O(1) space: one variable
    s = 0
    for x in lst:
        s += x
    return s


def doubled(lst):  # O(n) space: builds a new list
    return [x * 2 for x in lst]
