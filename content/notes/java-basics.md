> **Exam focus:** About **1 of the 100 questions** is on Java basics. The papers asked **which variable names are valid** (`total_marks`) and **compiler vs interpreter** (a compiler changes the whole program before it runs). Also learn **JDK, JRE, JVM**, **bytecode**, **data types and their sizes** and **the main method**.

## 1. Understand the topic
**Java** is a **high-level, object-oriented** language.

- Created by **James Gosling** at **Sun Microsystems**; released in **1995**. First named **Oak**. Owned by **Oracle** since 2010.
- Motto: **"Write Once, Run Anywhere" (WORA)**: compiled Java runs on any machine that has a JVM. This is **platform independence**.
- Used for Android apps, banking and enterprise software, web servers.
- Source files end in **.java**; compiled files end in **.class**.

## 2. Compiler, interpreter and the JVM
| Translator | How it works | Examples |
| --- | --- | --- |
| **Compiler** | Changes the **whole source code** into machine code **before** it runs; lists all errors together | C, C++ |
| **Interpreter** | Translates and runs **line by line**; stops at the first error | Python, JavaScript |
| **Assembler** | Changes **assembly** language into machine code | |

**Java uses both:**
```
 Hello.java ──javac (compiler)──▶ Hello.class (bytecode) ──java (JVM)──▶ runs on any OS
```

| Part | Full form | Contains |
| --- | --- | --- |
| **JVM** | Java Virtual Machine | Runs **bytecode**; one for each OS; has the **JIT** (Just-In-Time) compiler |
| **JRE** | Java Runtime Environment | JVM + libraries: enough to **run** Java |
| **JDK** | Java Development Kit | JRE + tools (**javac**, java, javadoc, jar): needed to **write** Java |

- **JDK ⊃ JRE ⊃ JVM**.
- **Bytecode** is the intermediate code in .class files; it is not machine code for any one CPU.

## 3. First program
```
public class Hello {                       // class name = file name (Hello.java)
    public static void main(String[] args) {   // program starts here
        System.out.println("Hello COPA");      // prints and moves to a new line
    }
}
```
- Compile: `javac Hello.java`. Run: `java Hello`.
- Every statement ends with a **semicolon**; blocks use **curly brackets { }**.
- **Case sensitive**: `System` not `system`.
- `System.out.print()` prints without a new line.
- Comments: `//`, `/* */`, and `/** */` for documentation (javadoc).

## 4. Identifiers (names)
- May use **letters, digits, underscore (_) and dollar ($)**.
- **Cannot start with a digit**; no spaces or hyphens; cannot be a **keyword** (`class`, `int`, `public`, `static`...).
- Valid: `total_marks`, `_count`, `$price`, `marks2`. Invalid: `2marks`, `total-marks`, `total marks`, `int`.
- Conventions: classes in **PascalCase** (`StudentRecord`); variables and methods in **camelCase** (`totalMarks`); constants in **UPPER_CASE** (`MAX_SIZE`).

## 5. Data types
**8 primitive types**
| Type | Size | Example |
| --- | --- | --- |
| `byte` | 1 byte (8 bits) | −128 to 127 |
| `short` | 2 bytes | |
| **`int`** | **4 bytes** | `int age = 20;` |
| `long` | 8 bytes | `long big = 9000000000L;` |
| `float` | 4 bytes | `float f = 3.5f;` |
| **`double`** | 8 bytes | `double pi = 3.14;` (default for decimals) |
| **`char`** | **2 bytes** (Unicode) | `char c = 'A';` (single quotes) |
| `boolean` | true / false | `boolean ok = true;` |

- **Non-primitive (reference)** types: **String** (double quotes), arrays, classes.
- **Constants** use `final`: `final double PI = 3.14;`.
- **Type casting**: widening is automatic (int → double); narrowing needs a cast: `int x = (int) 9.7;` gives 9.

## 6. Operators and control statements
| Operator | Note |
| --- | --- |
| `+ - * / %` | `7 / 2` → **3** with ints (whole number); `7 % 2` → 1 |
| `++`, `--` | `x++` uses then adds (post); `++x` adds then uses (pre) |
| `==`, `!=`, `>`, `<` | Comparison |
| `&&`, `!` | AND, NOT (OR is written with two vertical bars) |
| `? :` | Ternary |
| `+` with a String | Joins: `"Age " + 20` → "Age 20" |

