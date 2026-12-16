## Concept explanation
**Control flow** decides which lines run and how often. **Functions** package code for reuse.

```
condition ? -> yes: block A
            -> no : block B
```

## Important definitions
- **Iteration**: one pass of a loop.
- **Parameter**: name in the function definition. **Argument**: value passed.
- **Module**: a `.py` file of reusable code.
- **Docstring**: a string that documents a function.

## Important facts for the exam
| Statement | Use |
| --- | --- |
| if / elif / else | Choose a branch |
| for | Loop over a sequence |
| while | Loop while true |
| break | Leave the loop |
| continue | Skip to the next pass |
| pass | Do nothing |
| return | Send back a value |

- `range(5)` gives 0 to 4; `range(2,10,3)` gives 2, 5, 8.
- A function without `return` returns **None**.
- File modes: `r` read, `w` write (erases), `a` append, `x` create new, `b` binary.

## Comparisons and differences
| for | while |
| --- | --- |
| Known sequence | Unknown number of passes |

| *args | **kwargs |
| --- | --- |
| Extra positional values as a tuple | Extra named values as a dict |

## Practical example
```
def grade(m, pass_mark=33):
    return "Pass" if m >= pass_mark else "Fail"

for m in [20, 50]:
    print(grade(m))

squares = [x*x for x in range(4)]
print(squares)
```
Output: `Fail`, `Pass`, `[0, 1, 4, 9]`

## Important exam points
- A loop's `else` runs only if the loop was **not** ended by break.
- `with open(...)` closes the file automatically.
- `import math` then `math.sqrt(16)` gives 4.0.
- Errors are handled with `try` and `except`.

## Commonly confused
- **break vs continue**: stop the loop versus skip one pass.
- **print vs return**: show versus give back a value.

## Quick revision
1. elif means else if.
2. range excludes the end.
3. def defines a function.
4. w mode overwrites.
5. No return gives None.

## Practice questions
**Q1 (Easy).** Which keyword defines a function?
- A) function  B) func  C) lambda only  D) def
- **Answer: D.**

**Q2 (Easy).** Which statement leaves a loop at once?
- A) pass  B) return outside a function  C) continue  D) break
- **Answer: D.**

**Q3 (Medium).** How many times does `for i in range(3, 12, 3)` run?
- A) 12  B) 3  C) 9  D) 4
- **Answer: B.** The values are 3, 6 and 9.

**Q4 (Medium).** A function that has no return statement returns:
- A) None  B) False  C) ""  D) 0
- **Answer: A.**

**Q5 (Medium).** Which file mode adds data at the end without erasing?
- A) w  B) x  C) a  D) r
- **Answer: C.**

**Q6 (Hard).** What is `[x for x in range(6) if x % 2]`?
- A) [1, 3, 5]  B) [0, 2, 4]  C) [2, 4, 6]  D) [1, 2, 3, 4, 5]
- **Answer: A.** A remainder of 1 counts as true.

## Sources
- DGT COPA CTS 3.0, pages 34-35 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Python control flow: https://docs.python.org/3/tutorial/controlflow.html
