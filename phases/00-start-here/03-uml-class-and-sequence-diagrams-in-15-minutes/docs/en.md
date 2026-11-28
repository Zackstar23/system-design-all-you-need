---
title: UML class and sequence diagrams in 15 minutes
phase: 0
lesson: 3
type: learn
track: both
flagship: false
prerequisites: [phases/00-start-here/01-how-this-course-works]
time_minutes: 15
---

# UML class and sequence diagrams in 15 minutes

> A class diagram shows what your design is made of. A sequence diagram shows what happens when it runs.

## Learning Objectives

- Read a class box: its name, fields and methods.
- Tell apart the four arrows you'll use most in class diagrams.
- Read a sequence diagram from top to bottom.
- Match each part of a diagram to the code it describes.
- Draw both diagrams for a small design in an interview.

## The Problem

In a design interview you have 45 minutes. Writing all the code takes too long. Describing it in words gets vague fast: "the order has lines, and checkout talks to the payment thing".

A diagram fixes both. One picture shows every class and how they connect. A second picture shows one flow, step by step.

UML (Unified Modeling Language) is a standard way to draw these pictures. It has many diagram types and hundreds of symbols. **You need two diagram types and about six symbols.** That's what this lesson covers.

All diagrams in this course are drawn with Mermaid, a tool that turns short text into diagrams. You can read the diagrams without knowing Mermaid.

## The Concept

### The example: a coffee shop checkout

Every diagram in this lesson describes the same small program:

- A **menu item** has a name and a price, like "Latte, $4.50".
- An **order** has one or more **lines**. Each line is a menu item and a quantity, like "Latte x1".
- A customer pays by **card** or **cash**. Both are kinds of **payment method**.
- **Checkout** asks the order for its total, then asks the payment method to pay it.

### Class diagram: one box per class

Here is one class on its own:

```mermaid
classDiagram
    class MenuItem {
        +String name
        +int priceCents
    }
```

| Part of the box | In this box | Matches in code |
| --- | --- | --- |
| Top | `MenuItem` | The class name |
| Middle | `name`, `priceCents` | The fields: the data each object holds |
| Bottom | (empty here) | The methods: what the object can do |
| `+` or `-` | `+` | `+` is public, `-` is private |

Prices are stored as whole cents, so $4.50 is 450. Whole numbers avoid rounding errors you'd get with decimals.

### Class diagram: arrows show relationships

Now the whole design:

```mermaid
classDiagram
    class Order {
        -List~OrderLine~ lines
        +totalCents() int
    }
    class OrderLine {
        +MenuItem item
        +int quantity
        +subtotalCents() int
    }
    class MenuItem {
        +String name
        +int priceCents
    }
    class PaymentMethod {
        <<interface>>
        +name() String
        +pay(int amountCents) boolean
    }
    class CardPayment
    class CashPayment
    class Checkout {
        +run(Order, PaymentMethod) boolean
    }
    Order "1" *-- "1..*" OrderLine : owns
    OrderLine "*" --> "1" MenuItem : refers to
    PaymentMethod <|.. CardPayment
    PaymentMethod <|.. CashPayment
    Checkout ..> Order : uses
    Checkout ..> PaymentMethod : uses
```

Read each arrow as a short sentence:

| Arrow in the diagram | Read it as | What it means in code |
| --- | --- | --- |
| Order `*--` OrderLine | "An order owns its lines" | `Order` keeps its own private list of lines. The lines belong to that order only. |
| OrderLine `-->` MenuItem | "A line refers to a menu item" | `OrderLine` has a `MenuItem` field. Many lines can point at the same item. |
| PaymentMethod `<\|..` CardPayment | "A card payment is a payment method" | `CardPayment` implements the `PaymentMethod` interface. |
| Checkout `..>` Order | "Checkout uses an order" | `Checkout` gets an order as a method argument, but doesn't keep it. |

The numbers at the ends are **multiplicity**: how many objects take part. `"1" *-- "1..*"` means one order has one or more lines.

`<<interface>>` marks a type that only lists methods, with no code behind them. In C#, the same interface is named `IPaymentMethod`.

Here are the symbols you'll meet in this course:

