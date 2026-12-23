> **Exam focus:** About **1 of the 100 questions** is on Python basics. Expect **who made Python**, **valid variable names**, **data types and `type()`**, operators (`//`, `%` and the power sign), **lists vs tuples vs dictionaries**, and **what a short line of code prints**.

## 1. Understand the topic
**Python** is a **high-level, interpreted, general-purpose** language known for simple, readable code.

- Created by **Guido van Rossum**; first released in **1991**. Named after the comedy show *Monty Python's Flying Circus*, not the snake.
- **Interpreted**: runs line by line (the interpreter is **CPython**). Files end in **.py**.
- **Dynamically typed**: no need to declare types; `x = 5` makes an int.
- **Indentation** (usually 4 spaces) marks blocks instead of curly brackets. Wrong indentation gives an **IndentationError**.
- **Case sensitive**: `Name` and `name` are different.
- Python 3 is current; Python 2 ended in 2020.
- Used for data science, AI, web (Django, Flask), automation and scripting.
- The interactive prompt is **`>>>`** (IDLE comes with Python).

## 2. Variables and names
- Rules: letters, digits and underscore; **cannot start with a digit**; no spaces or hyphens; cannot be a **keyword**.
- Valid: `total_marks`, `_count`, `marks2`. Invalid: `2marks`, `total-marks`, `total marks`, `class`.
- **Keywords** (35 in Python 3): `if`, `else`, `elif`, `for`, `while`, `def`, `return`, `class`, `import`, `True`, `False`, `None`, `and`, `or`, `not`, `in`, `is`, `lambda`, `try`, `except`, `pass`, `break`, `continue`...
- Many at once: `a, b = 5, 10`. Swap: `a, b = b, a`.
- Comments start with **`#`**. Triple quotes `""" """` make a **docstring** or multi-line string.

## 3. Data types
| Type | Example | `type()` shows |
| --- | --- | --- |
| Integer | `25` | `<class 'int'>` |
| Float | `3.14` | `float` |
| Complex | `2 + 3j` | `complex` |
| String | `"COPA"` or `'COPA'` | `str` |
| Boolean | `True`, `False` (capital T and F) | `bool` |
| **List** | `[1, 2, 3]` | `list` (**mutable**: can change) |
| **Tuple** | `(1, 2, 3)` | `tuple` (**immutable**: cannot change) |
| **Set** | `{1, 2, 3}` | `set` (no repeats, no order) |
| **Dictionary** | `{"name": "Asha", "age": 20}` | `dict` (**key : value** pairs) |
| None | `None` | `NoneType` |

- Conversion: `int("5")` → 5, `float(3)` → 3.0, `str(10)` → "10", `list("ab")` → ['a', 'b'].
- `len("COPA")` → 4.

## 4. Operators
| Operator | Meaning | Example → result |
| --- | --- | --- |
| `+ - *` | Add, subtract, multiply | `7 * 2` → 14 |
| `/` | Division, **always a float** | `7 / 2` → 3.5 |
| **`//`** | **Floor division** (whole part) | `7 // 2` → 3 |
| **`%`** | **Modulus** (remainder) | `7 % 2` → 1 |
| `**` (two stars) | **Power** | `2 ** 3` → 8 |
| `== != > < >= <=` | Comparison | `5 == 5` → True |
| `and or not` | Logical (words, not symbols) | `True and False` → False |
| `in`, `not in` | Membership | `"a" in "cat"` → True |
| `is` | Same object | |
| `+=`, `-=` | Update | `x += 1` |

- Order: `**` first, then `* / // %`, then `+ -`. So `2 + 3 * 2 ** 2` = 2 + 3 × 4 = **14**.
- Python has **no `++`** operator; write `x += 1`.

## 5. Input and output
```
name = input("Your name: ")    # input() always returns a string
age = int(input("Age: "))      # convert to a number
print("Hello", name)           # Hello Asha  (space between items)
print("A", "B", sep="-")       # A-B
print("No new line", end="")
print(f"{name} is {age}")      # f-string
```

## 6. Strings, lists and dictionaries
**Strings** are **immutable** and indexed from **0**; negative index counts from the end.
```
s = "PYTHON"
s[0]     → 'P'      s[-1]   → 'N'
s[0:3]   → 'PYT'    (slice: start included, end excluded)
s[::-1]  → 'NOHTYP' (reversed)
s.lower(), s.upper(), s.replace("P", "J"), s.split(","), s.strip()
"ab" * 3 → 'ababab'     "ab" + "cd" → 'abcd'
```

