# Arrays and strings in Python

Python doesn't have a built-in "array" in the C sense. Its **list** plays that role: an ordered, indexable, resizable sequence. Strings are similar to lists of characters, with one big difference: they're **immutable** (you can't change them in place).

## Arrays (lists)

### Basics and complexity

```python
arr = [10, 20, 30, 40]

arr[0]            # 10        O(1) access by index
arr[-1]           # 40        negative index counts from the end
arr[1:3]          # [20, 30]  slicing, O(k) for k items
len(arr)          # 4         O(1)

arr.append(50)    # O(1) amortized, add at end
arr.insert(0, 5)  # O(n), shifts everything right
arr.pop()         # O(1), remove from end
arr.pop(0)        # O(n), shifts everything left
x in arr          # O(n), linear search
```

Python lists are dynamic arrays: when full, they allocate a bigger block and copy, which is why `append` is O(1) *amortized*.

### Core patterns

**Two pointers:** one pointer at each end, moving inward.
```python
def is_palindrome_list(a):
    l, r = 0, len(a) - 1
    while l < r:
        if a[l] != a[r]:
            return False
        l += 1
        r -= 1
    return True
```

**Prefix sums:** precompute so any range sum is O(1).
```python
nums = [2, 4, 1, 3]
prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)
# sum of nums[i:j] = prefix[j] - prefix[i]
print(prefix[3] - prefix[1])   # 4 + 1 = 5
```

**Sliding window:** a fixed-size window moves across the array.
```python
def max_window_sum(a, k):
    window = sum(a[:k])
    best = window
    for i in range(k, len(a)):
        window += a[i] - a[i - k]    # add new, drop old
        best = max(best, window)
    return best
```
This is O(n), versus O(n·k) if you re-sum every window.

**Hash map lookup:** the classic "two sum".
```python
def two_sum(nums, target):
    seen = {}                       # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
```
O(n) time and O(n) space, versus O(n²) with nested loops.

### 2D arrays

```python
grid = [[0] * 3 for _ in range(2)]   # correct: 2 rows, 3 columns
grid[0][1] = 5
```

Common bug: `[[0] * 3] * 2` makes both rows the **same list**, so changing one changes both.

### In-place tricks

```python
a = [1, 2, 3, 4, 5]
a.reverse()               # in place, O(n)
a[:] = a[2:] + a[:2]      # rotate left by 2
a[0], a[-1] = a[-1], a[0] # swap
```

## Strings

### Basics

```python
s = "hello world"

s[0]             # 'h'
s[-1]            # 'd'
s[0:5]           # 'hello'
s[::-1]          # 'dlrow olleh'  (reverse)
len(s)           # 11
```

### Immutability

```python
s = "hello"
# s[0] = "J"      # TypeError
s = "J" + s[1:]   # creates a NEW string: "Jello"
```

Every "change" builds a new string. That has a performance consequence:

```python
# Slow: O(n²) overall, copies the whole string each time
result = ""
for ch in chars:
    result += ch

# Fast: O(n)
result = "".join(chars)
```

### Useful methods

```python
"  hi  ".strip()              # 'hi'
"a,b,c".split(",")            # ['a', 'b', 'c']
"-".join(["a", "b", "c"])     # 'a-b-c'
"Hello".lower()               # 'hello'
"hello".replace("l", "L")     # 'heLLo'
"hello".find("l")             # 2   (-1 if not found)
"hello".startswith("he")      # True
"abc123".isalnum()            # True
```

Most of these are O(n), since they scan or copy the string.

### Core patterns

**Counting characters:**
```python
from collections import Counter

def is_anagram(a, b):
    return Counter(a) == Counter(b)    # O(n)

print(is_anagram("listen", "silent"))  # True
```

**Palindrome check:**
```python
def is_palindrome(s):
    cleaned = [c.lower() for c in s if c.isalnum()]
    return cleaned == cleaned[::-1]
```

**Longest substring without repeating characters** (sliding window plus set):
```python
def longest_unique(s):
    seen = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        best = max(best, right - left + 1)
    return best

print(longest_unique("abcabcbb"))   # 3
```

**First non-repeating character:**
```python
def first_unique(s):
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1
```

## Lists vs strings at a glance

| | List | String |
|---|---|---|
| Mutable | Yes | **No** |
| Index / slice | O(1) / O(k) | O(1) / O(k) |
| Build by repeated add | `append`, O(1) each | `+=` is O(n) each, so use `join` |
| Search | `x in lst` O(n) | `sub in s` O(n·m) worst case |
| Convert | `list(s)` | `"".join(lst)` |

A handy workflow when you need to modify a string: convert it to a list, change it, then join it back.

```python
chars = list("hello")
chars[0] = "J"
print("".join(chars))   # Jello
```

## Common mistakes

1. Forgetting that slicing **copies**: `a[:]` is O(n), and doing it in a loop can silently make code O(n²).
2. Using `list.pop(0)` or `insert(0, x)` in a loop (O(n) each).
3. Building strings with `+=` in a loop.
4. Off-by-one errors: `range(n)` goes 0 to n-1, and slices exclude the end index.
5. Modifying a list while looping over it.

## Practice

1. Reverse a list in place using two pointers (no `reverse()` or slicing).
2. Find the maximum sum of any 3 consecutive elements.
3. Check whether two strings are anagrams *without* `Counter` (hint: use a dictionary).
4. Compress a string: `"aaabbc"` → `"a3b2c1"`.
5. Given a sorted list, remove duplicates in place and return the new length.
6. Find the longest common prefix of a list of strings.

Try them first, and I can check your solutions or go through any of them. After this, the natural next topics are **sorting and binary search**, or **linked lists, stacks and queues** in more depth.