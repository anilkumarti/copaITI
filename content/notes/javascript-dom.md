## Concept explanation
The **DOM** (Document Object Model) is the browser's tree of the page. JavaScript reads and changes this tree, so the page updates without reloading.

```
 document
   └── html
        ├── head ── title
        └── body
             ├── h1
             └── button
```

## Important definitions
- **Node**: any item in the tree. **Element**: a node made from a tag.
- **Event**: something that happens, such as a click or key press.
- **Event handler / listener**: code run when the event happens.
- **Bubbling**: an event travels from the target up to its parents.

## Important facts for the exam
| Method | Returns |
| --- | --- |
| getElementById | One element |
| getElementsByClassName | Live collection |
| getElementsByTagName | Live collection |
| querySelector | First match of a CSS selector |
| querySelectorAll | All matches (static list) |

| Task | Code |
| --- | --- |
| Change text | `el.textContent = "Hi"` |
| Change HTML | `el.innerHTML = "<b>Hi</b>"` |
| Change style | `el.style.color = "red"` |
| Add class | `el.classList.add("on")` |
| Create and add | `createElement`, `appendChild` |
| Remove | `el.remove()` |

- Common events: `onclick`, `onchange`, `onmouseover`, `onkeydown`, `onsubmit`, `onload`.
- `setTimeout` runs once after a delay; `setInterval` repeats.

## Comparisons and differences
| textContent | innerHTML |
| --- | --- |
| Plain text | Parses HTML |
| Safe with user input | Risk of script injection (XSS) |

## Practical example
```
<p id="msg">Not clicked</p>
<button id="btn">Click</button>
<script>
  document.getElementById("btn").addEventListener("click", function () {
    document.getElementById("msg").textContent = "Clicked";
  });
</script>
```

## Important exam points
- `event.preventDefault()` stops the default action, such as form submission.
- `event.target` is the element where the event started.
- Times are in **milliseconds**.
- The script must run after the element exists.

## Commonly confused
- **window vs document**: the browser window versus the page in it.
- **getElementById**: no `#` in the argument. `querySelector` needs `#`.
- **id vs class lookup**: one element versus many.

## Quick revision
1. DOM is a tree of the page.
2. getElementById returns one element.
3. querySelector takes CSS selectors.
4. addEventListener attaches handlers.
5. textContent is safer than innerHTML.
6. preventDefault stops default behaviour.
7. 1000 ms is one second.

## Practice questions
**Q1 (Easy).** Which gets the element with id "total"?
- A) getElementById("#total")  B) getElementById("total")  C) getId("total")  D) querySelector("total")
- **Answer: B.**

**Q2 (Medium).** `querySelector(".item")` returns:
- A) every item  B) a number  C) the first matching element  D) the last match
- **Answer: C.**

**Q3 (Medium).** Which runs code every 2 seconds?
- A) setInterval(f, 2000)  B) setTimeout(f, 2000)  C) setInterval(f, 2)  D) wait(2)
- **Answer: A.**

**Q4 (Medium).** To show text typed by a user safely, set:
- A) innerHTML  B) outerHTML  C) document.write  D) textContent
- **Answer: D.**

**Q5 (Easy).** Which event fires when a button is pressed with the mouse?
- A) onload  B) onclick  C) onchange  D) onsubmit
- **Answer: B.**

**Q6 (Hard).** Clicking a button inside a div also runs the div's click listener because of:
- A) hoisting  B) closure  C) bubbling  D) casting
- **Answer: C.**

## Sources
- DGT COPA CTS 3.0, pages 32-33: https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- MDN DOM reference: https://developer.mozilla.org/docs/Web/API/Document_Object_Model