- **if / else if / else**, **switch** (with `case`, `break`, `default`).
- Loops: **for**, **while**, **do-while** (runs at least once), **enhanced for** (`for (int m : marks)`).
- `break` leaves a loop; `continue` skips to the next turn.
- Arrays: `int[] marks = {82, 75, 91};` index from **0**; `marks.length` gives 3.
- Input: `Scanner sc = new Scanner(System.in); int n = sc.nextInt();` (import `java.util.Scanner`).

## 7. Asked in past papers
- **`total_marks`** is a valid variable name in C and Java (no digit at the start, no space or hyphen).
- A **compiler** changes the whole source code into machine code before it runs; an interpreter goes line by line.

## 8. Easily confused
| These | The deciding difference |
| --- | --- |
| **Compiler vs interpreter** | Whole program first vs line by line |
| **JDK vs JRE vs JVM** | Write and run vs run only vs the engine that runs bytecode |
| **.java vs .class** | Source code vs bytecode |
| **char vs String** | 'A', single quotes, 2 bytes vs "A", double quotes, an object |
| **int vs double** | Whole numbers, 4 bytes vs decimals, 8 bytes |
| **print vs println** | Same line vs new line after |
| **x++ vs ++x** | Use then add vs add then use |
| **while vs do-while** | May run zero times vs at least once |
| **Java vs JavaScript** | Compiled, object-oriented language vs browser scripting language |

> **Trap:** In Java, `char` is **2 bytes** (Unicode), not 1 byte as in C.

## 9. Memory aids
- **"Gosling, Sun, 1995, first called Oak."**
- **"Write Once, Run Anywhere: thanks to the JVM."**
- **"JDK is the Kitchen (to cook), JRE the Restaurant (to eat), JVM the stove."**
- **"Names: no number first, no space, no hyphen."**

## 10. One-minute revision
1. Java: James Gosling, Sun Microsystems, 1995 (Oak); now Oracle.
2. Platform independent: Write Once, Run Anywhere.
3. javac compiles .java into .class bytecode; JVM runs it.
4. JDK ⊃ JRE ⊃ JVM.
5. Program starts at public static void main(String[] args).
6. Names: letters, digits, _ and $; no digit first; not a keyword.
7. 8 primitives: byte, short, int, long, float, double, char, boolean.
8. int 4 bytes; double 8; char 2 (Unicode).
9. 7 / 2 = 3 with ints.
10. Compiler: whole program first; interpreter: line by line.

## 11. Practice questions
**Q1 (Easy).** Who created Java?
- A) Guido van Rossum  B) James Gosling  C) Dennis Ritchie  D) Brendan Eich
- **Answer: B.**

**Q2 (Easy).** Which is a valid variable name in Java?
- A) 2total  B) total-marks  C) total_marks  D) total marks
- **Answer: C.**

**Q3 (Easy).** Which program changes the whole source code into machine code before it runs?
- A) Interpreter  B) Compiler  C) Loader  D) Linker
- **Answer: B.**

**Q4 (Medium).** What does the Java compiler produce?
- A) Machine code for one CPU  B) Bytecode (.class)  C) HTML  D) An .exe only
- **Answer: B.**

**Q5 (Medium).** Which runs Java bytecode?
- A) JDK  B) JVM  C) javac  D) IDE
- **Answer: B.**

**Q6 (Medium).** What was Java first called?
- A) Green  B) Oak  C) Pine  D) Coffee
- **Answer: B.**

**Q7 (Medium).** How many bytes does an int use in Java?
- A) 1  B) 2  C) 4  D) 8
- **Answer: C.**

**Q8 (Medium).** What does `7 / 2` give when both are int?
- A) 3.5  B) 3  C) 4  D) 1
- **Answer: B.**

**Q9 (Hard).** Which is needed to write and compile Java programs?
- A) JVM only  B) JRE only  C) JDK  D) A browser
- **Answer: C.**

**Q10 (Hard).** How many bytes does a char use in Java?
- A) 1  B) 2  C) 4  D) 8
- **Answer: B.** Java uses Unicode characters.

## Sources
- Oracle, The Java Tutorials: https://docs.oracle.com/javase/tutorial/
- Oracle, primitive data types: https://docs.oracle.com/javase/tutorial/java/nutsandbolts/datatypes.html
- DGT COPA CTS 3.0 (Java module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
- Facts asked in the MPESB COPA papers of 2022 and 2024.
