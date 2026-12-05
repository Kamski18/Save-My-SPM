# Mathematics Form 4 (KSSM) — Notebook

\info{This notebook follows the **KSSM Form 4 Mathematics** textbook, Chapters 1 to 10. Each chapter has **definitions**, **worked examples**, **common mistakes** and a short **self-check** with answers. Boxes marked *Extension* go slightly beyond the textbook.}

| Chapter | Topic |
| --- | --- |
| 1 | Quadratic Functions and Equations in One Variable |
| 2 | Number Bases |
| 3 | Logical Reasoning |
| 4 | Operations on Sets |
| 5 | Network in Graph Theory |
| 6 | Linear Inequalities in Two Variables |
| 7 | Graphs of Motion |
| 8 | Measures of Dispersion for Ungrouped Data |
| 9 | Probability of Combined Events |
| 10 | Consumer Mathematics: Financial Management |

---

# Chapter 1: Quadratic Functions and Equations in One Variable

## 1.1 Quadratic Expressions

\definition{A **quadratic expression in one variable** is an expression of the form $ax^2 + bx + c$ where $a$, $b$ and $c$ are **constants**, $a \neq 0$, and $x$ is the variable.}

- The **highest power** of the variable is **2**.
- $a$ is the **coefficient of $x^2$**, $b$ is the **coefficient of $x$**, and $c$ is the **constant term**.
- $b$ or $c$ can be zero, but **$a$ can never be zero** (otherwise it is no longer quadratic).

| Expression | Quadratic? | $a$ | $b$ | $c$ |
| --- | --- | --- | --- | --- |
| $2x^2 + 3x - 5$ | Yes | $2$ | $3$ | $-5$ |
| $x^2 - 9$ | Yes | $1$ | $0$ | $-9$ |
| $4x - x^2$ | Yes | $-1$ | $4$ | $0$ |
| $x^3 + x^2$ | No (highest power is 3) | — | — | — |
| $\dfrac{1}{x} + x^2$ | No (power of $x$ is $-1$) | — | — | — |

\important{Always rewrite in the order $ax^2 + bx + c$ **before** reading off $a$, $b$, $c$. For $4x - x^2$ the value of $a$ is $-1$, not $4$.}

## 1.2 Quadratic Functions

\definition{A **quadratic function** is a function of the form $f(x) = ax^2 + bx + c$, $a \neq 0$. Its graph is a smooth curve called a **parabola**.}

### Shape and the value of $a$

| | $a > 0$ | $a < 0$ |
| --- | --- | --- |
| Shape | **U-shape** (opens upwards) | **∩-shape** (opens downwards) |
| Turning point | **Minimum** point | **Maximum** point |
| Mnemonic | "happy face" | "sad face" |

- The larger the value of $|a|$, the **narrower** the parabola.
- The smaller the value of $|a|$ (closer to 0), the **wider** the parabola.

### Effect of $b$ and $c$

- **$c$ is the $y$-intercept.** Put $x = 0$ and you get $f(0) = c$. The graph always crosses the $y$-axis at $(0, c)$.
- **$b$ moves the axis of symmetry.**
  - If $b = 0$, the axis of symmetry is the **$y$-axis** (the vertex lies on the $y$-axis).
  - If $a$ and $b$ have the **same sign**, the axis of symmetry is on the **left** of the $y$-axis.
  - If $a$ and $b$ have **opposite signs**, the axis of symmetry is on the **right** of the $y$-axis.

### Axis of symmetry and vertex

\definition{The **axis of symmetry** is a vertical line that divides the parabola into two identical halves. It passes through the **maximum or minimum point (vertex)**.}

- If the vertex is $(h, k)$, the axis of symmetry is the line $x = h$.
- If the graph cuts the $x$-axis at $x = p$ and $x = q$, the axis of symmetry is **halfway between** them:

\center{$x = \dfrac{p + q}{2}$}

\info{*Extension:* for $f(x) = ax^2 + bx + c$, the axis of symmetry is $x = -\dfrac{b}{2a}$. Substitute this $x$ back into $f(x)$ to get the $y$-coordinate of the vertex.}

### Plotting the graph of a quadratic function

1. Make a **table of values** (choose a sensible range of $x$).
2. Plot the points on graph paper with a **uniform scale**.
3. Join the points with a **smooth curve** (never use a ruler).
4. Label the curve and the axes.

\warning{Do not join the points with straight line segments. A parabola is **smooth** at the turning point.}

## 1.3 Sketching the Graph of a Quadratic Function

A **sketch** does not need a table of values. It needs only the **key features**.

\definition{To sketch $f(x) = ax^2 + bx + c$:
\center{**Step 1** Shape from $a$ (U or ∩)}
\center{**Step 2** $y$-intercept is $c$}
\center{**Step 3** $x$-intercepts: solve $f(x) = 0$ (factorise)}
\center{**Step 4** Axis of symmetry $x = \frac{p+q}{2}$ and the vertex}}

### Example 1: Sketching $f(x) = x^2 - 4x + 3$

- $a = 1 > 0$, so the graph is **U-shaped** with a **minimum point**.
- $y$-intercept: $f(0) = 3$, so the point is $(0, 3)$.
- $x$-intercepts: $x^2 - 4x + 3 = 0$

\center{$(x - 1)(x - 3) = 0$}
\center{$x = 1$ or $x = 3$}

- Axis of symmetry: $x = \dfrac{1 + 3}{2} = 2$.
- Vertex: $f(2) = 4 - 8 + 3 = -1$, so the minimum point is $(2, -1)$.

### Example 2: Sketching $f(x) = 6 - x - x^2$

- Rewrite: $f(x) = -x^2 - x + 6$. Here $a = -1 < 0$, so the graph is **∩-shaped** with a **maximum point**.
- $y$-intercept: $(0, 6)$.
- $x$-intercepts: $-x^2 - x + 6 = 0 \Rightarrow x^2 + x - 6 = 0 \Rightarrow (x + 3)(x - 2) = 0$, so $x = -3$ or $x = 2$.
- Axis of symmetry: $x = \dfrac{-3 + 2}{2} = -0.5$.
- Maximum value: $f(-0.5) = 6 + 0.5 - 0.25 = 6.25$, so the maximum point is $(-0.5,\ 6.25)$.

## 1.4 Quadratic Equations

\definition{A **quadratic equation** in one variable is an equation that can be written in the **general form** $ax^2 + bx + c = 0$, where $a \neq 0$.}

\definition{The **roots** of a quadratic equation are the values of the variable that **satisfy** the equation.}

- A quadratic equation has **at most two roots**.
- The two roots can be different, or they can be the same (equal roots).

### Forming a quadratic equation from a situation

**Example 3:** The length of a rectangle is $3\text{ cm}$ more than its width, $x$ cm. Its area is $28\text{ cm}^2$. Form a quadratic equation.

