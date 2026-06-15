"""
Hard reset + reseed using CSC202/CSC208 question bank.
Every task is hand-curated with a deterministic input_spec and expected_output
so the existing strict-match verification works exactly like the original 120.

Run:
    cd backend && python reset_and_seed.py
"""
from dotenv import load_dotenv
load_dotenv("../.env")

from firebase_admin import firestore
from app.services.firebase_service import db


CATEGORIES = [
    "Classes & Objects",
    "Functions",
    "File Handling",
    "Data Structures",
    "Strings",
]


def t(title, category, difficulty, problem, setup, expected, starter):
    return {
        "title": title,
        "category": category,
        "difficulty": difficulty,
        "problem_statement": problem,
        "input_spec": setup,
        "expected_output": expected,
        "starter_code": starter,
    }


# ==========================================================================
# CLASSES & OBJECTS
# ==========================================================================
TASKS_CLASSES = [
    t("Person class", "Classes & Objects", "easy",
      "Define a class Person with attributes name and age. Add a method display() that prints the name and age separated by a space (e.g. 'Ada 21'). Create p = Person('Ada', 21) and call p.display().",
      "Person('Ada', 21).display()", "Ada 21",
      "# Define the Person class below\n\n\np = Person('Ada', 21)\np.display()\n"),

    t("Circle area", "Classes & Objects", "easy",
      "Define a class Circle with attribute radius and a method area() that returns 3.14 * radius * radius. Print the area of Circle(5).",
      "Circle(5).area()", "78.5",
      "# Define the Circle class below\n\n\nc = Circle(5)\nprint(c.area())\n"),

    t("Rectangle area", "Classes & Objects", "easy",
      "Define a class Rectangle with attributes length and width and a method area() that returns length * width. Print the area of Rectangle(6, 4).",
      "Rectangle(6, 4).area()", "24",
      "# Define the Rectangle class below\n\n\nr = Rectangle(6, 4)\nprint(r.area())\n"),

    t("BankAccount deposit/withdraw", "Classes & Objects", "medium",
      "Define a class BankAccount with attributes account_number and balance, and methods deposit(amount) and withdraw(amount). After depositing 500 and withdrawing 200 from an account that starts with 1000, print the final balance.",
      "BankAccount('A1', 1000) deposit 500 then withdraw 200", "1300",
      "# Define the BankAccount class below\n\n\nacc = BankAccount('A1', 1000)\nacc.deposit(500)\nacc.withdraw(200)\nprint(acc.balance)\n"),

    t("Dog bark", "Classes & Objects", "easy",
      "Define a class Dog with attributes name and breed and a method bark() that prints 'Woof!'. Create d = Dog('Rex', 'Husky') and call d.bark().",
      "Dog('Rex', 'Husky').bark()", "Woof!",
      "# Define the Dog class below\n\n\nd = Dog('Rex', 'Husky')\nd.bark()\n"),

    t("Book display_info", "Classes & Objects", "medium",
      "Define a class Book with attributes title, author and pages. Add a method display_info() that prints them on three lines: title, author, then pages. Print info for Book('1984', 'Orwell', 328).",
      "Book('1984', 'Orwell', 328).display_info()", "1984\nOrwell\n328",
      "# Define the Book class below\n\n\nb = Book('1984', 'Orwell', 328)\nb.display_info()\n"),

    t("Student average grade", "Classes & Objects", "medium",
      "Define a class Student with attributes name and grades (a list). Add a method average_grade() that returns the average. Print the average for Student('Ada', [80, 90, 70]).",
      "Student('Ada', [80, 90, 70]).average_grade()", "80.0",
      "# Define the Student class below\n\n\ns = Student('Ada', [80, 90, 70])\nprint(s.average_grade())\n"),

    t("Movie info", "Classes & Objects", "easy",
      "Define a class Movie with attributes title, director, year. Add a method display_info() that prints them on three lines. Print info for Movie('Inception', 'Nolan', 2010).",
      "Movie('Inception', 'Nolan', 2010).display_info()", "Inception\nNolan\n2010",
      "# Define the Movie class below\n\n\nm = Movie('Inception', 'Nolan', 2010)\nm.display_info()\n"),

    t("Vehicle and Car (inheritance)", "Classes & Objects", "hard",
      "Define a class Vehicle with attributes make and model, and a method display_info() that prints 'make model'. Define a subclass Car that adds num_doors and overrides display_info() to print 'make model with N doors'. Print Car('Toyota', 'Camry', 4).display_info().",
      "Car('Toyota', 'Camry', 4).display_info()", "Toyota Camry with 4 doors",
      "# Define Vehicle and Car classes below\n\n\nc = Car('Toyota', 'Camry', 4)\nc.display_info()\n"),

    t("Employee give_raise", "Classes & Objects", "medium",
      "Define a class Employee with attributes name, position, salary and a method give_raise(percent) that increases the salary by that percentage. After Employee('Ada','Engineer',1000).give_raise(10), print the new salary.",
      "Employee('Ada','Engineer',1000).give_raise(10)", "1100.0",
      "# Define the Employee class below\n\n\ne = Employee('Ada', 'Engineer', 1000)\ne.give_raise(10)\nprint(e.salary)\n"),

    t("Fraction add", "Classes & Objects", "hard",
      "Define a class Fraction with attributes numerator and denominator and a method add(other) that returns a new Fraction (no need to simplify). Print the numerator and denominator of Fraction(1,2).add(Fraction(1,3)) separated by a slash.",
      "Fraction(1,2).add(Fraction(1,3))", "5/6",
      "# Define the Fraction class below\n\n\na = Fraction(1, 2)\nb = Fraction(1, 3)\nresult = a.add(b)\nprint(f\"{result.numerator}/{result.denominator}\")\n"),

    t("Date display_date", "Classes & Objects", "medium",
      "Define a class Date with attributes day, month, year and a method display_date() that prints in 'dd-mm-yyyy' format (zero-padded). Print Date(5, 6, 2026).display_date().",
      "Date(5, 6, 2026).display_date()", "05-06-2026",
      "# Define the Date class below\n\n\nd = Date(5, 6, 2026)\nd.display_date()\n"),

    t("Point distance", "Classes & Objects", "hard",
      "Define a class Point with attributes x and y and a method distance_to(other) that returns the Euclidean distance to another Point. Print the distance between Point(0,0) and Point(3,4).",
      "Point(0,0).distance_to(Point(3,4))", "5.0",
      "# Define the Point class below\n\n\nprint(Point(0, 0).distance_to(Point(3, 4)))\n"),

    t("Shape inheritance", "Classes & Objects", "hard",
      "Define a class Shape with a method area() that returns 0. Define subclasses Triangle (base, height) and Square (side) that override area(). Print Triangle(4, 5).area() and Square(6).area() each on its own line.",
      "Triangle(4,5).area(); Square(6).area()", "10.0\n36",
      "# Define Shape, Triangle and Square classes below\n\n\nprint(Triangle(4, 5).area())\nprint(Square(6).area())\n"),

    t("Person full_name", "Classes & Objects", "easy",
      "Define a class Person with attributes first_name and last_name. Add a method full_name() that returns 'first last'. Print Person('Ada','Lovelace').full_name().",
      "Person('Ada','Lovelace').full_name()", "Ada Lovelace",
      "# Define the Person class below\n\n\nprint(Person('Ada', 'Lovelace').full_name())\n"),

    t("Animal sound override", "Classes & Objects", "medium",
      "Define a base class Animal with sound() printing 'Some sound'. Subclasses Cat and Dog override sound() to print 'Meow' and 'Woof'. Print Cat().sound() then Dog().sound().",
      "Cat().sound(); Dog().sound()", "Meow\nWoof",
      "# Define Animal, Cat, Dog classes below\n\n\nCat().sound()\nDog().sound()\n"),

    t("Teacher introduce", "Classes & Objects", "easy",
      "Define a class Teacher with attributes name and subject. Add introduce() that prints 'My name is <name> and I teach <subject>'. Print introduce() for Teacher('Adesina', 'Python').",
      "Teacher('Adesina','Python').introduce()", "My name is Adesina and I teach Python",
      "# Define the Teacher class below\n\n\nTeacher('Adesina', 'Python').introduce()\n"),

    t("Calculator class", "Classes & Objects", "medium",
      "Define a class Calculator with methods add(a,b), sub(a,b), mul(a,b), div(a,b). Print Calculator().add(2,3) then sub(10,4) then mul(3,5) then div(20,4), one per line.",
      "Calculator().add/sub/mul/div", "5\n6\n15\n5.0",
      "# Define the Calculator class below\n\n\nc = Calculator()\nprint(c.add(2, 3))\nprint(c.sub(10, 4))\nprint(c.mul(3, 5))\nprint(c.div(20, 4))\n"),

    t("Product apply_discount", "Classes & Objects", "medium",
      "Define a class Product with attributes name and price and a method apply_discount(percent) that reduces price by that percent. Print the new price of Product('Pen', 100) after apply_discount(20).",
      "Product('Pen', 100).apply_discount(20)", "80.0",
      "# Define the Product class below\n\n\np = Product('Pen', 100)\np.apply_discount(20)\nprint(p.price)\n"),

    t("User login check", "Classes & Objects", "easy",
      "Define a class User with attributes username and password and a method login(attempt) that prints 'Welcome' if attempt equals password else 'Denied'. Call login('abc') on User('ada','abc').",
      "User('ada','abc').login('abc')", "Welcome",
      "# Define the User class below\n\n\nUser('ada', 'abc').login('abc')\n"),

    t("Temperature to Celsius", "Classes & Objects", "easy",
      "Define a class Temperature with a method to_celsius(f) that converts Fahrenheit to Celsius (formula: (f-32)*5/9). Print Temperature().to_celsius(212).",
      "Temperature().to_celsius(212)", "100.0",
      "# Define the Temperature class below\n\n\nprint(Temperature().to_celsius(212))\n"),

    t("Account check balance", "Classes & Objects", "medium",
      "Define a class Account with attributes account_number and balance, and methods deposit, withdraw, and check_balance (which returns balance). After deposit 200 on Account('A',500), print check_balance().",
      "Account('A',500).deposit(200).check_balance()", "700",
      "# Define the Account class below\n\n\nacc = Account('A', 500)\nacc.deposit(200)\nprint(acc.check_balance())\n"),

    t("Laptop info", "Classes & Objects", "easy",
      "Define a class Laptop with attributes brand, model, price. Add display_info() that prints them on three lines. Print info for Laptop('Dell','XPS', 1500).",
      "Laptop('Dell','XPS', 1500).display_info()", "Dell\nXPS\n1500",
      "# Define the Laptop class below\n\n\nLaptop('Dell', 'XPS', 1500).display_info()\n"),

    t("Clock get/set time", "Classes & Objects", "medium",
      "Define a class Clock with attribute time and methods set_time(t) and get_time() that returns time. After Clock().set_time('10:30'), print get_time().",
      "Clock() set_time('10:30') get_time()", "10:30",
      "# Define the Clock class below\n\n\nc = Clock()\nc.set_time('10:30')\nprint(c.get_time())\n"),

    t("Bus inherits Vehicle", "Classes & Objects", "hard",
      "Define a class Vehicle with attribute model. Subclass Bus adds capacity and has a method describe() printing 'Bus <model> seats <capacity>'. Print Bus('Volvo', 50).describe().",
      "Bus('Volvo', 50).describe()", "Bus Volvo seats 50",
      "# Define Vehicle and Bus below\n\n\nBus('Volvo', 50).describe()\n"),
]


