## Concept explanation
**Java** is an object-oriented language developed at **Sun Microsystems** by **James Gosling**, released in **1995**. Source code compiles to **bytecode**, which the **JVM** runs, so one program works on many systems.

```
 Hello.java --javac--> Hello.class (bytecode) --JVM--> output
```

## Important definitions
- **JVM**: Java Virtual Machine, runs bytecode.
- **JRE**: JVM plus libraries needed to run programs.
- **JDK**: JRE plus development tools such as javac.
- **Statically typed**: every variable has a declared type.

## Important facts for the exam
| Primitive | Size |
| --- | --- |
| byte | 1 byte |
| short | 2 bytes |
| int | 4 bytes |
| long | 8 bytes |
| float | 4 bytes |
| double | 8 bytes |
| char | 2 bytes (Unicode) |
| boolean | true or false |

- Entry point: `public static void main(String[] args)`.
- The file name must match the **public class** name.

## Comparisons and differences
| == | equals() |
| --- | --- |
| Compares references for objects | Compares content (as for String) |

| Java | JavaScript |
| --- | --- |
| Compiled to bytecode | Script run by an engine |
| Static types | Dynamic types |

## Practical example
```
public class Hello {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 3; i++) sum += i;
        System.out.println("Sum = " + sum);
    }
}
```
Output: `Sum = 6`

## Important exam points
- `String` is a class, not a primitive, and is **immutable**.
- Integer division drops the fraction: `7/2` is 3.
- Array indexes start at 0; `arr.length` gives the size.
- Statements end with `;`.

## Commonly confused
- **JDK vs JRE**: develop versus run.
- **.java vs .class**: source versus bytecode.

## Quick revision
1. Gosling, Sun, 1995.
2. javac compiles, JVM runs.
3. int is 4 bytes.
4. char is 2 bytes.
5. Use equals() for string content.

## Practice questions
**Q1 (Easy).** Which tool compiles Java source code?
- A) javadoc only  B) javac  C) JVM  D) java
- **Answer: B.**

**Q2 (Easy).** Which Java primitive type uses 8 bytes?
- A) short  B) char  C) int  D) long
- **Answer: D.**

**Q3 (Medium).** Compiled Java code is called:
- A) source code  B) markup  C) bytecode  D) machine code for one CPU
- **Answer: C.**

**Q4 (Medium).** What does `System.out.println(7 / 2);` print?
- A) 3.5  B) 4  C) 3  D) 3.0
- **Answer: C.**

**Q5 (Medium).** Which is NOT a primitive type?
- A) String  B) boolean  C) char  D) int
- **Answer: A.**

**Q6 (Hard).** To compare the text of two String objects, use:
- A) compareReference()  B) ==  C) =  D) equals()
- **Answer: D.**

## Sources
- Java tutorials (Oracle): https://docs.oracle.com/javase/tutorial/
- Official syllabus item "Python / Java language": MPESB 2026 rulebook, page 68. The DGT CTS 3.0 theory list covers Python only, so this note follows standard Java documentation.
