> **Exam focus:** About **1 of the 100 questions** is on object-oriented programming in Java. Expect **the four pillars (encapsulation, inheritance, polymorphism, abstraction)**, **class vs object**, **constructors**, **overloading vs overriding**, **access modifiers** and **interfaces**.

## 1. Understand the topic
**Object-oriented programming (OOP)** builds programs from **objects**: things that hold **data (fields)** and **behaviour (methods)**.

- A **class** is a **blueprint**; an **object** is a real thing made from it (an **instance**).
- Example: class `Student` (blueprint) → objects `asha`, `ravi`.

```
class Student {
    String name;          // field (attribute)
    int marks;
    void show() {         // method (behaviour)
        System.out.println(name + " " + marks);
    }
}
Student asha = new Student();   // new creates an object
asha.name = "Asha";
asha.show();
```

**Four pillars of OOP**
| Pillar | Meaning | In Java |
| --- | --- | --- |
| **Encapsulation** | **Wrap data and methods together** and **hide** data | `private` fields with public **getters and setters** |
| **Inheritance** | A class **gets** fields and methods of another (**reuse**) | **`extends`** |
| **Polymorphism** | **One name, many forms** | **Overloading** (compile time) and **overriding** (run time) |
| **Abstraction** | Show **what** it does, hide **how** | **abstract classes** and **interfaces** |

## 2. Constructors
A **constructor** sets up a new object.
- Has the **same name as the class** and **no return type** (not even void).
- Runs **automatically** when `new` is used.
- If you write none, Java gives a **default constructor**.
- Constructors can be **overloaded** (different parameters).

```
class Student {
    String name;
    Student(String n) { name = n; }       // parameterised constructor
}
Student s = new Student("Asha");
```
- **`this`** refers to the current object (`this.name = name;`).
- **`super`** refers to the parent class (`super()` calls the parent's constructor).

## 3. Inheritance
```
class Person { String name; }
class Student extends Person { int marks; }   // Student IS-A Person
```

| Type | Supported with classes? |
| --- | --- |
| Single (A → B) | Yes |
| Multilevel (A → B → C) | Yes |
| Hierarchical (A → B, A → C) | Yes |
| **Multiple** (B and C → D) | **No** for classes; **yes through interfaces** |

- Every class inherits from **`Object`** (the root class).
- A **`final`** class cannot be inherited; a final method cannot be overridden; a final variable is a constant.

## 4. Polymorphism
| Overloading | Overriding |
| --- | --- |
| Same method name, **different parameters** | Same name **and same parameters** |
| In the **same class** | In a **child class** |
| **Compile-time** (static) polymorphism | **Run-time** (dynamic) polymorphism |
| `add(int, int)` and `add(double, double)` | Child's `show()` replaces parent's `show()` |

## 5. Abstraction: abstract classes and interfaces
| Abstract class | Interface |
| --- | --- |
| `abstract class Shape` | `interface Printable` |
| Can have normal and **abstract** (bodyless) methods | Methods are abstract by default (Java 8+ allows default and static methods) |
| Can have fields and constructors | Only constants (public static final) |
| A class **extends one** | A class can **implement many** |
| **Cannot create objects** of it | Cannot create objects of it |

## 6. Access modifiers
| Modifier | Same class | Same package | Subclass (other package) | Everywhere |
| --- | --- | --- | --- | --- |
| **private** | Yes | No | No | No |
| default (none) | Yes | Yes | No | No |
| **protected** | Yes | Yes | Yes | No |
| **public** | Yes | Yes | Yes | Yes |

- **`static`** members belong to the **class**, not each object (shared); `main` is static so it runs without an object.
- A **package** groups classes (`java.util`, `java.io`); `import` brings them in.

## 7. Exceptions and other terms
- **Exception handling**: `try`, `catch`, `finally`, `throw` (throw one exception), `throws` (declare it in a method).
- **Checked** exceptions (IOException) must be handled; **unchecked** ones (ArithmeticException for divide by zero, NullPointerException, ArrayIndexOutOfBoundsException) need not be.
- **Garbage collection**: Java frees memory of unused objects **automatically**.
- **Wrapper classes**: Integer, Double, Character (objects for primitives).

## 8. Asked in past papers
- No OOP-only question has been asked yet; these are the standard question types for this topic.

## 9. Easily confused
| These | The deciding difference |
| --- | --- |
| **Class vs object** | Blueprint vs real instance |
| **Overloading vs overriding** | Different parameters, same class, compile time vs same parameters, child class, run time |
| **extends vs implements** | Inherit a class vs use an interface |
| **Abstract class vs interface** | One, can have fields and constructors vs many, constants only |
| **private vs protected** | Own class only vs package and subclasses |
| **this vs super** | Current object vs parent class |
| **Constructor vs method** | Class name, no return type, runs with new vs any name, has a return type |
| **throw vs throws** | Throws an exception vs declares one |
| **final vs finally** | Cannot change vs block that always runs |

> **Trap:** Java does **not** allow multiple inheritance of **classes** (to avoid the "diamond problem"). It is done with **interfaces**.

## 10. Memory aids
- **"A PIE"**: Abstraction, Polymorphism, Inheritance, Encapsulation.
- **"Overload = same class, more Loads of parameters; Override = child Overrules parent."**
- **"Class is the cutter, object is the cookie."**
- **"Constructor: class name, no return, runs on new."**

## 11. One-minute revision
1. Class = blueprint; object = instance made with new.
2. Four pillars: encapsulation, inheritance, polymorphism, abstraction.
3. Encapsulation: private fields + getters and setters.
4. Inheritance: extends; no multiple inheritance of classes.
5. Overloading: compile time; overriding: run time.
6. Abstract class: extends one; interface: implements many.
7. Constructor: same name as the class, no return type.
8. this = current object; super = parent.
9. private < default < protected < public.
10. static belongs to the class; garbage collection is automatic.

## 12. Practice questions
**Q1 (Easy).** A blueprint from which objects are made is a:
- A) Method  B) Class  C) Package  D) Variable
- **Answer: B.**

