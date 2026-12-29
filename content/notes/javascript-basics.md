> **Exam focus:** About **1 of the 100 questions** is on JavaScript basics. The papers asked **= vs == vs ===**, **square brackets for arrays**, **the for loop**, **switch**, **Math.cos uses radians**, and **types of error** (syntax error = parsing error; runtime error = exception).

## 1. Understand the topic
**JavaScript (JS)** adds **behaviour** to web pages: it reacts to clicks, checks forms and changes the page without reloading.

- Created by **Brendan Eich** at **Netscape** in **1995** (in about 10 days). First called Mocha, then LiveScript.
- The standard is **ECMAScript** (ES6 in 2015 added `let`, `const`, arrow functions).
- JavaScript is **not Java**: the two languages are unrelated.
- It is **interpreted**, **dynamically typed** (a variable can hold any type) and **case sensitive** (`Name` and `name` are different).
- It runs **in the browser** (client side) and also on servers with **Node.js**.
- Files are saved as **.js**. In a page it goes inside `<script>` ... `</script>`, or `<script src="app.js"></script>`.

## 2. Output and comments
| Statement | Shows |
| --- | --- |
| `alert("Hi")` | A pop-up message box |
| `console.log("Hi")` | Text in the browser console (for testing) |
| `document.write("Hi")` | Writes into the page |
| `prompt("Name?")` | A box that **asks** for input |
| `confirm("Sure?")` | OK / Cancel box; returns true or false |

- Comments: `// one line` and `/* many lines */`.
- Statements end with a semicolon (optional but recommended).

## 3. Variables and data types
| Keyword | Can change? | Scope |
| --- | --- | --- |
| `var` | Yes | Function (old style) |
| `let` | Yes | Block `{ }` |
| `const` | **No** (constant) | Block |

```
let age = 20;          // number
let name = "Asha";     // string
let pass = true;       // boolean
let marks = [82, 75];  // array: square brackets
let student = { name: "Asha", age: 20 };   // object: curly brackets
```

**Types:** number, string, boolean, **undefined** (declared but no value), **null** (empty on purpose), object, symbol, bigint.
- `typeof 5` gives "number"; `typeof "5"` gives "string"; `typeof null` gives "object" (a known quirk).
- Names may start with a letter, `_` or `$`, never a digit.

## 4. Operators
| Operator | Meaning | Example |
| --- | --- | --- |
| **`=`** | **Assigns** a value | `x = 5` |
| **`==`** | Equal **value** (converts types) | `5 == "5"` is true |
| **`===`** | Equal **value and type** (strict) | `5 === "5"` is false |
| `!=`, `!==` | Not equal, strictly not equal | |
| `+ - * / %` | Arithmetic; `%` gives the remainder | `10 % 3` is 1 |
| `**` | Power | `2 ** 3` is 8 |
| `++`, `--` | Add 1, subtract 1 | `i++` |
| `+=` | Add and assign | `x += 2` |
| `&&` | AND: true only if both are true | |
| `\|\|` (two vertical bars) | OR: true if either is true | |
| `!` | NOT | `!true` is false |
| `? :` | Ternary (short if-else) | `age >= 18 ? "Adult" : "Minor"` |

- `+` with a string **joins**: `"5" + 2` gives "52", but `"5" - 2` gives 3.

## 5. Decisions and loops
```
if (marks >= 33) { result = "Pass"; }
else { result = "Fail"; }

switch (day) {
  case 1: name = "Monday"; break;
  case 2: name = "Tuesday"; break;
  default: name = "Other";     // runs when no case matches
}

for (let i = 0; i < 5; i++) { }     // start; condition; step in one line
while (n > 0) { n--; }              // checks first
do { n++; } while (n < 3);          // runs at least once
```

- **`break`** leaves the loop or switch; **`continue`** skips to the next turn.
- Without `break`, a switch "falls through" into the next case.

## 6. Functions, arrays and strings
```
function add(a, b) { return a + b; }   // a, b are parameters
add(2, 3);                              // 2, 3 are arguments → 5
const square = (x) => x * x;            // arrow function
```

| Array method | Job |
| --- | --- |
| `arr.length` | Number of items (index starts at **0**) |
| `push()` / `pop()` | Add / remove at the **end** |
| `unshift()` / `shift()` | Add / remove at the **start** |
| `indexOf(x)` | Position of x (−1 if absent) |
| `join(", ")` | Array to text |
| `sort()`, `reverse()` | Reorder |

| String method | Example result |
| --- | --- |
| `"copa".toUpperCase()` | "COPA" |
| `"copa".length` | 4 |
| `"copa".charAt(0)` | "c" |
| `"a,b".split(",")` | ["a", "b"] |

**Math object:** `Math.round(4.5)` 5, `Math.floor(4.9)` 4, `Math.ceil(4.1)` 5, `Math.abs(-7)` 7, `Math.sqrt(16)` 4, `Math.max(2, 9)` 9, `Math.random()` a number from 0 up to 1. **`Math.sin`, `Math.cos`, `Math.tan` take angles in radians**, not degrees.

**Dice roll:** `Math.floor(Math.random() * 6) + 1` gives a whole number from 1 to 6.

