## Concept explanation
**Python** is a high-level, interpreted language created by **Guido van Rossum** and first released in **1991**. Blocks are shown by **indentation**, not braces.

```
name = input("Name: ")
print("Hello", name)
```

## Important definitions
- **Interpreter**: runs code without a separate compile step by the user.
- **Variable**: a name bound to a value; no type declaration.
- **Casting**: converting a type, such as `int("5")`.
- **IDLE**: the editor that comes with Python.

## Important facts for the exam
| Type | Example | Changeable |
| --- | --- | --- |
| int, float, bool | 5, 2.5, True | no |
| str | "abc" | no |
| list | [1, 2] | yes |
| tuple | (1, 2) | no |
| set | {1, 2} | yes |
| dict | {"a": 1} | yes |

- Comments start with `#`. Source files end in `.py`.
- `input()` always returns a **string**.

## Comparisons and differences
| Operator | Meaning | Example |
| --- | --- | --- |
| / | true division | 7/2 = 3.5 |
| // | floor division | 7//2 = 3 |
| % | remainder | 7%2 = 1 |
| ** | power | 2**3 = 8 |

| == | is |
| --- | --- |
| Same value | Same object |

## Practical example
```
s = "COMPUTER"
print(s[0], s[-1], s[0:4], len(s))
```
Output: `C R COMP 8`

## Important exam points
- Indexing starts at 0; negative indexes count from the end.
- A slice stops **before** the end index.
- `{}` makes an empty dictionary; `set()` an empty set.
- Python is **case-sensitive**.

## Commonly confused
- **List vs tuple**: changeable versus fixed.
- **= vs ==**: assign versus compare.
- **"5" + "2"** gives "52"; `"5" * 3` gives "555".

## Quick revision
1. Created by Guido van Rossum.
2. Indentation defines blocks.
3. input() returns str.
4. // floors the result.
5. Tuples cannot change.

## Practice questions
**Q1 (Easy).** Which of these cannot be changed after creation?
- A) dict  B) set  C) tuple  D) list
- **Answer: C.**

**Q2 (Easy).** After `x = input()` the user types 5. What is `x * 3`?
- A) 8  B) "555"  C) an error  D) 15
- **Answer: B.** input() returns a string.

**Q3 (Medium).** What is the value of `17 // 5`?
- A) 2  B) 4  C) 3.4  D) 3
- **Answer: D.**

**Q4 (Medium).** If `s = "PYTHON"`, then `s[1:4]` is:
- A) "YTH"  B) "YTHO"  C) "THO"  D) "PYT"
- **Answer: A.**

**Q5 (Medium).** What is `10 % 3 + 2 * 3 ** 2`?
- A) 37  B) 81  C) 27  D) 19
- **Answer: D.** Power first, then multiply and remainder.

**Q6 (Hard).** What is the value of `-7 // 2`?
- A) -3.5  B) -4  C) -3  D) 3
- **Answer: B.** Floor division rounds down.

## Sources
- DGT COPA CTS 3.0, pages 34-35 (topic scope): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Python tutorial: https://docs.python.org/3/tutorial/
