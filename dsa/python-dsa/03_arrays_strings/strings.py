s = "hello world"

s[0]  # 'h'
s[-1]  # 'd'
s[0:5]  # 'hello'
s[::-1]  # 'dlrow olleh'  (reverse)
len(s)  # 11

s = "hello"
# s[0] = "J"      # TypeError
s = "J" + s[1:]  # creates a NEW string: "Jello"


# Slow: O(n²) overall, copies the whole string each time
result = ""
for ch in chars:
    result += ch

# Fast: O(n)
result = "".join(chars)

# Useful methods
"  hi  ".strip()  # 'hi'
"a,b,c".split(",")  # ['a', 'b', 'c']
"-".join(["a", "b", "c"])  # 'a-b-c'
"Hello".lower()  # 'hello'
"hello".replace("l", "L")  # 'heLLo'
"hello".find("l")  # 2   (-1 if not found)
"hello".startswith("he")  # True
"abc123".isalnum()  # True