| Symbol | Name | Meaning |
| --- | --- | --- |
| `<\|--` solid line, hollow triangle | Inheritance | "is a": one class extends another |
| `<\|..` dashed line, hollow triangle | Realization | "is a": a class implements an interface |
| `*--` filled diamond | Composition | "owns": the part belongs to one whole and lives only inside it |
| `o--` hollow diamond | Aggregation | "has": the part can exist on its own |
| `-->` solid arrow | Association | "refers to": keeps a field pointing at the other class |
| `..>` dashed arrow | Dependency | "uses": needs the other class for a moment, like a method argument |

**Interviewers care more that your arrows are clear than that the diamonds are exactly right.** If you're unsure, write a label on the arrow, like "owns".

### Sequence diagram: one flow over time

A class diagram doesn't show the order things happen in. A sequence diagram does. Here is what happens when a customer checks out:

```mermaid
sequenceDiagram
    participant Main
    participant Checkout
    participant Order
    participant Payment as PaymentMethod
    Main->>Checkout: run(order, payment)
    Checkout->>Order: total()
    Order-->>Checkout: $7.50
    Checkout->>Payment: pay($7.50)
    alt enough money
        Payment-->>Checkout: approved
    else not enough
        Payment-->>Checkout: declined
    end
    Checkout-->>Main: true or false
```

How to read it:

- Each box at the top is an object. The line below it is its **lifeline**.
- Time runs down the page.
- A solid arrow is a call. A dashed arrow is the answer coming back.
- An `alt` box shows two possible paths. Only one happens.

Here is the same flow as a table, one row per arrow:

| Step | From | To | Message |
| --- | --- | --- | --- |
| 1 | Main | Checkout | `run(order, payment)` |
| 2 | Checkout | Order | `total()` |
| 3 | Order | Checkout | returns $7.50 |
| 4 | Checkout | PaymentMethod | `pay($7.50)` |
| 5 | PaymentMethod | Checkout | returns approved or declined |
| 6 | Checkout | Main | returns true or false |

## Build It

The program prints a line for each message Checkout sends or receives. So when you run it, you can lay the output next to the sequence diagram and check that they match.

### Step 1: a class box becomes a class

The `MenuItem` box has two fields and no methods. In code, it's a small record with a check that the price is positive:

<!-- snippet: java/MenuItem.java#menuItem -->
<!-- snippet: csharp/MenuItem.cs#menuItem -->

### Step 2: the interface and its realizations

The `<<interface>>` box becomes an interface. `CardPayment` and `CashPayment` each implement it, which is what the dashed hollow-triangle arrows say.

<!-- snippet: java/PaymentMethod.java#paymentMethod -->
<!-- snippet: csharp/IPaymentMethod.cs#paymentMethod -->

### Step 3: composition means "keep your own copy"

The filled diamond says an order owns its lines. In code, the order copies the list it's given. After that, nobody else can change the order's lines.

<!-- snippet: java/Order.java#owns -->
<!-- snippet: csharp/Order.cs#owns -->

You'll see why the copy matters in Break It.

### Step 4: the sequence diagram becomes a method

Each pair of trace lines below is one call and its answer from the sequence diagram. Steps 2 and 3 are the `total()` call. Steps 4 and 5 are the `pay(...)` call.

<!-- snippet: java/Checkout.java#checkout -->
<!-- snippet: csharp/Checkout.cs#checkout -->

## Run It

```bash
./gradlew :p00-03-uml-class-and-sequence-diagrams-in-15-minutes:run
dotnet run --project phases/00-start-here/03-uml-class-and-sequence-diagrams-in-15-minutes/code/csharp/src
```

The program builds two orders and checks out each one. Order 1 is paid by card with a $20.00 limit. Order 2 is paid with $4.00 in cash:

```text
Order 1: Latte x1, Croissant x1
Checkout -> Order: total()
Order --> Checkout: $7.50
Checkout -> Card: pay($7.50)
Card --> Checkout: approved
Order 2: Espresso x2
Checkout -> Order: total()
Order --> Checkout: $5.00
Checkout -> Cash: pay($5.00)
Cash --> Checkout: declined
```

