> **Exam focus:** SDLC gives **under 1 of the 100 questions**. Learn **the phases in order**, **the main models (Waterfall, V-model, Spiral, Agile)**, **types and levels of testing**, and **Agile terms (sprint, Scrum)**.

## 1. Understand the topic
**SDLC** = **Software Development Life Cycle**: the planned set of stages used to build software that meets its needs, on time and within budget.

```
 Planning → Requirements → Design → Coding → Testing → Deployment → Maintenance
     ▲                                                                  │
     └──────────────────── feedback and new needs ◀─────────────────────┘
```

| Phase | What happens | Output |
| --- | --- | --- |
| **1. Planning / feasibility** | Is it worth doing? Cost, time, technical feasibility | Feasibility report |
| **2. Requirement analysis** | Collect what users need | **SRS** (Software Requirement Specification) |
| **3. Design** | Plan the structure: screens, database, modules (HLD and LLD) | Design documents, DFDs, ER diagrams |
| **4. Coding (implementation)** | Write the programs | Source code |
| **5. Testing** | Find and fix defects | Test reports |
| **6. Deployment** | Install and release to users | Working system |
| **7. Maintenance** | Fix bugs, update, improve after release | New versions |

- **Maintenance** usually takes the **longest time and the most cost** over the life of software.
- A **DFD** (Data Flow Diagram) shows how data moves; an **ER diagram** shows database entities and relationships; a **flowchart** shows steps of logic.

## 2. SDLC models
| Model | How it works | Best for |
| --- | --- | --- |
| **Waterfall** | Phases **one after another**; each finishes before the next; hard to go back | Small projects with **clear, fixed** needs |
| **V-model** | Waterfall with a **testing phase matched to each development phase** (verification and validation) | Safety-critical systems |
| **Iterative / Incremental** | Build in small parts, each adding features | Large projects that can be released in parts |
| **Spiral** | Repeated loops with **risk analysis** in each (Barry Boehm, 1986) | **Large, high-risk** projects |
| **Prototype** | Build a quick working model first to clarify needs | Unclear requirements |
| **Agile** | Short cycles (**sprints**), working software often, customer feedback, welcomes change | Changing needs; most modern software |
| RAD | Rapid Application Development: fast prototypes and reuse | Quick delivery |
| Big Bang | Little planning; just code | Tiny or student projects |

- Waterfall was described by **Winston Royce (1970)**.
- The **Agile Manifesto** was written in **2001**: individuals and interactions, working software, customer collaboration, responding to change.

## 3. Agile and Scrum terms
| Term | Meaning |
| --- | --- |
| **Sprint** | A fixed short cycle, usually **1-4 weeks** |
| **Scrum** | The most used Agile framework |
| **Product backlog** | The list of all wanted features |
| **Product Owner** | Decides priorities for the customer |
| **Scrum Master** | Helps the team follow Scrum and removes blocks |
| **Daily stand-up** | 15-minute daily meeting |
| **User story** | A need written as "As a ..., I want ..., so that ..." |
| Kanban | Board with columns To do, Doing, Done |
| **DevOps** | Development + Operations working together with automation (**CI/CD**: continuous integration and delivery) |