# ==========================================================================
# FUNCTIONS
# ==========================================================================
TASKS_FUNCS = [
    t("Sum of any args", "Functions", "medium",
      "Define sum_all(*nums) that returns the sum of any number of integer args. Print sum_all(1, 2, 3, 4, 5).",
      "sum_all(1,2,3,4,5)", "15",
      "def sum_all(*nums):\n    # return the total\n    pass\n\nprint(sum_all(1, 2, 3, 4, 5))\n"),

    t("Cumulative sum of list", "Functions", "medium",
      "Define cum_sum(lst) that returns a list where each element is the cumulative sum up to that index. Print cum_sum([1, 2, 3, 4]).",
      "cum_sum([1,2,3,4])", "[1, 3, 6, 10]",
      "def cum_sum(lst):\n    # return cumulative sums\n    pass\n\nprint(cum_sum([1, 2, 3, 4]))\n"),

    t("Double each element", "Functions", "easy",
      "Define double_all(lst) that returns a new list with every element doubled. Print double_all([3, 5, 8]).",
      "double_all([3,5,8])", "[6, 10, 16]",
      "def double_all(lst):\n    # return a new doubled list\n    pass\n\nprint(double_all([3, 5, 8]))\n"),

    t("Character frequency", "Functions", "medium",
      "Define char_count(s) that returns a dict mapping each character to its count. Print char_count('abca').",
      "char_count('abca')", "{'a': 2, 'b': 1, 'c': 1}",
      "def char_count(s):\n    # return dict char -> count\n    pass\n\nprint(char_count('abca'))\n"),

    t("Leap year check", "Functions", "medium",
      "Define is_leap(y) that returns True for leap years (divisible by 4, not by 100 unless by 400). Print is_leap(2000) and is_leap(1900) on separate lines.",
      "is_leap(2000); is_leap(1900)", "True\nFalse",
      "def is_leap(y):\n    # return True if y is a leap year\n    pass\n\nprint(is_leap(2000))\nprint(is_leap(1900))\n"),

    t("List intersection", "Functions", "medium",
      "Define intersect(a, b) that returns a sorted list of values present in both lists. Print intersect([1,2,3,4], [3,4,5,6]).",
      "intersect([1,2,3,4],[3,4,5,6])", "[3, 4]",
      "def intersect(a, b):\n    # return sorted list of common values\n    pass\n\nprint(intersect([1, 2, 3, 4], [3, 4, 5, 6]))\n"),

    t("Tuple count > 10", "Functions", "easy",
      "Define count_big(t) that returns how many numbers in the tuple t are > 10. Print count_big((4, 12, 7, 20, 3, 15)).",
      "count_big((4,12,7,20,3,15))", "3",
      "def count_big(t):\n    # return count of values > 10\n    pass\n\nprint(count_big((4, 12, 7, 20, 3, 15)))\n"),

    t("Valid identifier", "Functions", "medium",
      "Define is_id(s) that returns True if s is a valid Python identifier else False. Print is_id('foo_1') and is_id('1foo') on separate lines.",
      "is_id('foo_1'); is_id('1foo')", "True\nFalse",
      "def is_id(s):\n    # return True/False\n    pass\n\nprint(is_id('foo_1'))\nprint(is_id('1foo'))\n"),

    t("Squares of even 1-20", "Functions", "easy",
      "Print the list of squares of all even numbers from 1 to 20 inclusive.",
      "even squares 1..20", "[4, 16, 36, 64, 100, 144, 196, 256, 324, 400]",
      "# Print the list of squares of even numbers from 1..20\n"),

    t("Common between two lists", "Functions", "medium",
      "Print a sorted list of integers common to a and b.",
      "a = [1,2,3,4]; b = [3,4,5,6]", "[3, 4]",
      "a = [1, 2, 3, 4]\nb = [3, 4, 5, 6]\n# Print sorted list of common values\n"),

    t("Palindromes from list", "Functions", "medium",
      "Given a list of integers, print a list of those whose decimal representation is a palindrome. Use nums = [121, 123, 11, 22, 234].",
      "nums = [121, 123, 11, 22, 234]", "[121, 11, 22]",
      "nums = [121, 123, 11, 22, 234]\n# Print only the palindrome numbers\n"),

    t("Unique preserving order", "Functions", "medium",
      "Print a list of unique elements from items, preserving the first occurrence order.",
      "items = [1, 2, 2, 3, 1, 4]", "[1, 2, 3, 4]",
      "items = [1, 2, 2, 3, 1, 4]\n# Print unique elements in original order\n"),

    t("Word frequency", "Functions", "medium",
      "Print a dict mapping each unique word in the sentence to its count.",
      "s = 'the quick brown fox the lazy fox'", "{'the': 2, 'quick': 1, 'brown': 1, 'fox': 2, 'lazy': 1}",
      "s = 'the quick brown fox the lazy fox'\n# Print word -> count dict\n"),

    t("Anagram check", "Functions", "medium",
      "Define is_anagram(a, b) returning True/False. Print is_anagram('listen', 'silent') and is_anagram('hello', 'world') on separate lines.",
      "is_anagram('listen','silent'); is_anagram('hello','world')", "True\nFalse",
      "def is_anagram(a, b):\n    # return True if a and b are anagrams\n    pass\n\nprint(is_anagram('listen', 'silent'))\nprint(is_anagram('hello', 'world'))\n"),

    t("Reverse digits", "Functions", "medium",
      "Define reverse_int(n) that returns the integer whose digits are n reversed. Print reverse_int(12345).",
      "reverse_int(12345)", "54321",
      "def reverse_int(n):\n    # return n with digits reversed\n    pass\n\nprint(reverse_int(12345))\n"),

    t("Sum of digits", "Functions", "easy",
      "Define digit_sum(n) returning the sum of decimal digits. Print digit_sum(9817).",
      "digit_sum(9817)", "25",
      "def digit_sum(n):\n    # return sum of decimal digits of n\n    pass\n\nprint(digit_sum(9817))\n"),

    t("Recursive factorial", "Functions", "medium",
      "Define factorial(n) using recursion. Print factorial(6).",
      "factorial(6)", "720",
      "def factorial(n):\n    # base case + recursive case\n    pass\n\nprint(factorial(6))\n"),

    t("Fibonacci nth", "Functions", "medium",
      "Define fib(n) returning the nth Fibonacci number (0-indexed: fib(0)=0, fib(1)=1). Print fib(10).",
      "fib(10)", "55",
      "def fib(n):\n    # return the nth Fibonacci number\n    pass\n\nprint(fib(10))\n"),

    t("GCD via Euclid", "Functions", "medium",
      "Define gcd(a, b) using Euclid's algorithm. Print gcd(48, 18).",
      "gcd(48, 18)", "6",
      "def gcd(a, b):\n    # return the GCD\n    pass\n\nprint(gcd(48, 18))\n"),

    t("Is prime", "Functions", "medium",
      "Define is_prime(n) returning True/False for n > 1. Print is_prime(29) and is_prime(15) on separate lines.",
      "is_prime(29); is_prime(15)", "True\nFalse",
      "def is_prime(n):\n    # return True if prime else False\n    pass\n\nprint(is_prime(29))\nprint(is_prime(15))\n"),

    t("Greet function", "Functions", "easy",
      "Define greet(name) returning 'Hello, <name>!'. Print greet('Ada').",
      "greet('Ada')", "Hello, Ada!",
      "def greet(name):\n    # return the greeting string\n    pass\n\nprint(greet('Ada'))\n"),

    t("Function with default arg", "Functions", "easy",
      "Define total(values, start=0) that returns sum(values) + start. Print total([1,2,3]) and total([1,2,3], 10) on separate lines.",
      "total([1,2,3]); total([1,2,3], 10)", "6\n16",
      "def total(values, start=0):\n    # return sum of values + start\n    pass\n\nprint(total([1, 2, 3]))\nprint(total([1, 2, 3], 10))\n"),

    t("Recursive sum of list", "Functions", "hard",
      "Define rec_sum(lst) using recursion (no built-in sum). Print rec_sum([1, 2, 3, 4, 5]).",
      "rec_sum([1,2,3,4,5])", "15",
      "def rec_sum(lst):\n    # base case for empty + recursive case\n    pass\n\nprint(rec_sum([1, 2, 3, 4, 5]))\n"),

    t("Higher-order: apply function", "Functions", "hard",
      "Define apply_func(f, value) returning f(value). Print apply_func(lambda x: x*x, 7).",
      "apply_func(lambda x: x*x, 7)", "49",
      "def apply_func(f, value):\n    # return f(value)\n    pass\n\nprint(apply_func(lambda x: x * x, 7))\n"),

    t("Max of three", "Functions", "easy",
      "Define max3(a, b, c) returning the largest of three values. Print max3(8, 3, 12).",
      "max3(8, 3, 12)", "12",
      "def max3(a, b, c):\n    # return the largest\n    pass\n\nprint(max3(8, 3, 12))\n"),

    t("Function returning tuple", "Functions", "medium",
      "Define minmax(nums) returning a tuple (min, max). Print minmax([4, 9, 1, 6]).",
      "minmax([4,9,1,6])", "(1, 9)",
      "def minmax(nums):\n    # return (min, max) tuple\n    pass\n\nprint(minmax([4, 9, 1, 6]))\n"),
]


