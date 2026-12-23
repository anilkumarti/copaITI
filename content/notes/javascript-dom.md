> **Exam focus:** About **1 of the 100 questions** is on the DOM and events. The papers asked **which event runs code after the page has loaded (onload)**. Also learn **getElementById**, **innerHTML**, the common **mouse and form events**, and the **window** and **document** objects.

## 1. Understand the topic
The **DOM** (**Document Object Model**) is the browser's model of a web page as a **tree of objects**. JavaScript reads and changes this tree to change the page without reloading it.

```
 window                      ← the browser tab (top object)
 └── document                ← the page
     └── <html>              ← root element
         ├── <head>
         │   └── <title>
         └── <body>
             ├── <h1>
             └── <p id="msg">   ← element node; its text is a text node
```

- Each tag is an **element node**; text is a **text node**; attributes are **attribute nodes**.
- Nodes have a **parent**, **children** and **siblings**.
- The DOM is a **W3C** standard.

## 2. BOM: window, location, history
The **BOM** (Browser Object Model) covers the browser itself.

| Object | Example | Job |
| --- | --- | --- |
| `window` | `window.alert("Hi")` | Top object; `alert`, `setTimeout` belong to it |
| `document` | `document.title` | The page |
| `location` | `location.href = "a.html"` | Current address; set it to go to another page |
| `history` | `history.back()` | Go back like the Back button |
| `navigator` | `navigator.userAgent` | Information about the browser |
| `screen` | `screen.width` | Screen size |

**Timers:** `setTimeout(fn, 2000)` runs once after **2 seconds** (time in **milliseconds**); `setInterval(fn, 1000)` repeats every second; `clearInterval()` stops it.

## 3. Finding elements
| Method | Returns |
| --- | --- |
| **`document.getElementById("msg")`** | The **one** element with that id |
| `document.getElementsByClassName("note")` | All elements with that class (a collection) |
| `document.getElementsByTagName("p")` | All `<p>` elements |
| `document.getElementsByName("city")` | Elements with that name attribute |
| **`document.querySelector(".note")`** | The **first** match of a CSS selector |
| `document.querySelectorAll("p")` | **All** matches of a CSS selector |

## 4. Changing elements
| Code | Effect |
| --- | --- |
| `el.innerHTML = "<b>Hi</b>"` | Sets the HTML inside (tags work) |
| `el.innerText` / `el.textContent = "Hi"` | Sets plain text only |
| `el.style.color = "red"` | Changes one CSS property (camelCase: `backgroundColor`) |
| `el.setAttribute("src", "b.jpg")` | Changes an attribute |
| `el.getAttribute("href")` | Reads an attribute |
| `el.classList.add("active")` | Adds a class (`remove`, `toggle` also exist) |
| `input.value` | Text typed in a form box |

**Adding and removing:**
```
let p = document.createElement("p");   // make a new element
p.textContent = "New line";
document.body.appendChild(p);          // put it in the page
p.remove();                            // take it out
```

## 5. Events
An **event** is something that happens: a click, a key press, a page finishing loading. An **event handler** is the code that runs.

| Event | Fires when |
| --- | --- |
| **`onload`** | The **whole page** (with images) has finished loading |
| **`onclick`** | An element is clicked |
| `ondblclick` | Double-clicked |
| `onmouseover` / `onmouseout` | Pointer moves onto / off an element |
| `onkeydown` / `onkeyup` | A key is pressed / released |
| **`onchange`** | A form field's value changes (after leaving it, or a select choice) |
| `oninput` | Every time the text changes |
| **`onsubmit`** | A form is submitted |
| `onfocus` / `onblur` | A field gets / loses focus |
| `onresize`, `onscroll` | The window is resized / scrolled |
| `onunload` | The page is being left |

**Three ways to attach a handler**
```
<body onload="start()">                          // 1. HTML attribute
btn.onclick = function () { };                   // 2. property
btn.addEventListener("click", sayHi);           // 3. listener (best: allows many)
```

- In `addEventListener`, the event name has **no "on"**: `"click"`, not `"onclick"`.
- `event.preventDefault()` stops the default action, for example a form submitting when a check fails.
- **DOMContentLoaded** fires when the HTML is ready, before images; **load** waits for everything.