**Lists**
```
marks = [82, 75, 91]
marks.append(60)       # add at the end  → [82, 75, 91, 60]
marks.insert(0, 50)    # add at position 0
marks.remove(75)       # remove by value
marks.pop()            # remove and return the last item
marks.sort()           # sort in place
len(marks), max(marks), min(marks), sum(marks)
```

**Dictionaries**
```
d = {"name": "Asha", "age": 20}
d["name"]       → 'Asha'
d["city"] = "Indore"      # add a key
d.keys(), d.values(), d.items(), d.get("age")
```
Keys must be unique and immutable.

## 7. Errors
| Error | Cause |
| --- | --- |
| **SyntaxError** | Breaks the language rules (missing colon or bracket) |
| **IndentationError** | Wrong spaces at the start of a line |
| **NameError** | Using a variable that was never made |
| **TypeError** | Wrong type, e.g. `"5" + 2` |
| **ValueError** | Right type, wrong value, e.g. `int("abc")` |
| **ZeroDivisionError** | Dividing by 0 |
| **IndexError** | List index out of range |
| KeyError | Missing dictionary key |

## 8. Asked in past papers
- No Python-only question has been asked yet. The C/Java question on **valid variable names** (`total_marks` is valid; no digit at the start, no space or hyphen) follows the same rules in Python.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **List vs tuple** | `[ ]`, mutable vs `( )`, immutable |
| **Dictionary vs set** | Key : value pairs vs unique values only |
| **/ vs //** | 7 / 2 = 3.5 vs 7 // 2 = 3 |
| **% vs //** | Remainder vs whole quotient |
| **`=` vs `==`** | Assigns vs compares |
| **append vs insert** | At the end vs at a given position |
| **remove vs pop** | By value vs by position (last by default) |
| **SyntaxError vs runtime errors** | Before running vs while running |
| **Python vs Java** | Interpreted, indentation, dynamic types vs compiled to bytecode, braces, declared types |

> **Trap:** `input()` always returns a **string**. `input() + 5` gives a TypeError; use `int(input())`.

## 10. Memory aids
- **"Guido, 1991, Monty Python."**
- **"List can be Lengthened (mutable); Tuple is Tied (immutable)."**
- **"Double slash drops the decimal; percent keeps the remainder."**
- **"Index starts at zero, slice stops before the end."**

## 11. One-minute revision
1. Python: Guido van Rossum, 1991; interpreted; .py files.
2. Indentation marks blocks; case sensitive; # for comments.
3. Names: no digit at the start, no spaces, not a keyword.
4. Types: int, float, str, bool, list, tuple, set, dict, None.
5. / float division; // floor division; % remainder; `**` power.
6. input() returns a string.
7. Strings and tuples are immutable; lists and dicts are mutable.
8. s[0] first; s[-1] last; s[::-1] reverse.
9. append, insert, remove, pop, sort for lists.
10. Errors: Syntax, Indentation, Name, Type, Value, ZeroDivision, Index.

## 12. Practice questions
**Q1 (Easy).** Who created Python?
- A) Dennis Ritchie  B) Guido van Rossum  C) James Gosling  D) Bjarne Stroustrup
- **Answer: B.**

**Q2 (Easy).** Which symbol starts a comment in Python?
- A) //  B) #  C) /*  D) --
- **Answer: B.**

**Q3 (Easy).** Which is a valid variable name?
- A) 2marks  B) total-marks  C) total_marks  D) class
- **Answer: C.**

**Q4 (Medium).** What does `7 // 2` give?
- A) 3.5  B) 3  C) 1  D) 4
- **Answer: B.**

**Q5 (Medium).** What does `2 ** 3` give?
- A) 6  B) 8  C) 9  D) 5
- **Answer: B.**

**Q6 (Medium).** Which data type cannot be changed after it is made?
- A) List  B) Dictionary  C) Tuple  D) Set
- **Answer: C.**

**Q7 (Medium).** What does `"PYTHON"[-1]` give?
- A) 'P'  B) 'N'  C) 'O'  D) Error
- **Answer: B.**

**Q8 (Medium).** What type of value does `input()` return?
- A) int  B) float  C) str  D) bool
- **Answer: C.**

**Q9 (Hard).** What is the value of `2 + 3 * 2 ** 2`?
- A) 20  B) 14  C) 36  D) 100
- **Answer: B.** Power first (4), then 3 × 4 = 12, then + 2.

**Q10 (Hard).** `int("abc")` raises which error?
- A) TypeError  B) ValueError  C) NameError  D) SyntaxError
- **Answer: B.**

## Sources
- The Python Tutorial: https://docs.python.org/3/tutorial/
- Python keywords: https://docs.python.org/3/reference/lexical_analysis.html#keywords
- DGT COPA CTS 3.0 (Python module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