# ==========================================================================
# FILE HANDLING
# ==========================================================================
TASKS_FILES = [
    t("Write and read a file", "File Handling", "easy",
      "Write the text 'FeedAI works' into note.txt, then open it again and print its contents.",
      "note.txt", "FeedAI works",
      "# Write 'FeedAI works' to note.txt then read and print its contents\n"),

    t("Append a line", "File Handling", "medium",
      "Write 'first\\n' to log.txt, then APPEND 'second' to it. Read the full file and print it.",
      "log.txt", "first\nsecond",
      "# Write 'first' then append 'second' to log.txt; print full contents\n"),

    t("Count lines", "File Handling", "medium",
      "Write three lines a, b, c to lines.txt (one per line). Then read it back and print the number of lines.",
      "lines.txt", "3",
      "# Write 3 lines to lines.txt then print line count\n"),

    t("Count words in file", "File Handling", "medium",
      "Write 'the quick brown fox' to story.txt. Read it back and print the number of whitespace-separated words.",
      "story.txt", "4",
      "# Write the sentence then print its word count\n"),

    t("Read first line", "File Handling", "easy",
      "Write 'line1\\nline2\\nline3' to data.txt. Print only the first line.",
      "data.txt", "line1",
      "# Write three lines then print only the first\n"),

    t("Read last line", "File Handling", "medium",
      "Write 'line1\\nline2\\nline3' to data.txt. Print only the last line.",
      "data.txt", "line3",
      "# Write three lines then print only the last\n"),

    t("Substring in file", "File Handling", "medium",
      "Write 'the answer is 42' to file.txt. Read it back and print 'yes' if it contains '42' else 'no'.",
      "file.txt", "yes",
      "# Write the sentence; print yes if '42' in file else no\n"),

    t("Replace word in file", "File Handling", "hard",
      "Write 'hello world' to msg.txt. Read it back, replace 'world' with 'Python', and print the result.",
      "msg.txt", "hello Python",
      "# Write 'hello world' then read, replace 'world' with 'Python', print result\n"),

    t("Write list to file", "File Handling", "medium",
      "Given items = ['a','b','c'], write each on its own line to items.txt then read and print the entire file.",
      "items.txt", "a\nb\nc",
      "items = ['a', 'b', 'c']\n# Write each item on its own line then print file\n"),

    t("Read file as list", "File Handling", "medium",
      "Write 'one\\ntwo\\nthree' to f.txt. Read it back into a list of stripped lines and print that list.",
      "f.txt", "['one', 'two', 'three']",
      "# Write 3 lines then print them as a list\n"),

    t("Sum numbers from file", "File Handling", "hard",
      "Write '1\\n2\\n3\\n4' to nums.txt. Read each line, convert to int, sum them, and print the total.",
      "nums.txt", "10",
      "# Write 4 numbers then print their sum\n"),

    t("Lines starting with 'a'", "File Handling", "hard",
      "Write 'apple\\napricot\\nbanana\\navocado' to fruit.txt. Print how many lines start with 'a'.",
      "fruit.txt", "3",
      "# Write fruits then count lines starting with 'a'\n"),

    t("Merge two files", "File Handling", "hard",
      "Write 'Hello\\n' to a.txt and 'World' to b.txt. Merge their contents into c.txt then print c.txt's contents.",
      "a.txt + b.txt -> c.txt", "Hello\nWorld",
      "# Write to a.txt and b.txt, merge into c.txt, then print c.txt\n"),

    t("Count chars in file", "File Handling", "easy",
      "Write 'hello' to short.txt then read it back and print the number of characters.",
      "short.txt", "5",
      "# Write 'hello' then print its char count\n"),

    t("Read file line by line", "File Handling", "medium",
      "Write 'a\\nb\\nc' to letters.txt. Iterate the file with a for loop and print each stripped line.",
      "letters.txt", "a\nb\nc",
      "# Write 3 lines then iterate and print each\n"),

    t("Overwrite a file", "File Handling", "medium",
      "Write 'first' to file.txt then overwrite it with 'second'. Read and print the contents.",
      "file.txt", "second",
      "# Write 'first' then overwrite with 'second'; print contents\n"),

    t("Empty file length", "File Handling", "easy",
      "Create empty.txt by writing an empty string. Read it back and print the length.",
      "empty.txt", "0",
      "# Create empty.txt then print its character count\n"),

    t("Write a number to file", "File Handling", "easy",
      "Write the integer 42 to num.txt as text, read it back, convert to int and print it.",
      "num.txt", "42",
      "# Write 42 to num.txt; read, convert and print\n"),

    t("Uppercase file contents", "File Handling", "medium",
      "Write 'feedai' to in.txt. Read it back and print its uppercase form.",
      "in.txt", "FEEDAI",
      "# Write 'feedai'; read and print uppercase\n"),

    t("Append three lines", "File Handling", "medium",
      "Append 'one', 'two', 'three' (each on its own line) to log.txt then read and print the file.",
      "log.txt", "one\ntwo\nthree",
      "# Append three lines to log.txt then print\n"),
]


