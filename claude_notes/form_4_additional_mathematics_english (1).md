# Form 4 Additional Mathematics: Simplified Guide with Examples

---

## Topic 1: Functions & Quadratic Functions

### 1.1 Functions & Composite Functions

#### Concept Explanation
Think of a **function** like a vending machine:
- You input something ($x$, domain).
- The machine applies a rule (e.g., multiply by 2 and add 1).
- It outputs a result ($y$, range).

A **composite function** $fg(x)$ means you run the input through machine $g$ first, then take that result and put it into machine $f$.

---

#### Example 1 (Composite Functions)
**Question**:
Given $f(x) = 2x + 3$ and $g(x) = x^2 - 1$, find the value of $fg(3)$.

**Step-by-step Solution**:
1. **Work from inside out**: Find $g(3)$ first.
   Substitute $x = 3$ into $g(x)$:
   $$g(3) = (3)^2 - 1 = 9 - 1 = 8$$

2. **Pass the result into $f$**: Now calculate $f(8)$.
   Substitute $x = 8$ into $f(x)$:
   $$f(8) = 2(8) + 3 = 16 + 3 = 19$$

**Final Answer**: $fg(3) = 19$

---

### 1.2 Quadratic Equations & Roots

#### Key Concept: Sum and Product of Roots
For any quadratic equation in standard form $ax^2 + bx + c = 0$:
- **Sum of Roots (SOR)** = $\alpha + \beta = -\frac{b}{a}$
- **Product of Roots (POR)** = $\alpha \beta = \frac{c}{a}$

To rebuild a quadratic equation using roots:
$$x^2 - (\text{SOR})x + (\text{POR}) = 0$$

---

#### Example 2 (Forming Quadratic Equations)
**Question**:
The roots of $x^2 - 5x + 6 = 0$ are $\alpha$ and $\beta$. Form a new quadratic equation whose roots are $2\alpha$ and $2\beta$.

**Step-by-step Solution**:
1. **Find original SOR and POR**:
   From $x^2 - 5x + 6 = 0$:
   - $a = 1, b = -5, c = 6$
   - Original SOR: $\alpha + \beta = -\frac{-5}{1} = 5$
   - Original POR: $\alpha\beta = \frac{6}{1} = 6$

2. **Find NEW SOR and NEW POR**:
   - New SOR = $2\alpha + 2\beta = 2(\alpha + \beta) = 2(5) = 10$
   - New POR = $(2\alpha)(2\beta) = 4(\alpha\beta) = 4(6) = 24$

3. **Plug into the template**:
   $$x^2 - (\text{New SOR})x + (\text{New POR}) = 0$$
   $$x^2 - 10x + 24 = 0$$

**Final Answer**: $x^2 - 10x + 24 = 0$

---

### 1.3 Finding Vertex & Maximum/Minimum Points

#### Completing the Square Method
Convert $f(x) = ax^2 + bx + c$ into $f(x) = a(x - h)^2 + k$.
- Vertex / Turning Point: $(h, k)$
- Minimum value when $a > 0$ ($\cup$-shape graph)
- Maximum value when $a < 0$ ($\cap$-shape graph)

---

#### Example 3 (Vertex Form)
**Question**:
Express $f(x) = x^2 - 6x + 11$ in the form $f(x) = (x - h)^2 + k$. State the minimum value of $f(x)$ and the corresponding value of $x$.

**Step-by-step Solution**:
1. Take the coefficient of $x$, which is $-6$. Divide it by $2$ to get $-3$, and square it: $(-3)^2 = 9$.
2. Add and subtract $9$ inside the expression:
   $$f(x) = x^2 - 6x + 9 - 9 + 11$$
3. Group the first three terms into a perfect square:
   $$f(x) = (x - 3)^2 - 9 + 11$$
   $$f(x) = (x - 3)^2 + 2$$

4. **Interpret the result**:
   - Comparing to $(x - h)^2 + k$: $h = 3$, $k = 2$.
   - The minimum value is **$2$**, and it occurs when $x = 3$ (because $(3 - 3)^2 = 0$).

---

## Topic 2: Systems of Equations, Indices, Surds & Logarithms

### 2.1 Simultaneous Linear & Non-Linear Equations

#### Strategy: Substitution Method
1. Make one variable the subject in the **linear** equation (e.g., $y = \dots$).
2. Substitute it into the **non-linear** equation.
3. Solve the quadratic equation for the first variable.
4. Substitute back to find the second variable.

---

#### Example 4
**Question**:
Solve the simultaneous equations:
$$\begin{cases} x - y = 2 \\ x^2 + y^2 = 10 \end{cases}$$

**Step-by-step Solution**:
1. **Rearrange linear equation**:
   $$x - y = 2 \implies x = y + 2 \quad \text{--- (Equation 1)}$$

2. **Substitute into non-linear equation**:
   $$(y + 2)^2 + y^2 = 10$$
   Expand $(y + 2)^2$:
   $$(y^2 + 4y + 4) + y^2 = 10$$
   $$2y^2 + 4y + 4 - 10 = 0$$
   $$2y^2 + 4y - 6 = 0$$

3. **Simplify and solve for $y$**:
   Divide entire equation by 2:
   $$y^2 + 2y - 3 = 0$$
   Factorize:
   $$(y + 3)(y - 1) = 0$$
   $$y = -3 \quad \text{or} \quad y = 1$$

