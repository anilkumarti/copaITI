> **Exam focus:** About **1 of the 100 questions** is on Python control flow and functions. Expect **what a loop prints**, **`range()`**, **`break` vs `continue` vs `pass`**, **`def` and `return`**, **default arguments**, **`try`/`except`** and **modules (`import`)**.

## 1. Understand the topic
**Control flow** decides which lines run and how many times. Python uses a **colon (:)** at the end of the header line and **indentation** for the block.

```
if condition:        ← colon
    statement        ← indented block (4 spaces)
statement            ← back outside the block
```

## 2. Decisions: if, elif, else
```
marks = 72
if marks >= 75:
    grade = "A"
elif marks >= 60:     # "else if" is written elif
    grade = "B"
else:
    grade = "C"
# grade is "B"
```

- Short form (conditional expression): `result = "Pass" if marks >= 33 else "Fail"`.
- **match-case** (Python 3.10+) works like switch in other languages.
- Python has **no switch** statement and **no do-while** loop.

## 3. Loops
**for loop** goes over a sequence:
```
for i in range(5):        # 0 1 2 3 4
for i in range(2, 6):     # 2 3 4 5
for i in range(1, 10, 3): # 1 4 7
for i in range(5, 0, -1): # 5 4 3 2 1
for ch in "abc":          # a b c
for x in [10, 20]:        # 10 20
```

| `range()` | Gives |
| --- | --- |
| `range(stop)` | 0 up to stop − 1 |
| `range(start, stop)` | start up to stop − 1 (**stop is excluded**) |
| `range(start, stop, step)` | jumps by step; negative step counts down |

**while loop** repeats while a condition is true:
```
n = 1
while n <= 3:
    print(n)     # 1 2 3
    n += 1       # without this the loop never ends (infinite loop)
```

**Jump statements**
| Statement | Effect |
| --- | --- |
| **`break`** | **Leaves** the loop at once |
| **`continue`** | **Skips the rest of this turn** and goes to the next |
| **`pass`** | **Does nothing**; a placeholder where a statement is required |
| `else` on a loop | Runs when the loop ends **without** `break` |

```
for i in range(1, 6):
    if i == 3: continue
    if i == 5: break
    print(i)          # prints 1 2 4
```

## 4. Functions
```
def add(a, b=10):          # def + name + parameters; b has a default value
    """Return the sum."""   # docstring
    return a + b

add(5)        → 15     # b uses its default
add(5, 2)     → 7      # positional arguments
add(b=1, a=2) → 3      # keyword arguments
```

| Term | Meaning |
| --- | --- |
| **def** | Keyword that defines a function |
| **Parameter** | Name in the definition (`a`, `b`) |
| **Argument** | Value passed in the call (`5`, `2`) |
| **return** | Sends a value back; a function without return gives **None** |
| **Default argument** | Used when no value is passed; must come **after** the others |
| `*args` / `**kwargs` | Any number of positional / keyword arguments |
| **lambda** | Small one-line nameless function: `square = lambda x: x * x` |
| **Local / global** | Made inside a function vs outside; `global` keyword changes a global inside a function |
| **Recursion** | A function that calls itself (factorial) |

**Built-in functions:** `print()`, `input()`, `len()`, `type()`, `int()`, `range()`, `sum()`, `max()`, `min()`, `abs()`, `round()`, `sorted()`.

## 5. Modules and files
```
import math
math.sqrt(16)       → 4.0
math.pi             → 3.141592...
from random import randint
randint(1, 6)       → a number from 1 to 6 (both included)
```
- A **module** is a .py file; a **package** is a folder of modules. **pip** installs packages (`pip install numpy`).
- Common: `math`, `random`, `datetime`, `os`, `sys`; data science: **NumPy**, **pandas**, **Matplotlib**.

**Files**
```
with open("data.txt", "r") as f:   # "r" read, "w" write (overwrites), "a" append
    text = f.read()                # with closes the file by itself
```

## 6. Handling errors
```
try:
    x = int(input("Number: "))
    print(10 / x)
except ZeroDivisionError:
    print("Cannot divide by zero")
except ValueError:
    print("Not a number")
else:
    print("No error")     # runs only if no exception
finally:
    print("Always runs")
```
- **`raise`** throws an exception yourself.

## 7. Asked in past papers
- No Python control-flow question has been asked yet; these are the usual Class 11-12 level question types.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **break vs continue vs pass** | Leave the loop vs skip one turn vs do nothing |
| **for vs while** | Over a sequence, known count vs while a condition holds |
| **range(5) vs range(1, 5)** | 0-4 vs 1-4 |
| **Parameter vs argument** | In the definition vs in the call |
| **return vs print** | Gives a value back vs only shows it |
| **except vs finally** | Runs on an error vs always runs |
| **"w" vs "a" file mode** | Overwrites vs adds at the end |
| **import math vs from math import sqrt** | Use `math.sqrt` vs use `sqrt` directly |

> **Trap:** `range(1, 5)` stops at **4**. The stop value is never included.

## 9. Memory aids
- **"Break = exit, Continue = next, Pass = nothing."**
- **"range stops one short."**
- **"Colon then indent."**
- **"Try it, Except trouble, Else good, Finally always."**

## 10. One-minute revision
1. if, elif, else; colon and indentation.
2. No switch (use match-case in 3.10+) and no do-while.
3. range(start, stop, step); stop excluded.
4. while needs a changing condition, or it loops forever.
5. break leaves; continue skips; pass does nothing.
6. def name(parameters): ... return value.
7. Default arguments come last; no return gives None.
8. lambda = one-line function.
9. import math; pip installs packages.
10. try, except, else, finally; raise throws an error.

## 11. Practice questions
**Q1 (Easy).** Which keyword defines a function in Python?
- A) function  B) def  C) func  D) define
- **Answer: B.**

**Q2 (Easy).** What does `range(5)` give?
- A) 1 to 5  B) 0 to 5  C) 0 to 4  D) 1 to 4
- **Answer: C.**

**Q3 (Easy).** Which keyword is Python's "else if"?
- A) elseif  B) elif  C) else if  D) ef
- **Answer: B.**

**Q4 (Medium).** Which statement skips the rest of the current loop turn?
- A) break  B) continue  C) pass  D) return
- **Answer: B.**

**Q5 (Medium).** What does `list(range(2, 10, 3))` give?
- A) [2, 5, 8]  B) [2, 5, 8, 11]  C) [3, 6, 9]  D) [2, 4, 6, 8]
- **Answer: A.**

**Q6 (Medium).** What does a function return if it has no return statement?
- A) 0  B) None  C) False  D) An error
- **Answer: B.**

**Q7 (Medium).** Which statement is a placeholder that does nothing?
- A) pass  B) break  C) continue  D) skip
- **Answer: A.**

**Q8 (Medium).** In `try ... except ... finally`, which block always runs?
- A) try  B) except  C) else  D) finally
- **Answer: D.**

**Q9 (Hard).** What does this print? `for i in range(1, 6):` then `if i == 3: continue`, `if i == 5: break`, `print(i)`
- A) 1 2 3 4  B) 1 2 4  C) 1 2 4 5  D) 1 2
- **Answer: B.**

**Q10 (Hard).** For `def add(a, b=10): return a + b`, what is `add(5)`?
- A) 5  B) 10  C) 15  D) Error
- **Answer: C.** b takes its default value 10.

## Sources
- The Python Tutorial, control flow: https://docs.python.org/3/tutorial/controlflow.html
- The Python Tutorial, errors and exceptions: https://docs.python.org/3/tutorial/errors.html
- DGT COPA CTS 3.0 (Python module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