Compare each order's four trace lines with steps 2 to 5 of the sequence diagram. Order 1 takes the "enough money" path and order 2 takes the "not enough" path.

Then run the tests. All 7 should pass:

```bash
./gradlew :p00-03-uml-class-and-sequence-diagrams-in-15-minutes:test
dotnet test phases/00-start-here/03-uml-class-and-sequence-diagrams-in-15-minutes/code/csharp/tests
```

## Break It

The program builds both orders from one list. It fills the list for order 1, then clears it and refills it for order 2. That's safe only because each order keeps its own copy.

Open `Order.java` or `Order.cs` and remove the copy:

- Java: change `this.lines = List.copyOf(lines);` to `this.lines = lines;`
- C#: change `_lines = [.. lines];` to `_lines = lines;`

Run the program again. Look at order 1:

```text
Order 1: Espresso x2
Checkout -> Order: total()
Order --> Checkout: $5.00
Checkout -> Card: pay($5.00)
Card --> Checkout: approved
```

The customer ordered a latte and a croissant. Now order 1 shows two espressos and charges $5.00. Both orders share one list, so clearing it for order 2 also changed order 1.

The diagram promised "an order owns its lines", but the code no longer kept that promise. Run the tests and `orderKeepsItsOwnCopyOfLines` fails. It's the only test that checks ownership.

Undo your change before you move on.

## Interview Angle

In a low-level design round, you'll usually be asked to "walk me through your design". Diagrams are the fastest way to do that.

1. **Start with a class diagram of the core classes.** Five to eight boxes. Show only the fields and methods that matter, not every getter.
2. **Then draw one sequence diagram for the most important flow,** like "place an order" or "book a seat".
3. **Label your arrows** ("owns", "uses") if you're unsure of the exact symbol.

Common mistakes:

- Drawing every class you can think of before agreeing on the requirements.
- Arrows with no labels and no clear direction.
- A class diagram that says "owns", while the code shares the object anyway. That's the Break It bug.

Practise saying this out loud:

> "Here are my core classes. An order owns its lines, and each line refers to a menu item. Card and cash both implement one payment interface, so checkout doesn't care which one it gets. For checkout, the sequence is: get the total from the order, ask the payment method to pay it, then return approved or declined."

## Exercises

1. **Easy:** Add a `GiftCardPayment` that approves only if its balance is enough. Add it to the class diagram with the right arrow.
2. **Medium:** Give orders an optional discount code that takes 10% off. Decide whether `Order` owns the discount or just refers to it, and draw that arrow. Add tests in both languages.
3. **Hard:** Add a `Kitchen` that receives approved orders. Extend the sequence diagram so checkout sends the order to the kitchen only when payment is approved. Then make the code print the new trace lines.

## Key Terms

| Term | What people say | What it actually means |
| --- | --- | --- |
| UML | "Boxes and arrows" | Unified Modeling Language: a standard set of diagrams for describing software designs. |
| Class diagram | "The design" | A picture of classes, their fields and methods, and how they relate. |
| Sequence diagram | "The flow" | A picture of objects sending messages to each other, in time order from top to bottom. |
| Composition | "Has" | Ownership: the part belongs to exactly one whole and lives only inside it. Drawn with a filled diamond. |
| Aggregation | "Has" | A looser "has": the part can exist without the whole. Drawn with a hollow diamond. |
| Realization | "Implements" | A class implementing an interface. Drawn with a dashed line and a hollow triangle. |
| Multiplicity | "One-to-many" | The numbers on an arrow's ends, like `1` and `1..*`, saying how many objects take part. |
| Lifeline | "The dotted line" | The vertical line under an object in a sequence diagram. Time runs down it. |

## Further Reading

- [Mermaid class diagrams](https://mermaid.js.org/syntax/classDiagram.html): every class diagram symbol and how to write it
- [Mermaid sequence diagrams](https://mermaid.js.org/syntax/sequenceDiagram.html): participants, arrows and `alt` boxes
- [UML specification (OMG)](https://www.omg.org/spec/UML/): the full standard, for reference only
- Martin Fowler, *UML Distilled*, 3rd edition: a short book on the parts of UML people actually use