# ==========================================================================
# DATA STRUCTURES (lists / tuples / sets / dicts)
# ==========================================================================
TASKS_DS = [
    t("Sum a list", "Data Structures", "easy",
      "Print the sum of the integers in nums.",
      "nums = [4, 7, 2, 9, 3]", "25",
      "nums = [4, 7, 2, 9, 3]\n# Print the sum\n"),

    t("List average", "Data Structures", "easy",
      "Print the average of the scores as a float.",
      "scores = [80, 90, 70, 60]", "75.0",
      "scores = [80, 90, 70, 60]\n# Print the average\n"),

    t("Find largest", "Data Structures", "easy",
      "Print the largest value in values.",
      "values = [12, 7, 25, 3, 18]", "25",
      "values = [12, 7, 25, 3, 18]\n# Print the largest\n"),

    t("Find smallest", "Data Structures", "easy",
      "Print the smallest value in data.",
      "data = [9, 3, 7, 1, 5]", "1",
      "data = [9, 3, 7, 1, 5]\n# Print the smallest\n"),

    t("Filter even", "Data Structures", "medium",
      "Print a list of only the even values in nums.",
      "nums = [1, 2, 3, 4, 5, 6]", "[2, 4, 6]",
      "nums = [1, 2, 3, 4, 5, 6]\n# Print list of even values\n"),

    t("Remove duplicates preserve order", "Data Structures", "medium",
      "Print nums with duplicates removed, preserving original order.",
      "nums = [1, 2, 2, 3, 4, 4, 5]", "[1, 2, 3, 4, 5]",
      "nums = [1, 2, 2, 3, 4, 4, 5]\n# Print list with duplicates removed\n"),

    t("Sort dict by values", "Data Structures", "hard",
      "Sort grades by values ascending and print the resulting list of (key, value) tuples.",
      "grades = {'Bob':72, 'Ada':88, 'Eve':60}", "[('Eve', 60), ('Bob', 72), ('Ada', 88)]",
      "grades = {'Bob': 72, 'Ada': 88, 'Eve': 60}\n# Print sorted list of (key, value) by value asc\n"),

    t("Sum of dict values", "Data Structures", "medium",
      "Print the sum of the values in stock.",
      "stock = {'apples':5, 'bananas':3, 'cherries':7}", "15",
      "stock = {'apples': 5, 'bananas': 3, 'cherries': 7}\n# Print sum of all values\n"),

    t("Find common keys", "Data Structures", "medium",
      "Print a sorted list of keys present in both dictionaries a and b.",
      "a = {'x':1,'y':2}; b = {'y':5,'z':9}", "['y']",
      "a = {'x': 1, 'y': 2}\nb = {'y': 5, 'z': 9}\n# Print sorted list of common keys\n"),

    t("Set unique elements", "Data Structures", "easy",
      "Print a sorted list of unique values from items.",
      "items = [1, 2, 2, 3, 3, 3]", "[1, 2, 3]",
      "items = [1, 2, 2, 3, 3, 3]\n# Print sorted unique values as a list\n"),

    t("Set difference", "Data Structures", "medium",
      "Print a sorted list of values in a not in b.",
      "a = {1,2,3,4}; b = {3,4,5,6}", "[1, 2]",
      "a = {1, 2, 3, 4}\nb = {3, 4, 5, 6}\n# Print sorted list of values unique to a\n"),

    t("Convert list to tuple", "Data Structures", "easy",
      "Print the tuple form of the list lst.",
      "lst = [1, 2, 3]", "(1, 2, 3)",
      "lst = [1, 2, 3]\n# Print the tuple form\n"),

    t("Update dict grade", "Data Structures", "easy",
      "Update Ada's grade to 95 in grades and then print the dictionary.",
      "grades = {'Ada': 88, 'Bob': 72}", "{'Ada': 95, 'Bob': 72}",
      "grades = {'Ada': 88, 'Bob': 72}\n# Update Ada to 95 then print the dict\n"),

    t("Remove key with lowest value", "Data Structures", "hard",
      "Remove the key with the smallest value from d and print the remaining dictionary.",
      "d = {'a':3, 'b':1, 'c':5}", "{'a': 3, 'c': 5}",
      "d = {'a': 3, 'b': 1, 'c': 5}\n# Remove key with smallest value then print d\n"),

    t("Most frequent value", "Data Structures", "medium",
      "Print the value that appears most often in nums.",
      "nums = [1, 3, 3, 2, 3, 1]", "3",
      "nums = [1, 3, 3, 2, 3, 1]\n# Print the most frequent value\n"),

    t("Two-sum exists", "Data Structures", "medium",
      "Print 'yes' if any two elements in nums sum to target, else 'no'.",
      "nums = [2, 7, 11, 15], target = 9", "yes",
      "nums = [2, 7, 11, 15]\ntarget = 9\n# Print yes if any two elements sum to target else no\n"),

    t("Move zeros to end", "Data Structures", "medium",
      "Print a new list where all zeros from nums are moved to the end (other elements stay in order).",
      "nums = [0, 1, 0, 3, 12]", "[1, 3, 12, 0, 0]",
      "nums = [0, 1, 0, 3, 12]\n# Print list with zeros pushed to the end\n"),

    t("Nested list flatten", "Data Structures", "hard",
      "Print a single flat list of all values in matrix.",
      "matrix = [[1,2],[3,4],[5,6]]", "[1, 2, 3, 4, 5, 6]",
      "matrix = [[1, 2], [3, 4], [5, 6]]\n# Print one flat list of all numbers\n"),

    t("Dictionary keys list", "Data Structures", "easy",
      "Print a list of the keys of data in insertion order.",
      "data = {'name':'Ada','age':21,'city':'Ife'}", "['name', 'age', 'city']",
      "data = {'name': 'Ada', 'age': 21, 'city': 'Ife'}\n# Print the list of keys\n"),

    t("Count occurrences", "Data Structures", "easy",
      "Print how many times the value 3 appears in nums.",
      "nums = [3, 1, 3, 2, 3, 4]", "3",
      "nums = [3, 1, 3, 2, 3, 4]\n# Print count of 3\n"),
]