\center{Area = length × width}
\center{$x(x + 3) = 28$}
\center{$x^2 + 3x - 28 = 0$}

## 1.5 Solving Quadratic Equations

### Method 1: Factorisation

\definition{**Zero product property:** if $m \times n = 0$, then $m = 0$ or $n = 0$.}

**Steps:**

1. Write the equation in the form $ax^2 + bx + c = 0$ (**everything on one side, zero on the other**).
2. **Factorise** the left side.
3. Set **each factor equal to zero**.
4. Solve each linear equation.

**Example 4:** Solve $x^2 + 3x - 28 = 0$.

\center{$(x + 7)(x - 4) = 0$}
\center{$x = -7$ or $x = 4$}

For the rectangle in Example 3, a width cannot be negative, so the width is $4\text{ cm}$ and the length is $7\text{ cm}$. Check: $4 \times 7 = 28$ ✓.

**Example 5:** Solve $2x^2 = 5x + 3$.

\center{$2x^2 - 5x - 3 = 0$}
\center{$(2x + 1)(x - 3) = 0$}
\center{$x = -\dfrac{1}{2}$ or $x = 3$}

**Example 6 (no constant term):** Solve $3x^2 = 12x$.

\center{$3x^2 - 12x = 0$}
\center{$3x(x - 4) = 0$}
\center{$x = 0$ or $x = 4$}

\important{Do **not** divide both sides by $x$. You would lose the root $x = 0$. Always move everything to one side and factorise.}

**Example 7 (difference of two squares):** Solve $x^2 - 49 = 0$.

\center{$(x - 7)(x + 7) = 0 \Rightarrow x = \pm 7$}

### Method 2: Graphical method

\definition{The **roots** of $ax^2 + bx + c = 0$ are the **$x$-coordinates of the points where the graph of $f(x) = ax^2 + bx + c$ meets the $x$-axis** (where $f(x) = 0$).}

- Graph cuts the $x$-axis at **two points** → **two different roots**.
- Graph **touches** the $x$-axis at one point → **two equal roots**.
- Graph does **not** meet the $x$-axis → **no real roots**.

\info{*Extension — quadratic formula and discriminant.* For $ax^2 + bx + c = 0$:
\center{$x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$}
$b^2 - 4ac > 0$: two different roots. $b^2 - 4ac = 0$: equal roots. $b^2 - 4ac < 0$: no real roots. Use it when the expression does not factorise nicely.}

### Solving problems involving quadratic equations

Follow the four steps: **understand** the problem → **plan** (form the equation) → **carry out** (solve) → **check** (reject roots that do not make sense, e.g. negative lengths).

**Example 8:** The product of two consecutive positive integers is $72$. Find the integers.

- Let the integers be $n$ and $n + 1$. Then $n(n + 1) = 72 \Rightarrow n^2 + n - 72 = 0$.
- $(n + 9)(n - 8) = 0$, so $n = -9$ (rejected, not positive) or $n = 8$.
- The integers are **8 and 9**.

## Self-Check 1

1. State $a$, $b$, $c$ for $5 - 3x + 2x^2$.
2. Solve $x^2 - 5x + 6 = 0$.
3. Sketch features of $f(x) = x^2 - 2x - 8$: roots, $y$-intercept, axis, vertex.

**Answers:** 1) $a = 2,\ b = -3,\ c = 5$. 2) $x = 2$ or $x = 3$. 3) roots $-2$ and $4$; $y$-intercept $-8$; axis $x = 1$; vertex $(1, -9)$.

## Wrapping Up

\tip{**In summary:** the sign of $a$ decides the shape, $c$ is the $y$-intercept, and the roots are the $x$-intercepts. To solve, move everything to one side, factorise, set each factor to zero, and **check that each root makes sense** in the situation.}

---

# Chapter 2: Number Bases

## 2.1 What Is a Number Base?

\definition{A **number base** tells us how many digits we use and what each place value is worth. In **base $n$**, the digits are $0, 1, \ldots, n-1$ and the place values are powers of $n$.}

- Our everyday system is **base 10** (denary). Place values: $\ldots, 10^3, 10^2, 10^1, 10^0$.
- A subscript shows the base: $1101_2$ is read "one one zero one, base two".
- In this chapter bases are **2 to 10**.

| Base | Digits allowed |
| --- | --- |
| 2 | 0, 1 |
| 3 | 0, 1, 2 |
| 5 | 0, 1, 2, 3, 4 |
| 8 | 0 to 7 |
| 10 | 0 to 9 |

\warning{A digit can **never be equal to or larger than the base**. So $253_5$ is **not valid** (the digit 5 is not allowed in base 5).}

### Place value and digit value

For $1\,2\,0\,3_4$ reading from the right, the place values are $4^0, 4^1, 4^2, 4^3$.

| Digit | 1 | 2 | 0 | 3 |
| --- | --- | --- | --- | --- |
| Place value | $4^3$ | $4^2$ | $4^1$ | $4^0$ |
| Value of digit | $1 \times 64$ | $2 \times 16$ | $0 \times 4$ | $3 \times 1$ |

## 2.2 Converting Between Bases

### From base $n$ to base 10 (expand)

**Example 1:** Convert $1101_2$ to base 10.

\center{$1101_2 = 1(2^3) + 1(2^2) + 0(2^1) + 1(2^0)$}
\center{$= 8 + 4 + 0 + 1 = 13_{10}$}

**Example 2:** Convert $213_4$ to base 10.

\center{$213_4 = 2(16) + 1(4) + 3(1) = 39_{10}$}

### From base 10 to base $n$ (repeated division)

\definition{Divide the number by $n$ again and again, writing down the **remainders**. Stop when the quotient is 0. Read the remainders **from bottom to top**.}

**Example 3:** Convert $45_{10}$ to base 2.

| Division | Quotient | Remainder |
| --- | --- | --- |
| $45 \div 2$ | 22 | **1** |
| $22 \div 2$ | 11 | **0** |
| $11 \div 2$ | 5 | **1** |
| $5 \div 2$ | 2 | **1** |
| $2 \div 2$ | 1 | **0** |
| $1 \div 2$ | 0 | **1** |

Reading the remainders upwards: $45_{10} = 101101_2$.

\important{The remainders are read from **bottom to top**. Reading top to bottom is the most common mistake.}

### From one base to another (not base 10)

Go **via base 10**: base $m$ → base 10 → base $n$.

**Example 4:** Convert $213_4$ to base 6.

- $213_4 = 39_{10}$ (from Example 2).
- $39 \div 6 = 6$ remainder $3$; $6 \div 6 = 1$ remainder $0$; $1 \div 6 = 0$ remainder $1$.
- Reading upwards: $213_4 = 103_6$. Check: $1(36) + 0 + 3 = 39$ ✓.

