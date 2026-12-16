## Concept explanation
**Object-oriented programming** models a program as objects that hold data and behaviour. A **class** is the blueprint; an **object** is one instance.

```
        Animal
        /    \
      Dog    Cat
```

## Important definitions
- **Encapsulation**: keeping data private and giving access through methods.
- **Inheritance**: a class takes members of another (`extends`).
- **Polymorphism**: one name, many behaviours.
- **Abstraction**: showing what an object does and hiding how.

## Important facts for the exam
- A **constructor** has the class name and no return type.
- `this` means the current object; `super` means the parent.
- `static` members belong to the class.
- `final`: a variable cannot be reassigned, a method cannot be overridden, a class cannot be extended.

| Modifier | Visible in |
| --- | --- |
| private | same class |
| (none) | same package |
| protected | package and subclasses |
| public | everywhere |

## Comparisons and differences
| Overloading | Overriding |
| --- | --- |
| Same name, different parameters | Subclass redefines parent method |
| Decided at compile time | Decided at run time |

| Abstract class | Interface |
| --- | --- |
| Can hold fields and constructors | No constructors |
| A class extends one | A class implements many |

## Practical example
```
class Animal { String sound() { return "..."; } }
class Dog extends Animal {
    @Override String sound() { return "Woof"; }
}
// Animal a = new Dog();  a.sound() returns "Woof"
```

## Important exam points
- Java allows **single inheritance** of classes.
- Objects are created with `new`.
- An abstract class cannot be instantiated.
- Unused objects are removed by **garbage collection**.

## Commonly confused
- **Class vs object**: blueprint versus instance.
- **extends vs implements**: inherit a class versus fulfil an interface.

## Quick revision
1. Four pillars: encapsulation, inheritance, polymorphism, abstraction.
2. Overload: parameters differ.
3. Override: subclass redefines.
4. One parent class only.
5. Many interfaces allowed.

## Practice questions
**Q1 (Easy).** Which keyword creates an object?
- A) new  B) static  C) class  D) this
- **Answer: A.**

**Q2 (Easy).** Which keyword makes one class inherit another?
- A) import  B) super  C) implements  D) extends
- **Answer: D.**

**Q3 (Medium).** Keeping fields private and using get and set methods is:
- A) compilation  B) overloading  C) encapsulation  D) inheritance
- **Answer: C.**

**Q4 (Medium).** Two methods named `add` with different parameter lists show:
- A) abstraction  B) overloading  C) casting  D) overriding
- **Answer: B.**

**Q5 (Medium).** A final class cannot be:
- A) compiled  B) imported  C) extended  D) instantiated
- **Answer: C.**

**Q6 (Hard).** `Animal a = new Dog(); a.sound();` runs the Dog version because of:
- A) static binding  B) garbage collection  C) encapsulation  D) run-time polymorphism
- **Answer: D.**

## Sources
- Java tutorials (Oracle): https://docs.oracle.com/javase/tutorial/
- Official syllabus item "Python / Java language": MPESB 2026 rulebook, page 68. The DGT CTS 3.0 theory list covers Python only, so this note follows standard Java documentation.