# ==========================================================================
# STRINGS
# ==========================================================================
TASKS_STR = [
    t("Reverse a string", "Strings", "easy",
      "Print word reversed.",
      "word = 'learning'", "gninrael",
      "word = 'learning'\n# Print word reversed\n"),

    t("Count vowels", "Strings", "medium",
      "Print how many vowels (a, e, i, o, u — case-insensitive) appear in text.",
      "text = 'Formative Feedback'", "7",
      "text = 'Formative Feedback'\n# Print vowel count\n"),

    t("Uppercase a string", "Strings", "easy",
      "Print text in uppercase.",
      "text = 'feedai'", "FEEDAI",
      "text = 'feedai'\n# Print text uppercase\n"),

    t("Check palindrome", "Strings", "medium",
      "Print 'yes' if word reads the same forwards and backwards, else 'no'.",
      "word = 'level'", "yes",
      "word = 'level'\n# Print yes if palindrome else no\n"),

    t("Count specific letter", "Strings", "easy",
      "Print how many times 'a' appears in text.",
      "text = 'banana'", "3",
      "text = 'banana'\n# Print count of 'a'\n"),

    t("Replace word", "Strings", "easy",
      "Replace 'world' with 'Python' in text and print the result.",
      "text = 'hello world'", "hello Python",
      "text = 'hello world'\n# Print text with 'world' replaced by 'Python'\n"),

    t("Title case", "Strings", "medium",
      "Print sentence with each word's first letter capitalized.",
      "sentence = 'feed ai for python learners'", "Feed Ai For Python Learners",
      "sentence = 'feed ai for python learners'\n# Print in title case\n"),

    t("Strip whitespace", "Strings", "easy",
      "Print text with leading and trailing whitespace removed.",
      "text = '   hello   '", "hello",
      "text = '   hello   '\n# Print stripped\n"),

    t("Substring check", "Strings", "easy",
      "Print 'yes' if 'python' is a substring of text else 'no'.",
      "text = 'i love python programming'", "yes",
      "text = 'i love python programming'\n# Print yes or no\n"),

    t("Repeat a string", "Strings", "easy",
      "Print 'ha' three times in a row.",
      "ha x 3", "hahaha",
      "# Print 'ha' three times\n"),

    t("Char at index", "Strings", "easy",
      "Print the character at index 4 of word.",
      "word = 'algorithm'", "r",
      "word = 'algorithm'\n# Print character at index 4\n"),

    t("Remove all spaces", "Strings", "easy",
      "Print text with every space removed.",
      "text = 'no more spaces here'", "nomorespaceshere",
      "text = 'no more spaces here'\n# Print without spaces\n"),

    t("Replace vowels with star", "Strings", "medium",
      "Replace every vowel (a, e, i, o, u — lower-case only) in text with '*' and print.",
      "text = 'banana'", "b*n*n*",
      "text = 'banana'\n# Print text with lowercase vowels replaced by *\n"),
]