\tip{**Shortcut between base 2 and base 8 or base 4:** group binary digits in 3s (for base 8) or 2s (for base 4), starting from the right. For example $101\,101_2 = 55_8$ because $101_2 = 5$.}

## 2.3 Operations on Numbers in Base $n$

### Addition

Add column by column from the right. If a column total is **$n$ or more**, write the remainder in that column and **carry the quotient**.

**Example 5:** $1101_2 + 1011_2$

| Column (right to left) | Working |
| --- | --- |
| 1st | $1 + 1 = 2 = 10_2$ → write 0, carry 1 |
| 2nd | $0 + 1 + 1 = 2$ → write 0, carry 1 |
| 3rd | $1 + 0 + 1 = 2$ → write 0, carry 1 |
| 4th | $1 + 1 + 1 = 3 = 11_2$ → write 1, carry 1 |
| 5th | carry 1 → write 1 |

Answer: $11000_2$. Check: $13 + 11 = 24 = 11000_2$ ✓.

### Subtraction

If the top digit is smaller, **borrow 1 from the next column**. The borrowed 1 is worth **$n$** in the column to its right.

**Example 6:** $421_5 - 134_5$

- Units: $1 - 4$ is not possible. Borrow from the 5s column: $5 + 1 - 4 = 2$.
- Fives: now $1 - 3$ is not possible. Borrow from the 25s column: $5 + 1 - 3 = 3$.
- Twenty-fives: $3 - 1 = 2$.

Answer: $232_5$. Check: $111 - 44 = 67 = 232_5$ ✓.

\warning{When you borrow in base $n$, you borrow **$n$**, not 10.}

## 2.4 Problem Solving

**Example 7:** Find the value of $n$ if $123_n = 38_{10}$.

\center{$1(n^2) + 2(n) + 3 = 38$}
\center{$n^2 + 2n - 35 = 0$}
\center{$(n + 7)(n - 5) = 0$}

$n = 5$ (reject $-7$). Check: $25 + 10 + 3 = 38$ ✓. This links directly to **Chapter 1**.

## Self-Check 2

1. Convert $10110_2$ to base 10.
2. Convert $100_{10}$ to base 5.
3. Calculate $234_5 + 123_5$.

**Answers:** 1) $22$. 2) $400_5$. 3) $412_5$.

## Wrapping Up

\tip{**In summary:** to base 10, **expand** with powers of the base. From base 10, **divide repeatedly** and read remainders **upwards**. Between two non-10 bases, go **via base 10**. In calculations, carry and borrow in units of the base.}

---

# Chapter 3: Logical Reasoning

## 3.1 Statements

\definition{A **statement** is a sentence that is **either true or false, but not both**.}

| Sentence | Statement? | Truth value |
| --- | --- | --- |
| $5 + 3 = 8$ | Yes | True |
| A triangle has 4 sides. | Yes | False |
| Is $7$ a prime number? | No (question) | — |
| Close the door! | No (command) | — |
| $x + 2 = 5$ | No (depends on $x$) | — |
| Durians are delicious. | No (opinion) | — |

\important{A sentence with an **unknown** ($x$), a **question**, a **command**, an **exclamation** or an **opinion** is **not** a statement.}

### Quantifiers

\definition{A **quantifier** tells us **how many** objects satisfy a statement. Examples: **all**, **every**, **some**, **several**, **one of**, **part of**.}

- "**All** squares have four equal sides." (true)
- "**Some** prime numbers are even." (true: only 2)
- To show an "all" statement is **false**, we need only **one counter-example**.

### Negation

\definition{The **negation** of statement $p$, written $\sim p$, has the **opposite truth value** of $p$.}

| $p$ | $\sim p$ |
| --- | --- |
| True | False |
| False | True |

- $p$: "$12$ is a multiple of $5$." (False) → $\sim p$: "$12$ is **not** a multiple of $5$." (True)
- Negating quantifiers:
  - "**All** $A$ are $B$" → "**Some** $A$ are **not** $B$."
  - "**Some** $A$ are $B$" → "**No** $A$ is $B$." (or "none")

### Compound statements: "and" and "or"

| $p$ | $q$ | $p$ **and** $q$ | $p$ **or** $q$ |
| --- | --- | --- | --- |
| T | T | **T** | **T** |
| T | F | F | **T** |
| F | T | F | **T** |
| F | F | F | F |

- "**and**" is true **only when both** statements are true.
- "**or**" is false **only when both** statements are false.

\tip{Think of "and" as *strict* (needs both) and "or" as *generous* (needs at least one).}

### Implications

\definition{**Implication** "if $p$, then $q$": $p$ is the **antecedent** (hypothesis) and $q$ is the **consequent** (conclusion).}

\definition{**"$p$ if and only if $q$"** means **two** implications:
\center{(i) If $p$, then $q$}
\center{(ii) If $q$, then $p$}
Both must be true for the "if and only if" statement to be true.}

### Converse, inverse and contrapositive

Starting from the implication "**If $p$, then $q$**":

| Name | Form | Example (starting from "If $x > 5$, then $x > 3$") |
| --- | --- | --- |
| Original | If $p$, then $q$ | If $x > 5$, then $x > 3$. (True) |
| **Converse** | If $q$, then $p$ | If $x > 3$, then $x > 5$. (False, e.g. $x = 4$) |
| **Inverse** | If $\sim p$, then $\sim q$ | If $x \le 5$, then $x \le 3$. (False, e.g. $x = 4$) |
| **Contrapositive** | If $\sim q$, then $\sim p$ | If $x \le 3$, then $x \le 5$. (True) |

\important{An implication and its **contrapositive** always have the **same truth value**. The converse and inverse are **not** guaranteed to be true even when the original is true.}

To **disprove** an implication, give a **counter-example**: a case where $p$ is true but $q$ is false.

## 3.2 Arguments

\definition{An **argument** is a set of statements. The statements given are the **premises**; the statement that follows from them is the **conclusion**.}

### Deductive arguments (general → specific)

A deductive argument is **valid** if the conclusion **necessarily follows** from the premises. It is **sound** if it is valid **and** all premises are true.

| | Form I | Form II | Form III |
| --- | --- | --- | --- |
| Premise 1 | All $A$ are $B$. | If $p$, then $q$. | If $p$, then $q$. |
| Premise 2 | $C$ is $A$. | $p$ is true. | $\sim q$ is true. |
| Conclusion | $C$ is $B$. | $q$ is true. | $\sim p$ is true. |

**Example 1 (Form I):** All multiples of 4 are even. 20 is a multiple of 4. **Conclusion:** 20 is even.

**Example 2 (Form II):** If it rains, the field is wet. It rains. **Conclusion:** the field is wet.

**Example 3 (Form III):** If it rains, the field is wet. The field is **not** wet. **Conclusion:** it did **not** rain.

\warning{Valid does not mean true. "All birds can fly. A penguin is a bird. So a penguin can fly." is **valid** in form but **not sound**, because Premise 1 is false.}

