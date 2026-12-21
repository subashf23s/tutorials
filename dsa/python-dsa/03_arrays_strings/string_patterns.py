# Counting characters

from collections import Counter


def is_anagram(a, b):
    return Counter(a) == Counter(b)  # O(n)


print(is_anagram("listen", "silent"))  # True


# Palindrome check:
def is_palindrome(s):
    cleaned = [c.lower() for c in s if c.isalnum()]
    return cleaned == cleaned[::-1]


# Longest substring without repeating characters (sliding window plus set):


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


print(longest_unique("abcabcbb"))  # 3


# First non-repeating character:


def first_unique(s):
    counts = Counter(s)
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1