## 4. Testing
**Levels of testing**
| Level | Tests |
| --- | --- |
| **Unit testing** | **Single modules** or functions (done by developers) |
| **Integration testing** | Modules **working together** |
| **System testing** | The **whole system** against the SRS |
| **Acceptance testing (UAT)** | By the **customer** before accepting: **alpha** (at the developer's site) and **beta** (by real users at their site) |

**Types of testing**
| Type | Meaning |
| --- | --- |
| **Black box** | Tests **inputs and outputs** without looking at the code |
| **White box** (glass box) | Tests the **internal code** and paths |
| Grey box | A mix |
| **Regression testing** | Re-tests old features after a change |
| Performance / load testing | Speed under many users |
| Smoke testing | Quick check that the main functions work |

- **Verification**: "Are we building the product **right**?" (reviews). **Validation**: "Are we building the **right product**?" (testing with users).
- **Bug / defect**: an error in software. **Debugging**: finding and fixing it.

## 5. Asked in past papers
- No SDLC question has been asked yet; it is in the CTS 3.0 syllabus.

## 6. Easily confused
| These | The deciding difference |
| --- | --- |
| **Waterfall vs Agile** | Fixed steps once vs short repeated sprints |
| **Spiral vs Waterfall** | Risk analysis in loops vs straight line |
| **Alpha vs beta testing** | At the developer's site vs real users at their site |
| **Black box vs white box** | Inputs and outputs vs internal code |
| **Unit vs integration testing** | One module vs modules together |
| **Verification vs validation** | Built right vs right thing built |
| **SRS vs design document** | What the software must do vs how it will be built |
| **Scrum Master vs Product Owner** | Guides the process vs sets priorities |

> **Trap:** In the Waterfall model you **cannot easily go back** to an earlier phase. If requirements may change, the answer is usually **Agile** (or Prototype).

## 7. Memory aids
- **"Please Read Documents Carefully To Deliver More"**: Planning, Requirements, Design, Coding, Testing, Deployment, Maintenance.
- **"Waterfall flows one way; Agile goes round in sprints."**
- **"Spiral spins on Risk."**
- **"Black box: can't see inside. White box: see the code."**
- **"Verification: built right? Validation: right built?"**

## 8. One-minute revision
1. SDLC = Software Development Life Cycle.
2. Phases: planning, requirements (SRS), design, coding, testing, deployment, maintenance.
3. Maintenance costs the most over time.
4. Waterfall: one after another; clear fixed needs.
5. V-model: a test phase for each development phase.
6. Spiral: risk analysis in loops; Prototype: model first.
7. Agile: sprints of 1-4 weeks; Scrum, backlog, stand-up.
8. Testing levels: unit, integration, system, acceptance.
9. Alpha at the developer's site; beta with real users.
10. Black box vs white box; verification vs validation.

## 9. Practice questions
**Q1 (Easy).** What does SDLC stand for?
- A) System Data Life Cycle  B) Software Development Life Cycle  C) Software Design Logic Chart  D) Standard Development Line Code
- **Answer: B.**

**Q2 (Easy).** Which phase comes right after requirement analysis?
- A) Coding  B) Design  C) Testing  D) Maintenance
- **Answer: B.**

**Q3 (Easy).** In Agile, a short fixed work cycle is a:
- A) Phase  B) Sprint  C) Loop  D) Stage
- **Answer: B.**

**Q4 (Medium).** Which model does each phase fully before the next and is hard to go back in?
- A) Agile  B) Spiral  C) Waterfall  D) Prototype
- **Answer: C.**

**Q5 (Medium).** Which model focuses on risk analysis in each loop?
- A) Waterfall  B) Spiral  C) V-model  D) Big Bang
- **Answer: B.**

**Q6 (Medium).** Testing a single function or module is:
- A) System testing  B) Unit testing  C) Acceptance testing  D) Beta testing
- **Answer: B.**

**Q7 (Medium).** Testing without looking at the internal code is:
- A) White box  B) Black box  C) Unit  D) Glass box
- **Answer: B.**

**Q8 (Medium).** What document records what the software must do?
- A) SRS  B) DFD  C) Test report  D) Source code
- **Answer: A.**

**Q9 (Hard).** Testing by real users at their own site before final release is:
- A) Alpha testing  B) Beta testing  C) Unit testing  D) Smoke testing
- **Answer: B.**

**Q10 (Hard).** Which phase usually takes the most cost over the life of software?
- A) Design  B) Coding  C) Testing  D) Maintenance
- **Answer: D.**

## Sources
- Manifesto for Agile Software Development (2001): https://agilemanifesto.org/
- The Scrum Guide: https://scrumguides.org/
- DGT COPA CTS 3.0 (SDLC module): https://cstaricalcutta.gov.in/sites/default/files/2026-06/COPA_CTS3.0_NSQF-3.5.pdf