**Date object:** `let d = new Date();` then `d.getFullYear()` (e.g. 2026), `d.getDate()` (day of month 1–31), `d.getDay()` (weekday, **0 = Sunday**), **`d.getMonth()` counts from 0** (January = 0, December = 11), `d.getHours()`.

**Number conversion:** `parseInt("42px")` 42, `parseFloat("3.5")` 3.5, `Number("7")` 7; `NaN` means "Not a Number".

**Git and GitHub (version control):** **Git** is a tool on your computer that saves versions of code; **GitHub** is a website that stores Git projects online for sharing. Common commands: `git init` (start), `git add` (stage), `git commit -m "msg"` (save a version), `git push` (upload), `git pull` (download changes), `git clone` (copy a project).

## 7. Types of error
| Error | When | Example |
| --- | --- | --- |
| **Syntax error** (also called **parsing error**) | The code breaks the language rules, so it cannot be read | A missing bracket |
| **Runtime error** (also called an **exception**) | Appears **while the program runs** | Calling a function that does not exist |
| **Logical error** | Runs but gives the wrong answer | Using + instead of * |

```
try { riskyWork(); }
catch (e) { console.log(e.message); }   // handles the exception
finally { }                              // always runs
```

## 8. Asked in past papers
- **`=`** assigns a value; **`==`** compares values after converting types; **`===`** compares value and type.
- Array items go in **square brackets [ ]**.
- The **for** loop keeps the start value, condition and step in one line.
- **switch** chooses one block from many values of one variable.
- **`Math.cos(x)`** returns the cosine of x, with x in **radians**.
- A syntax error is also called a **parsing error**; a **runtime error** is also called an **exception**.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **= vs == vs ===** | Assign vs equal value vs equal value and type |
| **let vs const** | Can change vs cannot be reassigned |
| **null vs undefined** | Empty on purpose vs no value given |
| **[ ] vs { }** | Array vs object |
| **while vs do-while** | May run zero times vs runs at least once |
| **break vs continue** | Leaves the loop vs skips one turn |
| **Syntax vs runtime error** | Cannot be parsed vs fails while running |
| **Java vs JavaScript** | Compiled, separate language vs browser scripting language |
| **push vs unshift** | Adds at the end vs at the start |

> **Trap:** `"5" + 2` is **"52"** (joined as text), but `"5" * 2` is **10**. Only `+` joins strings.

## 10. Memory aids
- **"One = sets, two == checks, three === checks strictly."**
- **"Square for a list, curly for a person"**: `[ ]` array, `{ }` object.
- **"Push and pop at the back door; shift and unshift at the front door."**
- **"Syntax = Spelling, Runtime = Running, Logic = Wrong answer."**

## 11. One-minute revision
1. JavaScript: Brendan Eich, Netscape, 1995; standard ECMAScript.
2. Case sensitive; goes in `<script>`; files end in .js.
3. let and const (ES6); const cannot be reassigned.
4. = assigns; == loose; === strict.
5. "5" + 2 = "52"; % gives the remainder.
6. for (start; condition; step); do-while runs at least once.
7. switch with case, break, default.
8. Arrays start at index 0; push/pop at the end.
9. Math.cos uses radians; Math.floor rounds down.
10. Syntax error = parsing error; runtime error = exception; try...catch.

## 12. Practice questions
**Q1 (Easy).** Which sign assigns a value to a variable?
- A) ==  B) ===  C) =  D) :=
- **Answer: C.**

**Q2 (Easy).** Which brackets hold the items of an array?
- A) ( )  B) { }  C) [ ]  D) < >
- **Answer: C.**

**Q3 (Easy).** Which keyword declares a value that cannot be reassigned?
- A) var  B) let  C) const  D) fixed
- **Answer: C.**

**Q4 (Medium).** What is the result of `5 === "5"`?
- A) true  B) false  C) 5  D) Error
- **Answer: B.** The types differ: number and string.

**Q5 (Medium).** Which loop keeps the start value, condition and step in one line?
- A) while  B) do-while  C) for  D) switch
- **Answer: C.**

**Q6 (Medium).** Which statement picks one block from many possible values of one variable?
- A) if  B) switch  C) for  D) try
- **Answer: B.**

**Q7 (Medium).** What does `"5" + 2` give?
- A) 7  B) "52"  C) 3  D) NaN
- **Answer: B.**

**Q8 (Medium).** In what unit does `Math.cos(x)` take x?
- A) Degrees  B) Radians  C) Gradians  D) Percent
- **Answer: B.**

**Q9 (Hard).** What is another name for a syntax error in JavaScript?
- A) Logical error  B) Parsing error  C) Exception  D) Overflow
- **Answer: B.**

**Q10 (Hard).** An error that appears while the program runs, such as calling a missing function, is a:
- A) Syntax error  B) Runtime error (exception)  C) Compile error  D) Logical error
- **Answer: B.** try...catch can handle it.

## Sources
- MDN JavaScript guide: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide
- MDN equality comparisons: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Equality_comparisons_and_sameness
- DGT COPA CTS 3.0 (JavaScript module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
