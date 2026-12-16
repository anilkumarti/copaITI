## Concept explanation
**JavaScript** is a scripting language that makes web pages interactive. It runs in the browser and also on servers (Node.js). It was created by **Brendan Eich in 1995**. It is **not** Java.

```
<script>
  let name = "Asha";
  console.log("Hello " + name);
</script>
```

## Important definitions
- **Variable**: named storage, declared with `var`, `let` or `const`.
- **Function**: reusable block of code.
- **Array**: ordered list, index starts at **0**.
- **Object**: collection of key and value pairs.
- **Dynamic typing**: a variable's type can change.

## Important facts for the exam
| Declaration | Scope | Reassign |
| --- | --- | --- |
| var | function | yes |
| let | block | yes |
| const | block | no |

- Primitive types: number, string, boolean, undefined, null, bigint, symbol.
- `typeof null` returns `"object"`; `typeof []` returns `"object"`.
- **Pop-ups**: `alert()` shows a message, `confirm()` returns true or false, `prompt()` returns typed text or null.
- Array methods: `push` / `pop` (end), `unshift` / `shift` (start), `length`.

## Comparisons and differences
| `==` | `===` |
| --- | --- |
| Converts types first | Type and value must match |
| `5 == "5"` is true | `5 === "5"` is false |

## Practical example
```
let marks = [40, 75, 28];
for (let i = 0; i < marks.length; i++) {
  if (marks[i] >= 33) console.log("Pass");
  else console.log("Fail");
}
```
Output: Pass, Pass, Fail.

## Important exam points
- `"5" + 2` is `"52"`, but `"5" - 2` is `3`.
- `NaN` means "not a number" and is not equal to itself.
- `parseInt("42px")` gives 42.
- Errors are handled with `try`, `catch`, `finally`.
- `Math.floor`, `Math.ceil`, `Math.round`, `Math.random`.
- `new Date().getMonth()` counts from **0**.

## Commonly confused
- **undefined vs null**: not yet assigned versus deliberately empty.
- **= vs ==**: assignment versus comparison.
- **while vs do...while**: the second runs at least once.

## Quick revision
1. JavaScript is not Java.
2. const cannot be reassigned.
3. Arrays start at index 0.
4. Use === for strict comparison.
5. + joins strings.
6. confirm() returns a boolean.
7. try and catch handle errors.

## Practice questions
**Q1 (Easy).** Which declares a value that cannot be reassigned?
- A) var  B) let  C) const  D) static
- **Answer: C.**

**Q2 (Medium).** `"10" + 5` evaluates to:
- A) "105"  B) 15  C) "15"  D) an error
- **Answer: A.**

**Q3 (Medium).** For `let a = [1,2,3]; a.push(4); a.shift();` the array is:
- A) [1,2,3]  B) [2,3,4]  C) [1,2,4]  D) [4,1,2,3]
- **Answer: B.**

**Q4 (Easy).** Which box returns what the user types?
- A) alert  B) confirm  C) console  D) prompt
- **Answer: D.**

**Q5 (Medium).** `typeof undefined` returns:
- A) "null"  B) "object"  C) "undefined"  D) "empty"
- **Answer: C.**

**Q6 (Hard).** `for (let i=0;i<3;i++){} console.log(typeof i);` prints:
- A) "number"  B) "undefined"  C) "3"  D) "object"
- **Answer: B.** `i` exists only inside the loop.

## Sources
- DGT COPA CTS 3.0, pages 32-33: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN JavaScript guide: https://developer.mozilla.org/docs/Web/JavaScript/Guide