### Inductive arguments (specific → general)

\definition{An **inductive argument** uses **specific cases or patterns** to reach a **general conclusion** (a conjecture).}

- It is **strong** if the premises make the conclusion **very likely**.
- It is **weak** if the premises make the conclusion **unlikely**.
- It is **cogent** if it is strong **and** all premises are true; otherwise **uncogent**.

**Example 4:** $1^3 = 1$, $1^3 + 2^3 = 9$, $1^3 + 2^3 + 3^3 = 36$. The totals $1, 9, 36$ are perfect squares. **Conclusion:** the sum of the first $n$ cubes is a perfect square. (Strong inductive argument.)

**Example 5:** My three friends from Class 4A like football. **Conclusion:** everyone in Class 4A likes football. (Weak: a tiny sample.)

\info{A **conjecture** can be disproved by one counter-example, but **cannot be proved** just by checking more examples. Only a deductive argument can prove it.}

## Self-Check 3

1. Is "$2x - 1 = 7$" a statement? Why?
2. Write the converse and the contrapositive of "If a shape is a square, then it is a rectangle."
3. Complete the argument: *Premise 1: If $x$ is even, then $x^2$ is even. Premise 2: $x^2 = 15$ is not even.* Conclusion?

**Answers:** 1) No, it contains an unknown $x$. 2) Converse: "If a shape is a rectangle, then it is a square." Contrapositive: "If a shape is not a rectangle, then it is not a square." 3) $x$ is **not** even (Form III).

## Wrapping Up

\tip{**In summary:** a statement is true or false (never both). "And" needs both, "or" needs one. Remember the **contrapositive** always matches the original. In arguments, *deductive* = general → specific (valid/sound) and *inductive* = specific → general (strong/cogent).}

---

# Chapter 4: Operations on Sets

## Quick Recap of Set Notation

| Symbol | Meaning |
| --- | --- |
| $\xi$ | Universal set (all elements under discussion) |
| $\in$, $\notin$ | is an element of, is not an element of |
| $\emptyset$ or $\{\ \}$ | Empty set |
| $A \subset B$ | $A$ is a subset of $B$ |
| $A'$ | Complement of $A$ (elements in $\xi$ but **not** in $A$) |
| $n(A)$ | Number of elements in $A$ |
| $\cap$ | Intersection |
| $\cup$ | Union |

\important{Always read the **universal set** $\xi$ first. Complements $A'$ only make sense relative to $\xi$.}

## 4.1 Intersection of Sets

\definition{The **intersection** of sets $A$ and $B$, written $A \cap B$, is the set of elements that belong to **both** $A$ **and** $B$.}

- In a Venn diagram, $A \cap B$ is the **overlapping region** of the two circles.
- If $A \subset B$, then $A \cap B = A$.
- If $A$ and $B$ have no common element (**disjoint sets**), then $A \cap B = \emptyset$.
- The word "**and**" in a question usually means intersection.

**Example 1:** $\xi = \{1, 2, 3, \ldots, 10\}$, $A = \{2, 3, 5, 7\}$ (prime numbers), $B = \{1, 3, 5, 7, 9\}$ (odd numbers).

\center{$A \cap B = \{3, 5, 7\}$, so $n(A \cap B) = 3$}

### Three sets

$P \cap Q \cap R$ is the region common to **all three** circles. In a three-circle Venn diagram there are **8 regions** (including the region outside all circles).

## 4.2 Union of Sets

\definition{The **union** of sets $A$ and $B$, written $A \cup B$, is the set of elements that belong to $A$ **or** $B$ **or both**.}

- In a Venn diagram, $A \cup B$ is the **whole area covered by both circles**.
- If $A \subset B$, then $A \cup B = B$.
- Each element is listed **only once** in a union.

\center{$A \cup B = \{1, 2, 3, 5, 7, 9\}$ (from Example 1)}

\definition{**Counting formula:**
\center{$n(A \cup B) = n(A) + n(B) - n(A \cap B)$}}

We subtract $n(A \cap B)$ because the overlapping elements were counted **twice**.

Check with Example 1: $4 + 5 - 3 = 6$ ✓.

## 4.3 Combined Operations on Sets

### Complement of a union or intersection

| Expression | Meaning | From Example 1 |
| --- | --- | --- |
| $(A \cup B)'$ | Not in $A$ **and** not in $B$ (outside both circles) | $\{4, 6, 8, 10\}$ |
| $(A \cap B)'$ | Everything except the overlap | $\{1, 2, 4, 6, 8, 9, 10\}$ |
| $A' \cap B$ | In $B$ but not in $A$ | $\{1, 9\}$ |
| $A \cap B'$ | In $A$ but not in $B$ | $\{2\}$ |

\info{**De Morgan's laws** (useful for checking): $(A \cup B)' = A' \cap B'$ and $(A \cap B)' = A' \cup B'$.}

### Working with three sets

**Example 2:** $\xi = \{1, 2, \ldots, 10\}$, $P = \{1, 2, 3, 4, 5, 6\}$, $Q = \{4, 5, 6, 7, 8\}$, $R = \{2, 4, 6, 8, 10\}$.

- $P \cap Q = \{4, 5, 6\}$, $P \cap R = \{2, 4, 6\}$, $Q \cap R = \{4, 6, 8\}$, $P \cap Q \cap R = \{4, 6\}$.
- $(P \cup Q) \cap R$: $P \cup Q = \{1, \ldots, 8\}$, so the answer is $\{2, 4, 6, 8\}$.
- $P \cap (Q \cup R)$: $Q \cup R = \{4, 5, 6, 7, 8, 10\}$, so the answer is $\{4, 5, 6\}$.
- $(P \cap Q) \cup R = \{2, 4, 5, 6, 8, 10\}$.

\warning{**Brackets change the answer.** $(P \cup Q) \cap R \neq P \cup (Q \cap R)$ in general. Work out the bracket first.}

**Tip for drawing a three-set Venn diagram:** fill in $P \cap Q \cap R$ **first**, then the pairwise overlaps (minus the centre), then the "only" regions, and finally the outside.

### Problem solving with Venn diagrams

**Example 3:** In a class of 40 pupils, 25 like football ($F$), 18 like basketball ($B$) and 8 like both.

(a) $n(F \cup B) = 25 + 18 - 8 = 35$.
(b) Pupils who like neither: $40 - 35 = 5$.
(c) Football only: $25 - 8 = 17$. Basketball only: $18 - 8 = 10$.
(d) Check: $17 + 8 + 10 + 5 = 40$ ✓.

## Self-Check 4

1. $A = \{a, b, c, d\}$, $B = \{c, d, e\}$. Find $A \cap B$ and $A \cup B$.
2. If $n(A) = 12$, $n(B) = 9$, $n(A \cap B) = 4$, find $n(A \cup B)$.
3. If $n(\xi) = 30$, $n(A \cup B) = 22$, find $n(A \cup B)'$.

**Answers:** 1) $\{c, d\}$; $\{a, b, c, d, e\}$. 2) $17$. 3) $8$.

