"""
Seed Firestore 'tasks' collection with 120 Python tasks (20 per category).
Re-running clears previously seeded tasks first.

    python seed_tasks.py
"""
from dotenv import load_dotenv
load_dotenv("../.env")

from firebase_admin import firestore
from app.services.firebase_service import db


def t(title, category, difficulty, problem_statement, input_spec, expected_output, starter_code):
    return {
        "title": title,
        "category": category,
        "difficulty": difficulty,
        "problem_statement": problem_statement,
        "input_spec": input_spec,
        "expected_output": expected_output,
        "starter_code": starter_code,
    }


TASKS = [
    # ============================================================
    # DATA STRUCTURES — 20
    # ============================================================
    t("Sum a list of numbers", "Data Structures", "easy",
      "Given a list of integers, print the total sum of all elements.",
      "numbers = [4, 7, 2, 9, 3]", "25",
      "numbers = [4, 7, 2, 9, 3]\n# Print the sum of all numbers\n"),

    t("Find the largest number", "Data Structures", "easy",
      "Given a list of integers, print the largest one.",
      "values = [12, 7, 25, 3, 18]", "25",
      "values = [12, 7, 25, 3, 18]\n# Print the largest number in the list\n"),

    t("Count items in list", "Data Structures", "easy",
      "Print the number of elements in the given list.",
      "items = ['apple', 'banana', 'cherry', 'date']", "4",
      "items = ['apple', 'banana', 'cherry', 'date']\n# Print how many items are in the list\n"),

    t("Average of list", "Data Structures", "easy",
      "Print the average (mean) of the list as a float.",
      "scores = [80, 90, 70, 60]", "75.0",
      "scores = [80, 90, 70, 60]\n# Print the average of the scores\n"),

    t("Reverse a list", "Data Structures", "easy",
      "Print the list in reverse order.",
      "letters = ['a', 'b', 'c', 'd']", "['d', 'c', 'b', 'a']",
      "letters = ['a', 'b', 'c', 'd']\n# Print the list reversed\n"),

    t("Count word frequency", "Data Structures", "medium",
      "Given a sentence, print a dictionary mapping each unique word to how many times it appears.",
      "sentence = 'the cat sat on the mat'",
      "{'the': 2, 'cat': 1, 'sat': 1, 'on': 1, 'mat': 1}",
      "sentence = 'the cat sat on the mat'\n# Print a dict of word -> count\n"),

    t("Remove duplicates", "Data Structures", "medium",
      "Given a list, print a list of unique values preserving original order.",
      "nums = [1, 2, 2, 3, 4, 4, 5]", "[1, 2, 3, 4, 5]",
      "nums = [1, 2, 2, 3, 4, 4, 5]\n# Print the list with duplicates removed (order preserved)\n"),

    t("Merge two dictionaries", "Data Structures", "medium",
      "Combine two dictionaries into one and print the result. If a key exists in both, the second wins.",
      "a = {'x': 1, 'y': 2}; b = {'y': 5, 'z': 9}",
      "{'x': 1, 'y': 5, 'z': 9}",
      "a = {'x': 1, 'y': 2}\nb = {'y': 5, 'z': 9}\n# Print the merged dictionary\n"),

    t("Sort list ascending", "Data Structures", "easy",
      "Print the list sorted from smallest to largest.",
      "nums = [4, 1, 8, 3, 6]", "[1, 3, 4, 6, 8]",
      "nums = [4, 1, 8, 3, 6]\n# Print the sorted list\n"),

    t("List of squares", "Data Structures", "easy",
      "Given a list of integers, print a new list containing the square of each.",
      "nums = [1, 2, 3, 4]", "[1, 4, 9, 16]",
      "nums = [1, 2, 3, 4]\n# Print a list of each number squared\n"),

    t("Dictionary lookup", "Data Structures", "easy",
      "Given a dictionary of student grades, print the grade for 'Ada'.",
      "grades = {'Ada': 88, 'Bob': 72}", "88",
      "grades = {'Ada': 88, 'Bob': 72}\n# Print Ada's grade\n"),

    t("Sum of dictionary values", "Data Structures", "medium",
      "Given a dictionary of integer values, print the sum of all values.",
      "stock = {'apples': 5, 'bananas': 3, 'cherries': 7}", "15",
      "stock = {'apples': 5, 'bananas': 3, 'cherries': 7}\n# Print the total of all values\n"),

    t("Find minimum value", "Data Structures", "easy",
      "Print the smallest number in the list.",
      "data = [9, 3, 7, 1, 5]", "1",
      "data = [9, 3, 7, 1, 5]\n# Print the minimum value\n"),

    t("Filter even numbers", "Data Structures", "medium",
      "From the list, print a new list containing only the even numbers.",
      "nums = [1, 2, 3, 4, 5, 6]", "[2, 4, 6]",
      "nums = [1, 2, 3, 4, 5, 6]\n# Print only the even numbers\n"),

    t("Tuple unpacking", "Data Structures", "easy",
      "Unpack the tuple into variables a and b, then print their sum.",
      "pair = (10, 25)", "35",
      "pair = (10, 25)\n# Unpack and print a + b\n"),

    t("Count occurrences", "Data Structures", "medium",
      "Print how many times the value 3 appears in the list.",
      "nums = [3, 1, 3, 2, 3, 4]", "3",
      "nums = [3, 1, 3, 2, 3, 4]\n# Print the count of 3 in the list\n"),

    t("List concatenation", "Data Structures", "easy",
      "Combine list_a and list_b into one list and print it.",
      "list_a = [1, 2]; list_b = [3, 4]", "[1, 2, 3, 4]",
      "list_a = [1, 2]\nlist_b = [3, 4]\n# Print the two lists concatenated\n"),

    t("Convert list to set", "Data Structures", "easy",
      "Print the sorted set of unique values from the list.",
      "items = [1, 2, 2, 3, 3, 3]", "[1, 2, 3]",
      "items = [1, 2, 2, 3, 3, 3]\n# Print the sorted list of unique values\n"),

    t("Nested list flatten", "Data Structures", "hard",
      "Given a list of lists, print a single flat list of all elements.",
      "matrix = [[1, 2], [3, 4], [5, 6]]", "[1, 2, 3, 4, 5, 6]",
      "matrix = [[1, 2], [3, 4], [5, 6]]\n# Print one flat list of all numbers\n"),

    t("Dictionary keys list", "Data Structures", "easy",
      "Print a list of the keys in the dictionary (in insertion order).",
      "data = {'name': 'Ada', 'age': 21, 'city': 'Ife'}", "['name', 'age', 'city']",
      "data = {'name': 'Ada', 'age': 21, 'city': 'Ife'}\n# Print the keys as a list\n"),

    # ============================================================
    # FUNCTIONS — 20
    # ============================================================
    t("Greet a user", "Functions", "easy",
      "Define a function greet(name) that returns the string 'Hello, <name>!'. Print greet('Ada').",
      "greet('Ada')", "Hello, Ada!",
      "def greet(name):\n    # return the greeting\n    pass\n\nprint(greet('Ada'))\n"),

    t("Square a number", "Functions", "easy",
      "Define square(n) that returns n*n. Print square(7).",
      "square(7)", "49",
      "def square(n):\n    # return n squared\n    pass\n\nprint(square(7))\n"),

    t("Add two numbers", "Functions", "easy",
      "Define add(a, b) that returns a + b. Print add(15, 27).",
      "add(15, 27)", "42",
      "def add(a, b):\n    # return the sum\n    pass\n\nprint(add(15, 27))\n"),

    t("Maximum of three", "Functions", "easy",
      "Define max3(a, b, c) that returns the largest of three values. Print max3(8, 3, 12).",
      "max3(8, 3, 12)", "12",
      "def max3(a, b, c):\n    # return the largest value\n    pass\n\nprint(max3(8, 3, 12))\n"),

    t("Factorial with recursion", "Functions", "medium",
      "Write a recursive function factorial(n) and print factorial(5).",
      "factorial(5)", "120",
      "def factorial(n):\n    # base case + recursive case\n    pass\n\nprint(factorial(5))\n"),

    t("Fibonacci nth term", "Functions", "medium",
      "Define fib(n) that returns the nth Fibonacci number (0-indexed, fib(0)=0, fib(1)=1). Print fib(7).",
      "fib(7)", "13",
      "def fib(n):\n    # return the nth Fibonacci number\n    pass\n\nprint(fib(7))\n"),

    t("Check even", "Functions", "easy",
      "Define is_even(n) that returns True if n is even, False otherwise. Print is_even(10).",
      "is_even(10)", "True",
      "def is_even(n):\n    # return True/False\n    pass\n\nprint(is_even(10))\n"),

    t("Convert Celsius to Fahrenheit", "Functions", "easy",
      "Define c_to_f(c) returning c * 9/5 + 32. Print c_to_f(100).",
      "c_to_f(100)", "212.0",
      "def c_to_f(c):\n    # return the Fahrenheit value\n    pass\n\nprint(c_to_f(100))\n"),

    t("Sum function with default", "Functions", "medium",
      "Define total(values, start=0) that returns the sum of values plus start. Print total([1,2,3]).",
      "total([1,2,3])", "6",
      "def total(values, start=0):\n    # return sum of values + start\n    pass\n\nprint(total([1,2,3]))\n"),

    t("Recursive sum of list", "Functions", "hard",
      "Write a recursive function rec_sum(lst) returning the sum without using sum(). Print rec_sum([1,2,3,4,5]).",
      "rec_sum([1,2,3,4,5])", "15",
      "def rec_sum(lst):\n    # base case for empty list, recursive case otherwise\n    pass\n\nprint(rec_sum([1,2,3,4,5]))\n"),

    t("Function returning tuple", "Functions", "medium",
      "Define stats(nums) that returns (min, max) of the list. Print stats([4,9,1,6]).",
      "stats([4,9,1,6])", "(1, 9)",
      "def stats(nums):\n    # return a tuple of (min, max)\n    pass\n\nprint(stats([4,9,1,6]))\n"),

    t("Apply function to each", "Functions", "medium",
      "Define apply_double(lst) that returns a new list with each element doubled. Print apply_double([3, 5, 8]).",
      "apply_double([3, 5, 8])", "[6, 10, 16]",
      "def apply_double(lst):\n    # return a new list with each element multiplied by 2\n    pass\n\nprint(apply_double([3, 5, 8]))\n"),

    t("Recursive power", "Functions", "hard",
      "Define power(base, exp) recursively. Print power(2, 10).",
      "power(2, 10)", "1024",
      "def power(base, exp):\n    # base case exp == 0, recursive case otherwise\n    pass\n\nprint(power(2, 10))\n"),

    t("Function calling function", "Functions", "medium",
      "Define area(side) returning side*side, and define total_area(sides) summing area for each side in sides. Print total_area([3, 4, 5]).",
      "total_area([3, 4, 5])", "50",
      "def area(side):\n    pass\n\ndef total_area(sides):\n    pass\n\nprint(total_area([3, 4, 5]))\n"),

    t("Multiple return values", "Functions", "easy",
      "Define divmod_pair(a, b) returning (a // b, a % b). Print divmod_pair(17, 5).",
      "divmod_pair(17, 5)", "(3, 2)",
      "def divmod_pair(a, b):\n    # return integer quotient and remainder\n    pass\n\nprint(divmod_pair(17, 5))\n"),

    t("Function with *args", "Functions", "medium",
      "Define sum_all(*nums) that returns the sum of any number of integer args. Print sum_all(1, 2, 3, 4).",
      "sum_all(1, 2, 3, 4)", "10",
      "def sum_all(*nums):\n    # return sum of all positional args\n    pass\n\nprint(sum_all(1, 2, 3, 4))\n"),

    t("Boolean function", "Functions", "easy",
      "Define is_positive(n) returning True if n > 0 else False. Print is_positive(-3).",
      "is_positive(-3)", "False",
      "def is_positive(n):\n    pass\n\nprint(is_positive(-3))\n"),

    t("Function with conditional return", "Functions", "medium",
      "Define grade(score) returning 'A' for >=90, 'B' for >=75, 'C' for >=60, else 'F'. Print grade(82).",
      "grade(82)", "B",
      "def grade(score):\n    # return the letter grade\n    pass\n\nprint(grade(82))\n"),

    t("Recursive countdown", "Functions", "medium",
      "Define countdown(n) that prints n, n-1, ... down to 1 each on its own line, using recursion (no loops).",
      "countdown(3)", "3\n2\n1",
      "def countdown(n):\n    # base case and recursive call\n    pass\n\ncountdown(3)\n"),

    t("Higher-order function", "Functions", "hard",
      "Define apply_func(func, value) that returns func(value). Use it with a lambda to print the square of 6.",
      "apply_func(lambda x: x*x, 6)", "36",
      "def apply_func(func, value):\n    # return func called on value\n    pass\n\nprint(apply_func(lambda x: x*x, 6))\n"),

    # ============================================================
    # CONTROL FLOW — 20
    # ============================================================
    t("FizzBuzz 1 to 15", "Control Flow", "medium",
      "Print numbers 1 to 15. For multiples of 3 print 'Fizz', for multiples of 5 print 'Buzz', and for both print 'FizzBuzz'.",
      "range 1..15",
      "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
      "# Print 1..15 with FizzBuzz rules\n"),

    t("Sum of even numbers 1 to 10", "Control Flow", "easy",
      "Print the sum of even integers from 1 to 10 inclusive.",
      "1..10", "30",
      "# Print sum of even numbers from 1 to 10\n"),

    t("Multiplication table", "Control Flow", "easy",
      "Print the multiplication table of 5 from 1 to 5 in the form '5 x i = result'.",
      "5 x 1..5",
      "5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n5 x 4 = 20\n5 x 5 = 25",
      "# Print the 5x table from 1 to 5\n"),

    t("Count down from 5", "Control Flow", "easy",
      "Use a while loop to print 5, 4, 3, 2, 1 each on its own line.",
      "while loop, 5..1", "5\n4\n3\n2\n1",
      "# Use a while loop to count down from 5 to 1\n"),

    t("Sum until target", "Control Flow", "medium",
      "Add integers 1, 2, 3, ... until the running total exceeds 50. Print the final total.",
      "Loop until total > 50", "55",
      "# Add 1, 2, 3, ... until the total exceeds 50, then print the total\n"),

    t("Even or odd", "Control Flow", "easy",
      "Given a number n, print 'even' if it is even and 'odd' otherwise.",
      "n = 17", "odd",
      "n = 17\n# Print 'even' or 'odd'\n"),

    t("Largest of three", "Control Flow", "easy",
      "Given a, b, c, print the largest using if/elif/else.",
      "a = 7, b = 12, c = 5", "12",
      "a = 7\nb = 12\nc = 5\n# Print the largest of the three\n"),

    t("Print stars triangle", "Control Flow", "medium",
      "Print a right-angled triangle of stars of height 4 (1 star on row 1, 4 stars on row 4).",
      "height 4", "*\n**\n***\n****",
      "# Print a triangle of stars of height 4\n"),

    t("Skip multiples of 3", "Control Flow", "medium",
      "Print integers 1 through 10, but skip any multiple of 3. Use continue.",
      "1..10 skipping multiples of 3", "1\n2\n4\n5\n7\n8\n10",
      "# Print 1..10 but skip multiples of 3\n"),

    t("First multiple of 7", "Control Flow", "medium",
      "Starting from 100, print the first integer that is a multiple of 7. Use a loop and break.",
      "starting at 100", "105",
      "# Starting from 100, find and print the first multiple of 7\n"),

    t("Sum of digits", "Control Flow", "medium",
      "Given a positive integer, print the sum of its decimal digits.",
      "num = 1729", "19",
      "num = 1729\n# Print the sum of the digits\n"),

    t("Reverse digits", "Control Flow", "medium",
      "Print the integer that results from reversing the digits of num.",
      "num = 12345", "54321",
      "num = 12345\n# Print the digits reversed as an integer\n"),

    t("Count vowels with loop", "Control Flow", "medium",
      "Use a loop to count and print how many vowels (a, e, i, o, u, lowercase) are in text.",
      "text = 'formative feedback'", "7",
      "text = 'formative feedback'\n# Print the number of vowels using a loop\n"),

    t("Power of two check", "Control Flow", "medium",
      "Given n, print 'yes' if it is a power of 2 (1, 2, 4, 8, ...), else 'no'.",
      "n = 32", "yes",
      "n = 32\n# Print 'yes' or 'no' depending on whether n is a power of 2\n"),

    t("Grade by score", "Control Flow", "easy",
      "Given score, print the letter grade using if/elif/else: 'A' >=90, 'B' >=75, 'C' >=60, 'F' otherwise.",
      "score = 82", "B",
      "score = 82\n# Print the letter grade\n"),

    t("Multiples of 4 below 30", "Control Flow", "easy",
      "Print all positive multiples of 4 below 30, each on its own line.",
      "<30", "4\n8\n12\n16\n20\n24\n28",
      "# Print positive multiples of 4 below 30\n"),

    t("Nested loop product", "Control Flow", "hard",
      "Print every product i*j for i in 1..3 and j in 1..3, one per line, in the format 'i*j=p'.",
      "1..3 by 1..3",
      "1*1=1\n1*2=2\n1*3=3\n2*1=2\n2*2=4\n2*3=6\n3*1=3\n3*2=6\n3*3=9",
      "# Use nested loops to print i*j=result for i in 1..3 and j in 1..3\n"),

    t("Print squares 1..6", "Control Flow", "easy",
      "Print the squares of 1 through 6 each on its own line.",
      "1..6", "1\n4\n9\n16\n25\n36",
      "# Print the squares of 1..6\n"),

    t("Conditional sum", "Control Flow", "medium",
      "From the list, sum only the numbers greater than 10 and print the result.",
      "nums = [5, 12, 8, 20, 3, 15]", "47",
      "nums = [5, 12, 8, 20, 3, 15]\n# Print the sum of values greater than 10\n"),

    t("Number guessing logic", "Control Flow", "easy",
      "Given target and guess, print 'too low', 'too high', or 'correct'.",
      "target = 50, guess = 65", "too high",
      "target = 50\nguess = 65\n# Print one of: 'too low', 'too high', 'correct'\n"),

    # ============================================================
    # STRINGS — 20
    # ============================================================
    t("Reverse a string", "Strings", "easy",
      "Given a string, print it reversed.",
      "word = 'learning'", "gninrael",
      "word = 'learning'\n# Print the reverse of word\n"),

    t("Count vowels", "Strings", "medium",
      "Print the number of vowels (a, e, i, o, u — case-insensitive) in the given string.",
      "text = 'Formative Feedback'", "7",
      "text = 'Formative Feedback'\n# Print how many vowels are in text\n"),

    t("Uppercase a string", "Strings", "easy",
      "Print the text in all uppercase letters.",
      "text = 'feedai'", "FEEDAI",
      "text = 'feedai'\n# Print text in uppercase\n"),

    t("String length", "Strings", "easy",
      "Print the number of characters in the string.",
      "name = 'Obafemi Awolowo'", "15",
      "name = 'Obafemi Awolowo'\n# Print the length of the string\n"),

    t("Replace word", "Strings", "easy",
      "Replace 'world' with 'Python' in text and print the result.",
      "text = 'hello world'", "hello Python",
      "text = 'hello world'\n# Print text with 'world' replaced by 'Python'\n"),

    t("First character", "Strings", "easy",
      "Print the first character of the string.",
      "word = 'capstone'", "c",
      "word = 'capstone'\n# Print the first character\n"),

    t("Last character", "Strings", "easy",
      "Print the last character of the string.",
      "word = 'capstone'", "e",
      "word = 'capstone'\n# Print the last character\n"),

    t("Split sentence", "Strings", "easy",
      "Split the sentence on spaces and print the resulting list.",
      "sentence = 'split this sentence'", "['split', 'this', 'sentence']",
      "sentence = 'split this sentence'\n# Print the list of words\n"),

    t("Join words", "Strings", "easy",
      "Given a list of words, print them joined with a single space.",
      "words = ['data', 'and', 'code']", "data and code",
      "words = ['data', 'and', 'code']\n# Print the words joined by spaces\n"),

    t("Check palindrome", "Strings", "medium",
      "Print 'yes' if the string reads the same forwards and backwards, else 'no'.",
      "word = 'level'", "yes",
      "word = 'level'\n# Print 'yes' if palindrome else 'no'\n"),

    t("Count word in sentence", "Strings", "medium",
      "Print how many times the word 'the' appears in the sentence.",
      "sentence = 'the rain in the city under the sky'", "3",
      "sentence = 'the rain in the city under the sky'\n# Print count of 'the' as a word\n"),

    t("Capitalize first letters", "Strings", "easy",
      "Print the sentence with the first letter of every word capitalized.",
      "sentence = 'feed ai for python learners'", "Feed Ai For Python Learners",
      "sentence = 'feed ai for python learners'\n# Print with each word's first letter capitalized\n"),

    t("Strip whitespace", "Strings", "easy",
      "Print the string with leading and trailing whitespace removed.",
      "text = '   hello   '", "hello",
      "text = '   hello   '\n# Print without leading/trailing spaces\n"),

    t("Replace vowels with star", "Strings", "medium",
      "Replace every vowel (a, e, i, o, u, lower-case only) in text with '*' and print.",
      "text = 'banana'", "b*n*n*",
      "text = 'banana'\n# Print with all vowels replaced by *\n"),

    t("Count specific character", "Strings", "easy",
      "Print how many times the letter 'a' appears in the string.",
      "text = 'banana'", "3",
      "text = 'banana'\n# Print the count of 'a' characters\n"),

    t("Substring check", "Strings", "easy",
      "Print 'yes' if 'python' is a substring of text, else 'no'.",
      "text = 'i love python programming'", "yes",
      "text = 'i love python programming'\n# Print 'yes' or 'no'\n"),

    t("Repeat string", "Strings", "easy",
      "Print the string 'ha' repeated 3 times.",
      "ha repeated 3 times", "hahaha",
      "# Print 'ha' three times in a row\n"),

    t("Title case manual", "Strings", "medium",
      "Using lower() and split(), print the sentence in title case (use the title() method or build it).",
      "sentence = 'university capstone PROJECT'",
      "University Capstone Project",
      "sentence = 'university capstone PROJECT'\n# Print in Title Case\n"),

    t("Char at index", "Strings", "easy",
      "Print the character at index 4 of the string.",
      "word = 'algorithm'", "r",
      "word = 'algorithm'\n# Print the character at index 4\n"),

    t("Remove spaces", "Strings", "easy",
      "Print the string with all spaces removed.",
      "text = 'no more spaces here'", "nomorespaceshere",
      "text = 'no more spaces here'\n# Print with no spaces\n"),

    # ============================================================
    # FILE HANDLING — 20
    # ============================================================
    t("Write then read a file", "File Handling", "medium",
      "Write the text 'FeedAI works' into note.txt, then open it again and print its contents.",
      "note.txt", "FeedAI works",
      "# Write 'FeedAI works' to note.txt then read and print it\n"),

    t("Write a single line", "File Handling", "easy",
      "Open hello.txt in write mode, write 'hello world', then read and print the file contents.",
      "hello.txt", "hello world",
      "# Write 'hello world' to hello.txt, then read and print it\n"),

    t("Append to file", "File Handling", "medium",
      "Write 'first\\n' to log.txt, then APPEND 'second' to it, then read and print the entire file.",
      "log.txt", "first\nsecond",
      "# Write 'first' then append 'second' to log.txt; print full contents\n"),

    t("Read line count", "File Handling", "medium",
      "Write three lines 'a','b','c' to lines.txt (each on its own line). Open the file again and print the number of lines.",
      "lines.txt", "3",
      "# Write 3 lines to lines.txt then print the line count\n"),

    t("Read first line", "File Handling", "easy",
      "Write 'line1\\nline2\\nline3' to data.txt then print only the first line.",
      "data.txt", "line1",
      "# Write three lines then print only the first one\n"),

    t("Read last line", "File Handling", "medium",
      "Write 'line1\\nline2\\nline3' to data.txt then print only the last line.",
      "data.txt", "line3",
      "# Write three lines then print only the last one\n"),

    t("Write a number", "File Handling", "easy",
      "Write the integer 42 to num.txt (as string), read it back, convert to int, and print it.",
      "num.txt", "42",
      "# Write 42 as text to num.txt, read it, convert, and print\n"),

    t("Word count in file", "File Handling", "medium",
      "Write 'the quick brown fox' to story.txt. Read it back and print the number of whitespace-separated words.",
      "story.txt", "4",
      "# Write a sentence to story.txt then print its word count\n"),

    t("Char count in file", "File Handling", "easy",
      "Write 'hello' to short.txt then read it back and print the number of characters.",
      "short.txt", "5",
      "# Write 'hello' to short.txt then print its char count\n"),

    t("Find substring in file", "File Handling", "medium",
      "Write 'the answer is 42' to file.txt, then read it and print 'yes' if it contains '42', else 'no'.",
      "file.txt", "yes",
      "# Write a sentence to file.txt; print 'yes' if it contains '42' else 'no'\n"),

    t("Uppercase file contents", "File Handling", "medium",
      "Write 'feedai' to in.txt, read it back, and print its uppercase version.",
      "in.txt", "FEEDAI",
      "# Write 'feedai' to in.txt then print its uppercase\n"),

    t("Append three lines", "File Handling", "medium",
      "Append three lines 'one','two','three' (each on its own line) to log.txt then read and print the file.",
      "log.txt", "one\ntwo\nthree",
      "# Append three lines to log.txt then print the file\n"),

    t("Write list to file", "File Handling", "medium",
      "Given items = ['a','b','c'], write each on its own line to items.txt, then read and print the whole file.",
      "items.txt, items = ['a','b','c']", "a\nb\nc",
      "items = ['a', 'b', 'c']\n# Write each on its own line then print the file\n"),

    t("Read file into list", "File Handling", "medium",
      "Write 'one\\ntwo\\nthree' to f.txt. Read it back into a list of stripped lines and print the list.",
      "f.txt", "['one', 'two', 'three']",
      "# Write 3 lines to f.txt then print them as a list of strings\n"),

    t("Sum numbers from file", "File Handling", "hard",
      "Write '1\\n2\\n3\\n4' to nums.txt. Read each line, convert to int, sum them, print the total.",
      "nums.txt", "10",
      "# Write 4 numbers to nums.txt then print their sum\n"),

    t("Count lines starting with", "File Handling", "hard",
      "Write 'apple\\napricot\\nbanana\\navocado' to fruit.txt. Print how many lines start with the letter 'a'.",
      "fruit.txt", "3",
      "# Write fruits then count lines starting with 'a'\n"),

    t("Replace word in file", "File Handling", "hard",
      "Write 'hello world' to msg.txt, read it back, replace 'world' with 'Python', print the result.",
      "msg.txt", "hello Python",
      "# Write 'hello world' then read, replace 'world' with 'Python', and print\n"),

    t("Overwrite a file", "File Handling", "medium",
      "Write 'first' to file.txt, then overwrite it with 'second', then read and print.",
      "file.txt", "second",
      "# Write 'first' then overwrite with 'second'; print the contents\n"),

    t("Read with for loop", "File Handling", "medium",
      "Write 'a\\nb\\nc' to letters.txt. Then iterate the file with a for loop and print each stripped line.",
      "letters.txt", "a\nb\nc",
      "# Write 3 lines then iterate and print each\n"),

    t("Empty file", "File Handling", "easy",
      "Create empty.txt by writing an empty string, then read it back and print its length.",
      "empty.txt", "0",
      "# Create empty.txt then print its character count\n"),

    # ============================================================
    # ALGORITHMS — 20
    # ============================================================
    t("Linear search", "Algorithms", "easy",
      "Given a list and a target, print the index of the target, or -1 if not found.",
      "nums = [5, 12, 7, 3, 18], target = 7", "2",
      "nums = [5, 12, 7, 3, 18]\ntarget = 7\n# Print index of target, or -1 if not found\n"),

    t("Binary search sorted", "Algorithms", "medium",
      "Given a sorted list nums and target, print the index using binary search, or -1 if absent.",
      "nums = [1, 3, 5, 7, 9, 11], target = 7", "3",
      "nums = [1, 3, 5, 7, 9, 11]\ntarget = 7\n# Implement binary search and print the index\n"),

    t("Bubble sort", "Algorithms", "medium",
      "Sort the list using bubble sort and print the sorted list.",
      "nums = [4, 1, 3, 2]", "[1, 2, 3, 4]",
      "nums = [4, 1, 3, 2]\n# Implement bubble sort and print the sorted list\n"),

    t("Selection sort", "Algorithms", "hard",
      "Sort the list using selection sort and print the sorted list.",
      "nums = [9, 4, 6, 2, 1]", "[1, 2, 4, 6, 9]",
      "nums = [9, 4, 6, 2, 1]\n# Implement selection sort and print the sorted list\n"),

    t("Count primes below n", "Algorithms", "hard",
      "Print how many prime numbers are strictly less than n.",
      "n = 20", "8",
      "n = 20\n# Print the count of primes below n\n"),

    t("Is prime", "Algorithms", "medium",
      "Given n, print True if it is prime else False.",
      "n = 17", "True",
      "n = 17\n# Print True if n is prime else False\n"),

    t("GCD via Euclid", "Algorithms", "medium",
      "Print the GCD of a and b using Euclid's algorithm.",
      "a = 48, b = 18", "6",
      "a = 48\nb = 18\n# Print the GCD using Euclid's algorithm\n"),

    t("Sum of digits", "Algorithms", "easy",
      "Print the sum of decimal digits of n.",
      "n = 9817", "25",
      "n = 9817\n# Print the sum of decimal digits\n"),

    t("Maximum subarray brute force", "Algorithms", "hard",
      "Given a list of integers (may contain negatives), print the maximum sum of any contiguous subarray.",
      "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]", "6",
      "nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\n# Print the maximum subarray sum\n"),

    t("Two-sum exists", "Algorithms", "medium",
      "Given a list and a target, print 'yes' if any two elements sum to target, else 'no'.",
      "nums = [2, 7, 11, 15], target = 9", "yes",
      "nums = [2, 7, 11, 15]\ntarget = 9\n# Print 'yes' or 'no'\n"),

    t("Frequency mode", "Algorithms", "medium",
      "Given a list of integers, print the value that appears most often (assume unique most-frequent).",
      "nums = [1, 3, 3, 2, 3, 1]", "3",
      "nums = [1, 3, 3, 2, 3, 1]\n# Print the most frequent value\n"),

    t("Reverse integer", "Algorithms", "easy",
      "Print the integer that results from reversing the digits of n.",
      "n = 12345", "54321",
      "n = 12345\n# Print n with its digits reversed\n"),

    t("Power of 2", "Algorithms", "medium",
      "Print True if n is a positive power of 2, else False.",
      "n = 16", "True",
      "n = 16\n# Print whether n is a power of 2\n"),

    t("Count digits", "Algorithms", "easy",
      "Print the number of decimal digits in n (assume n > 0).",
      "n = 1729", "4",
      "n = 1729\n# Print the count of digits\n"),

    t("Anagram check", "Algorithms", "medium",
      "Given two strings a and b, print 'yes' if they are anagrams (same letters), else 'no'.",
      "a = 'listen', b = 'silent'", "yes",
      "a = 'listen'\nb = 'silent'\n# Print 'yes' or 'no'\n"),

    t("Average ignoring zeros", "Algorithms", "medium",
      "Print the average of the non-zero numbers in the list (as a float). If all zero, print 0.",
      "nums = [0, 5, 0, 15, 10]", "10.0",
      "nums = [0, 5, 0, 15, 10]\n# Print the average of non-zero values\n"),

    t("Longest run length", "Algorithms", "hard",
      "Print the length of the longest run of consecutive equal values in the list.",
      "nums = [1, 2, 2, 3, 3, 3, 1, 1]", "3",
      "nums = [1, 2, 2, 3, 3, 3, 1, 1]\n# Print the longest run of equal values\n"),

    t("Move zeros to end", "Algorithms", "medium",
      "Print a new list where all zeros from nums are moved to the end (preserve order otherwise).",
      "nums = [0, 1, 0, 3, 12]", "[1, 3, 12, 0, 0]",
      "nums = [0, 1, 0, 3, 12]\n# Print the list with zeros pushed to the end\n"),

    t("Common elements", "Algorithms", "medium",
      "Given two lists, print a sorted list of values that appear in both.",
      "a = [1, 2, 3, 4]; b = [2, 4, 6, 8]", "[2, 4]",
      "a = [1, 2, 3, 4]\nb = [2, 4, 6, 8]\n# Print sorted list of values present in both\n"),

    t("Min and max in one pass", "Algorithms", "medium",
      "Print a tuple (min, max) of the list using one for-loop (no min/max built-ins).",
      "nums = [4, 9, 1, 7, 3]", "(1, 9)",
      "nums = [4, 9, 1, 7, 3]\n# Find min and max without using min()/max(); print as (min, max)\n"),
]


def main():
    assert len(TASKS) == 120, f"Expected 120 tasks, got {len(TASKS)}"
    coll = db.collection("tasks")

    existing = list(coll.where("_seeded", "==", True).stream())
    for s in existing:
        s.reference.delete()
    if existing:
        print(f"Cleared {len(existing)} previously seeded tasks")

    by_cat = {}
    for task in TASKS:
        payload = {**task, "_seeded": True, "created_at": firestore.SERVER_TIMESTAMP}
        coll.add(payload)
        by_cat[task["category"]] = by_cat.get(task["category"], 0) + 1

    print(f"\nSeeded {len(TASKS)} tasks:")
    for cat, n in sorted(by_cat.items()):
        print(f"  {cat:18}  {n}")

    total = sum(1 for _ in coll.stream())
    print(f"\nTotal tasks in Firestore: {total}")


if __name__ == "__main__":
    main()