def main():
    print("Loading tasks ...")
    all_tasks = TASKS_CLASSES + TASKS_FUNCS + TASKS_FILES + TASKS_DS + TASKS_STR

    print("\nDeleting existing seeded data ...")
    for coll in ("submissions", "feedback_records", "tasks", "categories"):
        snaps = list(db.collection(coll).stream())
        if not snaps:
            print(f"  {coll:18}: nothing to delete")
            continue
        batch = db.batch()
        for i, s in enumerate(snaps, start=1):
            batch.delete(s.reference)
            if i % 400 == 0:
                batch.commit(); batch = db.batch()
        batch.commit()
        print(f"  {coll:18}: {len(snaps)} deleted")

    print("\nResetting user counters ...")
    users = list(db.collection("users").stream())
    batch = db.batch()
    for i, s in enumerate(users, start=1):
        batch.update(s.reference, {
            "total_submissions": 0,
            "tasks_completed": 0,
            "feedback_count": 0,
        })
        if i % 400 == 0:
            batch.commit(); batch = db.batch()
    batch.commit()
    print(f"  users updated  : {len(users)}")

    print("\nSeeding categories ...")
    for name in CATEGORIES:
        db.collection("categories").document(name).set({
            "name": name,
            "created_at": firestore.SERVER_TIMESTAMP,
        })
    print(f"  categories     : {len(CATEGORIES)}")

    print(f"\nSeeding {len(all_tasks)} tasks ...")
    from collections import Counter
    counts = Counter()
    batch = db.batch()
    coll = db.collection("tasks")
    for i, task in enumerate(all_tasks, start=1):
        payload = {**task, "_seeded": True, "created_at": firestore.SERVER_TIMESTAMP}
        batch.set(coll.document(), payload)
        counts[task["category"]] += 1
        if i % 400 == 0:
            batch.commit(); batch = db.batch()
    batch.commit()

    for cat, n in sorted(counts.items()):
        print(f"  {cat:22}  {n}")
    print(f"  TOTAL                  {sum(counts.values())}")

    print("\nDONE.")


if __name__ == "__main__":
    main()