## Wrapping Up

\tip{**In summary:** $\cap$ = "and" (overlap), $\cup$ = "or" (everything), $'$ = "not". Use $n(A \cup B) = n(A) + n(B) - n(A \cap B)$, and **fill Venn diagrams from the centre outwards**.}

---

# Chapter 5: Network in Graph Theory

## 5.1 Graphs and Networks

\definition{A **graph** consists of **vertices** (points) joined by **edges** (lines or curves). A **network** is a graph used to represent a real situation such as roads, flights or friendships.}

- $V$ = set of vertices; $n(V)$ = number of vertices.
- $E$ = set of edges; $n(E)$ = number of edges. An edge is written by its end vertices, e.g. $(A, B)$.

**Example:** $V = \{A, B, C, D\}$, $E = \{(A,B), (A,C), (B,C), (C,D)\}$, so $n(V) = 4$ and $n(E) = 4$.

### Degree of a vertex

\definition{The **degree** of a vertex is the **number of edges** that meet at that vertex. A **loop** adds **2** to the degree of its vertex.}

| Vertex | $A$ | $B$ | $C$ | $D$ |
| --- | --- | --- | --- | --- |
| Degree | 2 | 2 | 3 | 1 |

\definition{**Sum of degrees = 2 × number of edges.**
\center{$\sum \text{degrees} = 2 \times n(E)$}}

Check: $2 + 2 + 3 + 1 = 8 = 2 \times 4$ ✓. Every edge has two ends, so it is counted twice.

\tip{The sum of all degrees is **always even**. If you get an odd total, you have miscounted.}

## 5.2 Types of Graphs

| Type | Description |
| --- | --- |
| **Simple graph** | No loops and no multiple edges |
| **Multiple edges** | Two or more edges joining the **same pair** of vertices |
| **Loop** | An edge that starts and ends at the **same vertex** |
| **Directed graph** | Edges have **arrows** showing direction |
| **Weighted graph** | Each edge has a **number** (distance, cost, time) |

### Directed graphs: in-degree and out-degree

- **In-degree** of a vertex = number of edges **coming in** (arrows pointing to it).
- **Out-degree** of a vertex = number of edges **going out**.
- **Sum of in-degrees = sum of out-degrees = number of edges.**

### Weighted graphs

The **weight** of a path is the **sum of the weights** of its edges. To find the **shortest path** (least total weight) between two vertices, list the possible paths and compare their totals.

**Example 4:** Paths from $P$ to $S$: $P \to Q \to S$ with weights $4 + 7 = 11$, or $P \to R \to S$ with weights $5 + 3 = 8$. The shortest path is $P \to R \to S$ with total weight $8$.

## 5.3 Subgraphs and Trees

\definition{A **subgraph** is a graph formed from **some of the vertices and edges** of another graph.}

\definition{A **tree** is a **simple, connected graph with no cycle** (no closed path).}

- A tree with $n$ vertices has exactly **$n - 1$ edges**.
- A tree is a subgraph if it is drawn using part of a larger graph.

\info{*Extension:* a **spanning tree** is a tree subgraph that includes **all** vertices of the original graph. The spanning tree with the smallest total weight is the **minimum spanning tree**.}

\important{A **subgraph must only use vertices and edges that exist in the original graph**, and each edge must keep both its end vertices.}

## Self-Check 5

1. A graph has edges $(A,B), (B,C), (C,D), (D,A), (A,C)$. Give the degree of each vertex.
2. A simple graph has 5 vertices and degrees $2, 3, 3, 2, 2$. How many edges?
3. A tree has 9 vertices. How many edges?

**Answers:** 1) $A = 3, B = 2, C = 3, D = 2$. 2) $12 \div 2 = 6$ edges. 3) $8$.

## Wrapping Up

\tip{**In summary:** degree = edges at a vertex, loops count twice, and the **sum of degrees is twice the number of edges**. Know the five graph types (simple, multiple edges/loops, directed, weighted) and that a tree with $n$ vertices has $n - 1$ edges.}

---

# Chapter 6: Linear Inequalities in Two Variables

## 6.1 Linear Inequalities in Two Variables

\definition{A **linear inequality in two variables** has the form $ax + by > c$ (or $<$, $\ge$, $\le$), where $a$, $b$, $c$ are constants and $x$, $y$ are variables.}

### Drawing the boundary line

| Symbol | Line type | Points on the line |
| --- | --- | --- |
| $>$ or $<$ | **Dashed** line | **Not** included |
| $\ge$ or $\le$ | **Solid** line | **Included** |

### Deciding which side to shade

1. Draw the line $ax + by = c$ (dashed or solid).
2. Choose a **test point** not on the line (the origin $(0,0)$ is easiest).
3. Substitute into the inequality. If it is **true**, shade the side **with** the test point. If **false**, shade the **other** side.

**Quick rules** (when $y$ is the subject):

- $y > mx + c$ or $y \ge mx + c$ → region **above** the line.
- $y < mx + c$ or $y \le mx + c$ → region **below** the line.
- $x > k$ → region to the **right** of $x = k$; $x < k$ → region to the **left**.

**Example 1:** Show the region for $y \ge 2x - 1$.

- Boundary $y = 2x - 1$, **solid** (because $\ge$). Points: $(0, -1)$ and $(1, 1)$.
- Test $(0, 0)$: $0 \ge -1$ is true, so shade the side containing the origin (above the line).

\warning{If the origin lies **on** the line (for example $y = 2x$), you **cannot** use it as the test point. Choose another point such as $(1, 0)$.}

### Writing an inequality from a graph

- Find the **equation of the boundary line** ($y = mx + c$ or $x = k$).
- Dashed → $>$ or $<$; solid → $\ge$ or $\le$.
- Pick a point in the shaded region and check which direction makes it true.

## 6.2 Systems of Linear Inequalities in Two Variables

\definition{The **solution region** of a system is the region where the shaded areas of **all** the inequalities **overlap**. Every point in it satisfies all the inequalities.}

**Example 2:** Show the region satisfying all of $y \ge 1$, $x + y \le 5$ and $y \le x + 1$.

- Draw $y = 1$ (solid), $x + y = 5$ (solid) and $y = x + 1$ (solid).
- The solution region is the triangle with vertices found by solving pairs of lines:
  - $y = 1$ and $y = x + 1$: $(0, 1)$
  - $y = 1$ and $x + y = 5$: $(4, 1)$
  - $y = x + 1$ and $x + y = 5$: $x + (x + 1) = 5 \Rightarrow x = 2$, so $(2, 3)$
