def main():
    nums = [3, 1, 4]
    nums.append(2)
    nums[0] = 10
    nums.sort()
    squares = [x * x for x in nums]
    print(squares)


if __name__ == "__main__":
    main()
