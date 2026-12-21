# Two pointers: one pointer at each end, moving inward.


def is_palindrome_list(a):
    l, r = 0, len(a) - 1
    while l < r:
        if a[l] != a[r]:
            return False
        l += 1
        r -= 1
    return True


# Prefix sums: precompute so any range sum is O(1).

nums = [2, 4, 1, 3]
prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)
# sum of nums[i:j] = prefix[j] - prefix[i]
print(prefix[3] - prefix[1])  # 4 + 1 = 5


# Sliding window: a fixed-size window moves across the array.
def max_window_sum(a, k):
    window = sum(a[:k])
    best = window
    for i in range(k, len(a)):
        window += a[i] - a[i - k]  # add new, drop old
        best = max(best, window)
    return best


# Hash map lookup: the classic "two sum".


def two_sum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i


# 2D arrays

grid = [[0] * 3 for _ in range(2)]  # correct: 2 rows, 3 columns
grid[0][1] = 5

# In-place tricks
a = [1, 2, 3, 4, 5]
a.reverse()  # in place, O(n)
a[:] = a[2:] + a[:2]  # rotate left by 2
a[0], a[-1] = a[-1], a[0]  # swap