**Q2 (Easy).** Which keyword is used to inherit a class?
- A) implements  B) extends  C) inherits  D) super
- **Answer: B.**

**Q3 (Easy).** Which keyword creates an object?
- A) class  B) new  C) this  D) create
- **Answer: B.**

**Q4 (Medium).** Hiding data with private fields and public getters and setters is:
- A) Inheritance  B) Encapsulation  C) Polymorphism  D) Recursion
- **Answer: B.**

**Q5 (Medium).** Two methods in one class have the same name but different parameters. This is:
- A) Overriding  B) Overloading  C) Inheritance  D) Abstraction
- **Answer: B.**

**Q6 (Medium).** Which statement about a constructor is true?
- A) It returns int  B) It has the same name as the class and no return type  C) It must be static  D) It is called by hand only
- **Answer: B.**

**Q7 (Medium).** Which access modifier makes a member visible only inside its own class?
- A) public  B) protected  C) private  D) default
- **Answer: C.**

**Q8 (Medium).** How does Java achieve multiple inheritance?
- A) Through classes  B) Through interfaces  C) Through packages  D) It cannot at all
- **Answer: B.**

**Q9 (Hard).** Method overriding is an example of:
- A) Compile-time polymorphism  B) Run-time polymorphism  C) Encapsulation  D) Abstraction only
- **Answer: B.**

**Q10 (Hard).** Which keyword refers to the parent class?
- A) this  B) super  C) parent  D) base
- **Answer: B.**

## Sources
- Oracle, Object-Oriented Programming Concepts: https://docs.oracle.com/javase/tutorial/java/concepts/
- Oracle, controlling access to members of a class: https://docs.oracle.com/javase/tutorial/java/javaOO/accesscontrol.html
- DGT COPA CTS 3.0 (Java module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