4. **Find corresponding $x$ values**:
   - When $y = -3$: $x = (-3) + 2 = -1$
   - When $y = 1$: $x = 1 + 2 = 3$

**Final Answer**: $(x, y) = (-1, -3)$ or $(3, 1)$

---

### 2.2 Laws of Logarithms

#### Rules Reminder
- $\log_a (A \times B) = \log_a A + \log_a B$
- $\log_a \left(\frac{A}{B}\right) = \log_a A - \log_a B$
- $\log_a (A^k) = k \log_a A$

---

#### Example 5 (Solving Logarithmic Equations)
**Question**:
Solve $\log_2 (x + 3) + \log_2 (x - 1) = 5$.

**Step-by-step Solution**:
1. **Combine logs using multiplication rule**:
   $$\log_2 [(x + 3)(x - 1)] = 5$$

2. **Convert from logarithmic form to exponential form**:
   *(Rule: $\log_b A = c \implies A = b^c$)*
   $$(x + 3)(x - 1) = 2^5$$
   $$(x + 3)(x - 1) = 32$$

3. **Expand and solve the quadratic equation**:
   $$x^2 + 2x - 3 = 32$$
   $$x^2 + 2x - 35 = 0$$
   Factorize:
   $$(x + 7)(x - 5) = 0$$
   $$x = -7 \quad \text{or} \quad x = 5$$

4. **Check for validity**:
   Logarithms cannot take negative numbers or zero inside!
   - If $x = -7$, $\log_2(-7 + 3) = \log_2(-4)$, which is **undefined**.
   - Therefore, reject $x = -7$.

**Final Answer**: $x = 5$

---

## Topic 3: Coordinate Geometry & Vectors

### 3.1 Division of a Line Segment ($m:n$)

#### Formula
If point $P$ divides line $AB$ in ratio $m:n$:
$$P = \left( \frac{n x_1 + m x_2}{m + n}, \frac{n y_1 + m y_2}{m + n} \right)$$
*(Tip: Multiply crosswise! $n$ goes with point $A$, $m$ goes with point $B$)*

---

#### Example 6
**Question**:
Point $P$ divides the line connecting $A(1, 2)$ and $B(6, 7)$ internally in the ratio $2:3$. Find the coordinates of $P$.

**Step-by-step Solution**:
1. Identify components:
   - $(x_1, y_1) = (1, 2)$
   - $(x_2, y_2) = (6, 7)$
   - $m = 2, n = 3$

2. Calculate $x$-coordinate of $P$:
   $$x_P = \frac{3(1) + 2(6)}{2 + 3} = \frac{3 + 12}{5} = \frac{15}{5} = 3$$

3. Calculate $y$-coordinate of $P$:
   $$y_P = \frac{3(2) + 2(7)}{2 + 3} = \frac{6 + 14}{5} = \frac{20}{5} = 4$$

**Final Answer**: $P(3, 4)$

---

## Topic 4: Calculus (Differentiation & Integration)

### 4.1 Differentiation (Finding Gradients)

#### Basic Power Rule
If $y = a x^n$, then $\frac{dy}{dx} = a \cdot n x^{n-1}$.
*(Bring power to front, subtract 1 from power)*

---

#### Example 7 (Equation of Tangent Line)
**Question**:
Find the equation of the tangent line to the curve $y = 2x^2 - 3x + 1$ at point $P(2, 3)$.

**Step-by-step Solution**:
1. **Find the gradient function ($\frac{dy}{dx}$)**:
   $$\frac{dy}{dx} = \frac{d}{dx}(2x^2 - 3x + 1) = 4x - 3$$

2. **Calculate exact gradient ($m$) at $x = 2$**:
   $$m = 4(2) - 3 = 8 - 3 = 5$$

3. **Use straight-line equation formula**:
   Formula: $y - y_1 = m(x - x_1)$
   Substitute $m = 5$ and point $(2, 3)$:
   $$y - 3 = 5(x - 2)$$
   $$y - 3 = 5x - 10$$
   $$y = 5x - 7$$

**Final Answer**: $y = 5x - 7$

---

### 4.2 Integration (Finding Area Under Curve)

#### Basic Rule
$$\int x^n \, dx = \frac{x^{n+1}}{n+1} + C$$
*(Add 1 to power, divide by new power)*

---

#### Example 8 (Definite Integral & Area)
**Question**:
Find the area bounded by the curve $y = x^2 + 1$, the $x$-axis, and the lines $x = 0$ and $x = 2$.

**Step-by-step Solution**:
1. **Set up the definite integral**:
   $$\text{Area} = \int_{0}^{2} (x^2 + 1) \, dx$$

2. **Integrate term by term**:
   $$\int (x^2 + 1) \, dx = \left[ \frac{x^3}{3} + x \right]_0^2$$

3. **Substitute upper bound ($2$) and lower bound ($0$)**:
   $$\text{Upper bound ($x=2$)} = \frac{2^3}{3} + 2 = \frac{8}{3} + 2 = \frac{14}{3}$$
   $$\text{Lower bound ($x=0$)} = \frac{0^3}{3} + 0 = 0$$

4. **Subtract lower bound value from upper bound value**:
   $$\text{Area} = \frac{14}{3} - 0 = \frac{14}{3} \text{ unit}^2 \quad \left(\text{or } 4 \frac{2}{3} \text{ unit}^2\right)$$

**Final Answer**: $\frac{14}{3} \text{ unit}^2$