## 6. Form check example
```
<form onsubmit="return check()">
  <input id="age">
</form>
<script>
function check() {
  let a = document.getElementById("age").value;
  if (a === "") { alert("Enter your age"); return false; }  // false stops submit
  return true;
}
</script>
```

## 7. Asked in past papers
- The **`onload`** event runs code after the whole page has loaded: `<body onload="start()">` calls start() when loading is complete.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **innerHTML vs innerText** | Reads tags as HTML vs plain text only |
| **getElementById vs querySelectorAll** | One element by id vs all matches of a selector |
| **querySelector vs querySelectorAll** | First match vs all matches |
| **onload vs onclick** | Page finished loading vs element clicked |
| **onchange vs oninput** | After the value is changed vs on every keystroke |
| **onmouseover vs onmouseout** | Pointer enters vs leaves |
| **setTimeout vs setInterval** | Once vs repeatedly |
| **window vs document** | Browser tab vs the page inside it |
| **DOM vs BOM** | The page's elements vs the browser's objects |

> **Trap:** `getElementById` has **Element** singular (one id = one element); `getElementsByClassName` and `getElementsByTagName` have **Elements** plural.

## 9. Memory aids
- **"DOM = Document as a family tree"**: parent, children, siblings.
- **"ById = one, ByClass and ByTag = many."**
- **"onLOAD = page Loaded, onCLICK = Clicked, onSUBMIT = Sent."**
- **"Timeout once, Interval again and again."**
- Milliseconds: **1000 ms = 1 second**.

## 10. One-minute revision
1. DOM = Document Object Model: the page as a tree of nodes.
2. window is the top object; document is the page.
3. getElementById returns one element; querySelectorAll returns all matches.
4. innerHTML sets HTML; textContent sets plain text.
5. el.style.backgroundColor uses camelCase.
6. createElement and appendChild add elements.
7. onload: page fully loaded; onclick: clicked; onsubmit: form sent.
8. addEventListener("click", fn): no "on" prefix.
9. setTimeout once; setInterval repeats; times in milliseconds.
10. return false (or preventDefault) stops a form from submitting.

## 11. Practice questions
**Q1 (Easy).** What does DOM stand for?
- A) Data Object Model  B) Document Object Model  C) Digital Output Method  D) Document Order Map
- **Answer: B.**

**Q2 (Easy).** Which event runs code after the whole page has loaded?
- A) onclick  B) onload  C) onchange  D) onsubmit
- **Answer: B.**

**Q3 (Easy).** Which method returns the one element with a given id?
- A) getElementsByName  B) getElementById  C) getElementsByTagName  D) querySelectorAll
- **Answer: B.**

**Q4 (Medium).** Which property sets the HTML inside an element?
- A) innerHTML  B) value  C) src  D) title
- **Answer: A.**

**Q5 (Medium).** Which event fires when the pointer moves onto an element?
- A) onmouseout  B) onmouseover  C) onfocus  D) onkeydown
- **Answer: B.**

**Q6 (Medium).** `setTimeout(show, 3000)` runs show():
- A) Every 3 seconds  B) Once, after 3 seconds  C) After 3000 seconds  D) Immediately
- **Answer: B.** The time is in milliseconds.

**Q7 (Medium).** Which is the top object of the browser in JavaScript?
- A) document  B) window  C) body  D) screen
- **Answer: B.**

**Q8 (Medium).** Which event fires when a form is sent?
- A) onsend  B) onsubmit  C) onpost  D) onload
- **Answer: B.**

**Q9 (Hard).** Which is the correct way to add a click listener?
- A) `btn.addEventListener("onclick", f)`  B) `btn.addEventListener("click", f)`  C) `btn.listen("click", f)`  D) `btn.onClick(f)`
- **Answer: B.** The event name is written without "on".

**Q10 (Hard).** `document.querySelector(".note")` returns:
- A) All elements with class note  B) The first element with class note  C) The element with id note  D) The number of notes
- **Answer: B.**

## Sources
- MDN, Introduction to the DOM: https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction
- MDN event reference: https://developer.mozilla.org/en-US/docs/Web/Events
- DGT COPA CTS 3.0 (JavaScript module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