- Check with test point $(2, 2)$: $2 \ge 1$ ✓, $4 \le 5$ ✓, $2 \le 3$ ✓. So $(2,2)$ is in the region.

### Real-life problems

**Example 3:** A canteen sells $x$ plates of nasi lemak and $y$ plates of mee goreng. It sells at most 50 plates, nasi lemak is at least 3 times mee goreng, and there are at least 5 plates of mee goreng.

\center{$x + y \le 50$,   $x \ge 3y$,   $y \ge 5$}

Can the canteen sell 30 nasi lemak and 10 mee goreng? $x + y = 40 \le 50$ ✓; $30 \ge 30$ ✓; $10 \ge 5$ ✓. **Yes**, and the point lies on the boundary $x = 3y$, so it is allowed because that line is solid.

\important{Translate words carefully: "**at most**" → $\le$; "**at least**" → $\ge$; "**more than**" → $>$; "**less than**" → $<$. Also, if $x$ and $y$ count objects, they are usually **whole numbers $\ge 0$**.}

## Self-Check 6

1. Should the line for $2x + y > 6$ be solid or dashed?
2. Is $(1, 3)$ in the region of $y \le 2x + 1$?
3. Write the inequality: "total of $x$ pens (RM2 each) and $y$ books (RM5 each) costs at most RM40".

**Answers:** 1) Dashed. 2) $3 \le 3$ is true, so yes (on the solid boundary). 3) $2x + 5y \le 40$.

## Wrapping Up

\tip{**In summary:** dashed for $>$ and $<$, solid for $\ge$ and $\le$; test a point to choose the side; for a system, the answer is the **overlap** of all regions. Convert "at most / at least" to $\le$ / $\ge$ correctly.}

---

# Chapter 7: Graphs of Motion

## 7.1 Distance-Time Graphs

\definition{A **distance-time graph** shows the **distance from a fixed point** (vertical axis) against **time** (horizontal axis).}

### Reading the graph

| Feature of the graph | Meaning |
| --- | --- |
| Straight line sloping **up** | Moving away at **constant speed** |
| **Horizontal** line | **Stationary** (speed = 0) |
| Straight line sloping **down** | **Returning** towards the starting point |
| **Steeper** line | **Faster** |
| Curve | Speed is changing |

\definition{**Speed = gradient of the distance-time graph.**
\center{$\text{Speed} = \dfrac{\text{change in distance}}{\text{change in time}}$}
\center{$\text{Average speed} = \dfrac{\text{total distance travelled}}{\text{total time taken}}$}}

### Example 1

Ali cycles from home: 0 → 60 km in the first hour; rests from $t = 1$ to $t = 1.5$ h; then returns home, arriving at $t = 3$ h.

- Speed in the first hour: $\dfrac{60}{1} = 60\text{ km/h}$.
- Rest: gradient 0, so speed $= 0$.
- Return: $\dfrac{60}{3 - 1.5} = 40\text{ km/h}$ (the gradient is negative, but speed is positive).
- Total distance travelled $= 60 + 60 = 120\text{ km}$; total time $= 3\text{ h}$.
- Average speed $= \dfrac{120}{3} = 40\text{ km/h}$.

\important{The **total distance travelled** includes the journey back ($60 + 60 = 120$ km), even though Ali ends where he started. Do **not** use the final position as the distance travelled.}

\tip{**Unit conversion:** km/h → m/s: divide by $3.6$. m/s → km/h: multiply by $3.6$. For example $72\text{ km/h} = 20\text{ m/s}$.}

## 7.2 Speed-Time Graphs

\definition{A **speed-time graph** shows **speed** (vertical axis) against **time** (horizontal axis).}

| Feature of the graph | Meaning |
| --- | --- |
| Line sloping **up** | **Acceleration** (speeding up) |
| **Horizontal** line | **Uniform (constant) speed**, acceleration $= 0$ |
| Line sloping **down** | **Deceleration** (slowing down) |
| Line on the time axis | Stationary |

\definition{**Acceleration = gradient of the speed-time graph.**
\center{$a = \dfrac{v - u}{t}$   (units: $\text{m s}^{-2}$)}
**Distance travelled = area under the speed-time graph.**}

- Rectangle: $\text{length} \times \text{width}$.
- Triangle: $\tfrac{1}{2} \times \text{base} \times \text{height}$.
- Trapezium: $\tfrac{1}{2}(a + b) \times h$ where $a$, $b$ are the **parallel sides** (which are vertical sides if time is on the horizontal axis).

### Example 2

A car speeds up from rest to $12\text{ m/s}$ in $4$ s, travels at $12\text{ m/s}$ for $6$ s, then slows to a stop in $4$ s.

- Acceleration (0 to 4 s): $\dfrac{12 - 0}{4} = 3\text{ m s}^{-2}$.
- Uniform speed from $t = 4$ to $t = 10$: acceleration $= 0$.
- Deceleration: $\dfrac{0 - 12}{4} = -3\text{ m s}^{-2}$, so the **deceleration is $3\text{ m s}^{-2}$**.
- Distance $= \tfrac{1}{2}(4)(12) + 6(12) + \tfrac{1}{2}(4)(12) = 24 + 72 + 24 = 120\text{ m}$.
- Average speed $= \dfrac{120}{14} \approx 8.57\text{ m/s}$.

### Example 3 (finding an unknown speed)

A particle accelerates from rest to $v\text{ m/s}$ in $5$ s, then moves at $v\text{ m/s}$ for $10$ s. The distance travelled is $175$ m. Find $v$.

\center{$\tfrac{1}{2}(5)(v) + 10v = 175$}
\center{$12.5v = 175 \Rightarrow v = 14\text{ m/s}$}

\warning{A **negative gradient** on a speed-time graph means **deceleration**. In a **distance-time graph** it means **moving back**. The same shape means different things on each graph, so always check the axes first.}

## Self-Check 7

1. A distance-time graph rises from $(0, 0)$ to $(2, 90)$. Find the speed in km/h.
2. A speed-time graph goes from $(0, 4)$ to $(8, 20)$. Find the acceleration.
3. Find the distance for a constant speed of $15\text{ m/s}$ over $12$ s.

**Answers:** 1) $45\text{ km/h}$. 2) $\dfrac{20 - 4}{8} = 2\text{ m s}^{-2}$. 3) $180\text{ m}$.

## Wrapping Up

\tip{**In summary:** distance-time gradient = **speed**; speed-time gradient = **acceleration**; speed-time **area** = **distance**. Check axes and units, and remember average speed = total distance ÷ total time.}

---

# Chapter 8: Measures of Dispersion for Ungrouped Data

## 8.1 Dispersion

\definition{**Dispersion** describes how **spread out** the values in a set of data are. Measures of dispersion include the **range**, **interquartile range**, **variance** and **standard deviation**.}

### Ways to display data

- **Dot plot:** one dot per data value above a number line. Easy to see clusters and outliers.
- **Stem-and-leaf plot:** the **stem** holds the leading digits, the **leaf** holds the last digit. Always include a **key** (e.g. $2\,|\,5$ means $25$).
- **Box plot:** a box from $Q_1$ to $Q_3$ with a line at the median, and whiskers to the minimum and maximum.

## 8.2 Measures of Dispersion

### Range

\center{$\text{Range} = \text{largest value} - \text{smallest value}$}

### Quartiles and interquartile range (IQR)

Steps (as in the textbook):

1. Arrange data in **ascending order**.
2. Find the **median** ($Q_2$).
3. Split the data into the part **before** and the part **after** the median (**exclude the median itself** when the number of data is odd).
4. $Q_1$ = median of the lower part; $Q_3$ = median of the upper part.

\center{$\text{IQR} = Q_3 - Q_1$}

**Example 1:** Data: $11, 14, 14, 17, 19, 20, 20, 21, 22$ ($n = 9$).

- Median $= 19$. Lower part: $11, 14, 14, 17$ → $Q_1 = \dfrac{14 + 14}{2} = 14$. Upper part: $20, 20, 21, 22$ → $Q_3 = \dfrac{20 + 21}{2} = 20.5$.
- $\text{IQR} = 20.5 - 14 = 6.5$ ✓ (matches the textbook).

**Example 2:** Data: $2, 4, 4, 4, 5, 5, 7, 9$ ($n = 8$).

- Median $= \dfrac{4 + 5}{2} = 4.5$. $Q_1 = \dfrac{4 + 4}{2} = 4$, $Q_3 = \dfrac{5 + 7}{2} = 6$.
- Range $= 9 - 2 = 7$; $\text{IQR} = 6 - 4 = 2$.

\info{The **IQR** measures the spread of the **middle 50%** of the data, so it is **not affected by extreme values** (outliers). The **range** is strongly affected by them.}

### Variance and standard deviation

\definition{For ungrouped data $x_1, x_2, \ldots, x_N$ with mean $\mu$:
\center{$\mu = \dfrac{\sum x}{N}$}
\center{$\sigma^2 = \dfrac{\sum (x - \mu)^2}{N} = \dfrac{\sum x^2}{N} - \mu^2$}
\center{$\sigma = \sqrt{\sigma^2}$ (standard deviation)}}

For data with frequencies $f$: $\sigma^2 = \dfrac{\sum f(x - \mu)^2}{\sum f} = \dfrac{\sum f x^2}{\sum f} - \mu^2$.

**Example 3:** Data from Example 2: $2, 4, 4, 4, 5, 5, 7, 9$.

- $\mu = \dfrac{40}{8} = 5$.
- $\sum x^2 = 4 + 16 + 16 + 16 + 25 + 25 + 49 + 81 = 232$.
- $\sigma^2 = \dfrac{232}{8} - 5^2 = 29 - 25 = 4$.
- $\sigma = \sqrt{4} = 2$.

\important{**Standard deviation** is the square root of the variance, so it has the **same units** as the data. Variance has squared units. Do not forget the final square root.}

### Comparing two sets of data

A **smaller standard deviation** means the data are **closer to the mean** and are more **consistent**. A larger one means more spread out.

## 8.3 Effects of Changing the Data

| Change to every value | Mean | Range / IQR | Standard deviation | Variance |
| --- | --- | --- | --- | --- |
| **Add** $k$ | $+k$ | unchanged | unchanged | unchanged |
| **Subtract** $k$ | $-k$ | unchanged | unchanged | unchanged |
| **Multiply** by $k$ | $\times k$ | $\times k$ | $\times k$ | $\times k^2$ |
| **Divide** by $k$ | $\div k$ | $\div k$ | $\div k$ | $\div k^2$ |

(Using $k > 0$; if $k < 0$ the spread measures are multiplied by $|k|$.)

**Example 4:** A set of data has mean $5$ and standard deviation $2$. Every value is multiplied by $3$ and then $1$ is added. New mean $= 5 \times 3 + 1 = 16$. New standard deviation $= 2 \times 3 = 6$ (adding $1$ does not change spread).

## Self-Check 8

1. Find the range and IQR of $3, 5, 6, 8, 9, 11, 14$.
2. Find the variance and standard deviation of $1, 3, 5, 7$.
3. Mean $= 10$, standard deviation $= 4$. Each value is divided by 2. State the new mean and standard deviation.

**Answers:** 1) Range $11$; median $8$, $Q_1 = 5$, $Q_3 = 11$, IQR $6$. 2) $\mu = 4$, $\sigma^2 = \dfrac{1 + 9 + 25 + 49}{4} - 16 = 5$, $\sigma = \sqrt{5} \approx 2.24$. 3) mean $5$, SD $2$.

## Wrapping Up

\tip{**In summary:** range is simple but sensitive to outliers; IQR $= Q_3 - Q_1$ is more reliable; $\sigma^2 = \dfrac{\sum x^2}{N} - \mu^2$. Adding a constant shifts the mean only; multiplying scales both the mean **and** the spread.}

---

# Chapter 9: Probability of Combined Events

## 9.1 Combined Events

\definition{A **combined event** is formed by joining two or more events using "**and**" (both occur) or "**or**" (at least one occurs).}

- Probability of event $A$: $P(A) = \dfrac{n(A)}{n(S)}$ where $S$ is the sample space.
- $0 \le P(A) \le 1$, and $P(A') = 1 - P(A)$.
- "$A$ and $B$" is $A \cap B$; "$A$ or $B$" is $A \cup B$.

## 9.2 Dependent and Independent Events

\definition{Two events are **independent** if the occurrence of one **does not affect** the probability of the other. Otherwise they are **dependent**.}

\definition{**Independent events:**
\center{$P(A \cap B) = P(A) \times P(B)$}}

**Example 1:** Roll a die and toss a coin. $P(\text{6 and head}) = \dfrac{1}{6} \times \dfrac{1}{2} = \dfrac{1}{12}$.

### Dependent events (without replacement)

When items are drawn **without replacement**, the total and the contents **change** after the first draw.

**Example 2:** A bag has 5 red and 3 blue balls. Two balls are drawn one after another **without replacement**. Find $P(\text{both red})$.

\center{$P = \dfrac{5}{8} \times \dfrac{4}{7} = \dfrac{20}{56} = \dfrac{5}{14}$}

If the first ball were **replaced**, the events would be independent: $\dfrac{5}{8} \times \dfrac{5}{8} = \dfrac{25}{64}$.

\warning{"With replacement" → events are **independent** (probabilities unchanged). "Without replacement" → events are **dependent** (reduce numerator and denominator).}

## 9.3 Mutually Exclusive and Non-Mutually Exclusive Events

\definition{Events are **mutually exclusive** if they **cannot occur at the same time**: $A \cap B = \emptyset$. Otherwise they are **non-mutually exclusive**.}

\definition{**Mutually exclusive:**
\center{$P(A \cup B) = P(A) + P(B)$}
**Non-mutually exclusive:**
\center{$P(A \cup B) = P(A) + P(B) - P(A \cap B)$}}

**Example 3 (mutually exclusive):** Roll a die. $P(\text{even or 5}) = \dfrac{3}{6} + \dfrac{1}{6} = \dfrac{4}{6} = \dfrac{2}{3}$ (a number cannot be both even and 5).

**Example 4 (non-mutually exclusive):** Roll a die. $A$ = even $= \{2, 4, 6\}$, $B$ = greater than 3 $= \{4, 5, 6\}$, $A \cap B = \{4, 6\}$.

\center{$P(A \cup B) = \dfrac{3}{6} + \dfrac{3}{6} - \dfrac{2}{6} = \dfrac{4}{6} = \dfrac{2}{3}$}

Check by listing: $A \cup B = \{2, 4, 5, 6\}$, which is $4$ outcomes ✓.

## 9.4 Applications

**"At least one"** problems are easiest using the complement:

\center{$P(\text{at least one}) = 1 - P(\text{none})$}

**Example 5:** The probability that Aina is late is $0.2$ and the probability that Bala is late is $0.1$, independently. 

- $P(\text{both late}) = 0.2 \times 0.1 = 0.02$.
- $P(\text{neither late}) = 0.8 \times 0.9 = 0.72$.
- $P(\text{at least one late}) = 1 - 0.72 = 0.28$.

## Self-Check 9

1. A fair coin is tossed twice. Find $P(\text{two heads})$.
2. A card is drawn from 10 numbered 1 to 10. Find $P(\text{multiple of 3 or multiple of 5})$.
3. Bag: 4 red, 6 green. Two drawn without replacement. Find $P(\text{both green})$.

**Answers:** 1) $\dfrac{1}{4}$. 2) $\{3, 6, 9, 5, 10\}$ is $\dfrac{5}{10} = \dfrac{1}{2}$ (mutually exclusive). 3) $\dfrac{6}{10} \times \dfrac{5}{9} = \dfrac{1}{3}$.

## Wrapping Up

\tip{**In summary:** "and" → multiply (independent) and be careful with dependent events; "or" → add, and **subtract the overlap** when the events are not mutually exclusive. Use the complement for "at least one".}

---

# Chapter 10: Consumer Mathematics: Financial Management

## 10.1 Financial Planning and Management

\definition{**Financial management** is the process of managing money from **sources of income** into **savings, expenses, protection and investment**.}

### The five steps of the financial management process

| Step | What to do |
| --- | --- |
| 1. **Setting goals** | Decide what you want to achieve and prioritise |
| 2. **Evaluating financial status** | Look at assets, liabilities and outstanding payments |
| 3. **Creating a financial plan** | Plan income, expenses and savings |
| 4. **Carrying out the financial plan** | Follow the plan; compare planned and actual spending |
| 5. **Reviewing and revising** | Adjust the plan when circumstances change |

### Step 1: Setting goals

- **Short-term goals:** achieved in **less than 1 year** (e.g. buying a laptop or phone).
- **Long-term goals:** usually take **more than 5 years** (e.g. retirement, children's education, a house).
- Prioritise **needs** (food, shelter, clothing) before **wants**.

\definition{**SMART goals:**
\center{**S**pecific · **M**easurable · **A**ttainable · **R**ealistic · **T**ime-bound}}

**Example 1:** Encik Yusuf plans a Family Day trip to Port Dickson in 6 months costing RM1 500. He saves RM250 a month from his RM2 500 income.

- **Specific:** a trip to a specific place. **Measurable:** he knows it costs RM1 500.
- **Attainable:** RM250 a month is affordable from RM2 500. **Realistic:** $6 \times 250 = \text{RM}1\,500$ ✓.
- **Time-bound:** within 6 months. So the goal follows the SMART concept.

\tip{**Monthly saving needed** $= \dfrac{\text{goal amount}}{\text{number of months}}$. For RM1 500 in 6 months: $\dfrac{1500}{6} = \text{RM}250$.}

### Step 2: Evaluating financial status

- **Assets:** things of value you own (cash, savings, fixed deposits, unit trusts, shares, property).
- **Liabilities:** what you owe (bank loans, credit card debts, unpaid bills).
- As a general guide, keep savings (an **emergency fund**) enough for basic needs for **at least six months**.

### Step 3: Creating a financial plan

| Cash inflows (income) | Cash outflows (expenses) |
| --- | --- |
| **Active income:** salary, allowance, commission | **Fixed expenses:** rent, insurance, loan and car instalments, credit card payments |
| **Passive income:** rent received, interest, dividends | **Variable expenses:** petrol, groceries, electricity and water bills |

\center{$\text{Cash flow} = \text{Total income} - \text{Total expenses}$}

- **Positive cash flow** (surplus): income > expenses.
- **Negative cash flow** (deficit): income < expenses.

**Example 2:** Mr Derrick earns RM3 000 active and RM1 000 passive income. Fixed expenses are RM1 350 and variable expenses are RM650.

\center{Cash flow $= 3000 + 1000 - 1350 - 650 = \text{RM}2\,000$ (positive)}

If he has no passive income and expenses rise by 60%: new expenses $= 160\% \times 2000 = \text{RM}3\,200$, so cash flow $= 3000 - 3200 = -\text{RM}200$ (negative). He may need to use credit facilities, which is risky.

\warning{The 60% increase in Example 2 applies to the **total expenses of RM2 000** ($1350 + 650$), not to the income. Always find the total expenses first.}

### Step 4: Carrying out the plan

- Compare **planned** and **actual** spending each month.
- If the actual amount is more than planned (e.g. electricity planned RM150 but spent RM200), **cut back** by the difference (RM50).
- Pay **fixed commitments** first; late payments cause extra charges and penalties.
- Keep the monthly cash flow **positive**.

### Step 5: Reviewing and revising

If the cash flow is negative or the goals are not being met, **change spending behaviour**, find more income, or **adjust the goals** and the time frame.

## Self-Check 10

1. Income: RM3 200 (active) + RM300 (passive). Expenses: RM1 400 fixed, RM900 variable. Find the cash flow.
2. How much per month must be saved to reach RM12 000 in 2 years?
3. Is "I want to save more money" a SMART goal? Explain.

**Answers:** 1) $3500 - 2300 = \text{RM}1\,200$ (positive). 2) $\dfrac{12000}{24} = \text{RM}500$. 3) No. It is not specific, measurable or time-bound.

## Wrapping Up

\tip{**In summary:** set **SMART** goals, evaluate assets and liabilities, plan income against fixed and variable expenses, follow and review the plan. Aim for a **positive cash flow** and keep an emergency fund of at least six months.}

---

\info{**End of Mathematics Form 4 notebook.**}
