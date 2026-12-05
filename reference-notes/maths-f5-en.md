# Mathematics Form 5 (KSSM) — Notebook

\info{This notebook follows the **KSSM Form 5 Mathematics** textbook, Chapters 1 to 8. Each chapter has **definitions**, **worked examples**, **common mistakes** and a short **self-check** with answers. Boxes marked *Extension* go slightly beyond the textbook. Money figures (tax rates, tariffs) are the ones printed in the textbook and are **subject to change**.}

| Chapter | Topic |
| --- | --- |
| 1 | Variation |
| 2 | Matrices |
| 3 | Consumer Mathematics: Insurance |
| 4 | Consumer Mathematics: Taxation |
| 5 | Congruency, Enlargement and Combined Transformations |
| 6 | Ratios and Graphs of Trigonometric Functions |
| 7 | Measures of Dispersion for Grouped Data |
| 8 | Mathematical Modeling |

---

# Chapter 1: Variation

## 1.1 Direct Variation

\definition{**$y$ varies directly as $x^n$** means $y$ increases (or decreases) as $x^n$ increases (or decreases), at a **constant ratio**. We write $y \propto x^n$ and:
\center{$y = kx^n$}
where $k$ is the **constant of variation** ($k \neq 0$).}

- If $y \propto x$ the graph of $y$ against $x$ is a **straight line through the origin**.
- If $y \propto x^2$ the graph of $y$ against $x^2$ is a straight line through the origin.
- To compare two situations: $\dfrac{y_1}{x_1^{\,n}} = \dfrac{y_2}{x_2^{\,n}}$.

### Steps to solve

1. Write the **relationship**: $y \propto x^n$.
2. Write the **equation** $y = kx^n$.
3. Use the given pair of values to find $k$.
4. Write the **equation with the value of $k$**.
5. Substitute to find the unknown.

**Example 1:** $y \propto x$ and $y = 12$ when $x = 4$. Find $y$ when $x = 7$.

\center{$y = kx \Rightarrow 12 = k(4) \Rightarrow k = 3$}
\center{$y = 3x \Rightarrow y = 3(7) = 21$}

**Example 2:** $y \propto x^2$ and $y = 50$ when $x = 5$. Find $y$ when $x = 3$, and $x$ when $y = 128$.

\center{$50 = k(25) \Rightarrow k = 2$, so $y = 2x^2$}
\center{$x = 3$: $y = 2(9) = 18$}
\center{$y = 128$: $x^2 = 64 \Rightarrow x = 8$ (positive value if $x$ is a length)}

## 1.2 Inverse Variation

\definition{**$y$ varies inversely as $x^n$** means $y$ **decreases** when $x^n$ increases (and vice versa). We write $y \propto \dfrac{1}{x^n}$ and:
\center{$y = \dfrac{k}{x^n}$   or   $x^n y = k$}}

- The product $x^n y$ is **constant**: $x_1^{\,n} y_1 = x_2^{\,n} y_2$.
- The graph of $y$ against $x$ is a **curve** that never touches the axes.

**Example 3:** $y \propto \dfrac{1}{x}$ and $y = 6$ when $x = 4$. Find $y$ when $x = 8$.

\center{$k = xy = 4 \times 6 = 24$, so $y = \dfrac{24}{x}$}
\center{$y = \dfrac{24}{8} = 3$}

**Example 4:** $y \propto \dfrac{1}{x^2}$ and $y = 5$ when $x = 2$. Find $y$ when $x = 10$.

\center{$k = x^2 y = 4 \times 5 = 20$, so $y = \dfrac{20}{x^2} = \dfrac{20}{100} = 0.2$}

**Example 5 (word problem):** The time $t$ minutes to fill a tank varies inversely as the number of pipes $n$. Three pipes take $12$ minutes. How long will $4$ pipes take?

\center{$k = nt = 3 \times 12 = 36$}
\center{$t = \dfrac{36}{4} = 9\text{ minutes}$}

## 1.3 Combined Variation

\definition{**Combined variation** involves **direct and/or inverse** variation together, or **joint variation** (more than two variables).}

| Statement | Equation |
| --- | --- |
| $y$ varies directly as $x$ and as $z$ (joint) | $y = kxz$ |
| $y$ varies directly as $x$ and inversely as $z$ | $y = \dfrac{kx}{z}$ |
| $y$ varies directly as $x^2$ and inversely as $\sqrt{z}$ | $y = \dfrac{kx^2}{\sqrt{z}}$ |

**Example 6:** $y \propto \dfrac{x^2}{z}$ and $y = 18$ when $x = 3$, $z = 2$. Find $y$ when $x = 6$, $z = 8$.

\center{$y = \dfrac{kx^2}{z} \Rightarrow 18 = \dfrac{k(9)}{2} \Rightarrow k = 4$}
\center{$y = \dfrac{4x^2}{z} = \dfrac{4(36)}{8} = 18$}

\important{**Read the words carefully.** "Varies **directly**" → $y = kx^n$. "Varies **inversely**" → $y = \dfrac{k}{x^n}$. "Varies **jointly**" → multiply. A power in the statement (e.g. "as the **square** of $x$") must appear in the equation.}

\warning{Always **find $k$ first** and **write the equation with $k$ substituted** before finding the unknown. Skipping this step is the most common source of errors.}

### Quick table test

| Relationship | What stays constant |
| --- | --- |
| $y \propto x^n$ | $\dfrac{y}{x^n}$ |
| $y \propto \dfrac{1}{x^n}$ | $x^n y$ |
| $y \propto \dfrac{x}{z}$ | $\dfrac{yz}{x}$ |

## Self-Check 1

1. $y \propto x^3$, $y = 16$ when $x = 2$. Find $y$ when $x = 3$.
2. $y \propto \dfrac{1}{x}$, $y = 10$ when $x = 3$. Find $x$ when $y = 5$.
3. $y \propto \dfrac{x}{z}$, $y = 8$ when $x = 4$, $z = 3$. Find $y$ when $x = 9$, $z = 6$.

**Answers:** 1) $k = 2$, $y = 54$. 2) $k = 30$, $x = 6$. 3) $k = 6$, $y = \dfrac{6 \times 9}{6} = 9$.

## Wrapping Up

\tip{**In summary:** identify the type of variation from the words, write $y = kx^n$, $y = \dfrac{k}{x^n}$ or the combined form, **find $k$**, then substitute. For direct variation $\dfrac{y}{x^n}$ is constant; for inverse variation $x^n y$ is constant.}

---

# Chapter 2: Matrices

## 2.1 Matrices

\definition{A **matrix** is a **rectangular array of numbers** arranged in **rows** and **columns**, enclosed in brackets. Each number is an **element**.}

- The **order** of a matrix is **number of rows × number of columns**, written $m \times n$.
- $A = \begin{pmatrix} 2 & 1 & 4 \\ 0 & 3 & 5 \end{pmatrix}$ has order $2 \times 3$ (2 rows, 3 columns).
- The element in row $i$, column $j$ is $a_{ij}$. Here $a_{23} = 5$.

| Type | Description | Example |
| --- | --- | --- |
| **Row matrix** | one row ($1 \times n$) | $\begin{pmatrix} 3 & 5 & 7 \end{pmatrix}$ |
| **Column matrix** | one column ($m \times 1$) | $\begin{pmatrix} 3 \\ 5 \end{pmatrix}$ |
| **Square matrix** | rows = columns | $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ |
| **Zero matrix** | all elements are 0 | $\begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}$ |
| **Identity matrix** $I$ | square, 1s on the main diagonal, 0 elsewhere | $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ |

\important{Rows come first, **then** columns. A $2 \times 3$ matrix is **not** the same order as a $3 \times 2$ matrix.}

### Equal matrices

\definition{Two matrices are **equal** if they have the **same order** and **corresponding elements are equal**.}

**Example 1:** $\begin{pmatrix} x & 3 \\ 2 & y + 1 \end{pmatrix} = \begin{pmatrix} 5 & 3 \\ 2 & 9 \end{pmatrix}$ gives $x = 5$ and $y + 1 = 9 \Rightarrow y = 8$.

## 2.2 Basic Operations on Matrices

### Addition and subtraction

- Only possible when the matrices have the **same order**.
- Add or subtract **corresponding elements**.

Let $A = \begin{pmatrix} 2 & 1 \\ 3 & 4 \end{pmatrix}$ and $B = \begin{pmatrix} 1 & 0 \\ 5 & 2 \end{pmatrix}$.

\center{$A + B = \begin{pmatrix} 3 & 1 \\ 8 & 6 \end{pmatrix}$,   $A - B = \begin{pmatrix} 1 & 1 \\ -2 & 2 \end{pmatrix}$}

### Multiplication by a number (scalar)

Multiply **every element** by the number.

\center{$3A = \begin{pmatrix} 6 & 3 \\ 9 & 12 \end{pmatrix}$}

### Multiplication of two matrices

\definition{$A \times B$ is possible only if the **number of columns of $A$ = number of rows of $B$**. If $A$ is $m \times n$ and $B$ is $n \times p$, then $AB$ is $m \times p$.}

Each element of $AB$ = **row of $A$ × column of $B$** (multiply matching elements and add).

\center{$AB = \begin{pmatrix} 2 & 1 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 5 & 2 \end{pmatrix} = \begin{pmatrix} 2(1)+1(5) & 2(0)+1(2) \\ 3(1)+4(5) & 3(0)+4(2) \end{pmatrix} = \begin{pmatrix} 7 & 2 \\ 23 & 8 \end{pmatrix}$}

\center{$BA = \begin{pmatrix} 2 & 1 \\ 16 & 13 \end{pmatrix}$}

\warning{**$AB \neq BA$ in general.** Matrix multiplication is **not commutative**, so the order matters. Always check the orders first: a $2 \times 3$ times a $3 \times 1$ gives a $2 \times 1$, but the reverse is not possible.}

### Identity matrix

\definition{For any square matrix $A$ and identity matrix $I$ of the same order: $AI = IA = A$.}

### Inverse of a $2 \times 2$ matrix

\definition{If $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$, then
\center{$A^{-1} = \dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$}
and $AA^{-1} = A^{-1}A = I$. The inverse exists only if $ad - bc \neq 0$.}

- **Swap** $a$ and $d$; **change the signs** of $b$ and $c$; divide by the **determinant** $ad - bc$.
- If $ad - bc = 0$, the matrix has **no inverse** (it is a *singular* matrix).

**Example 2:** Find the inverse of $M = \begin{pmatrix} 4 & 3 \\ 2 & 2 \end{pmatrix}$.

\center{$ad - bc = 4(2) - 3(2) = 2$}
\center{$M^{-1} = \dfrac{1}{2}\begin{pmatrix} 2 & -3 \\ -2 & 4 \end{pmatrix} = \begin{pmatrix} 1 & -1.5 \\ -1 & 2 \end{pmatrix}$}

## 2.3 Solving Simultaneous Linear Equations Using Matrices

Write the equations $ax + by = p$, $cx + dy = q$ as

\center{$\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} p \\ q \end{pmatrix}$}

Multiply both sides **from the left** by the inverse:

\center{$\begin{pmatrix} x \\ y \end{pmatrix} = \dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}\begin{pmatrix} p \\ q \end{pmatrix}$}

**Example 3:** Solve $3x + 2y = 12$ and $x + y = 5$.

- $\begin{pmatrix} 3 & 2 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 12 \\ 5 \end{pmatrix}$, determinant $= 3(1) - 2(1) = 1$.
- $\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 1 & -2 \\ -1 & 3 \end{pmatrix}\begin{pmatrix} 12 \\ 5 \end{pmatrix} = \begin{pmatrix} 12 - 10 \\ -12 + 15 \end{pmatrix} = \begin{pmatrix} 2 \\ 3 \end{pmatrix}$.
- So $x = 2$, $y = 3$. Check: $3(2) + 2(3) = 12$ ✓ and $2 + 3 = 5$ ✓.

**Example 4:** Solve $x + 2y = 8$ and $3x - y = 3$.

- Determinant $= 1(-1) - 2(3) = -7$.
- $\begin{pmatrix} x \\ y \end{pmatrix} = \dfrac{1}{-7}\begin{pmatrix} -1 & -2 \\ -3 & 1 \end{pmatrix}\begin{pmatrix} 8 \\ 3 \end{pmatrix} = \dfrac{1}{-7}\begin{pmatrix} -14 \\ -21 \end{pmatrix} = \begin{pmatrix} 2 \\ 3 \end{pmatrix}$.

\important{Place the inverse **on the left** of the answer column: $A^{-1}\begin{pmatrix} p \\ q \end{pmatrix}$. Writing it on the right gives a wrong (or impossible) product.}

## Self-Check 2

1. State the order of $\begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{pmatrix}$.
2. Find $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 2 \\ 1 \end{pmatrix}$.
3. Find the inverse of $\begin{pmatrix} 2 & 5 \\ 1 & 3 \end{pmatrix}$.

**Answers:** 1) $2 \times 3$. 2) $\begin{pmatrix} 4 \\ 10 \end{pmatrix}$. 3) determinant $= 1$, so $\begin{pmatrix} 3 & -5 \\ -1 & 2 \end{pmatrix}$.

## Wrapping Up

\tip{**In summary:** add/subtract only same-order matrices; for $AB$ the **inner** orders must match; $AB \neq BA$; the inverse of $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ is $\dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$; solve simultaneous equations by $X = A^{-1}B$.}

---

# Chapter 3: Consumer Mathematics: Insurance

## 3.1 Risk and Insurance Coverage

\definition{**Insurance** is a **contract** between the **insurance company** and the **policyholder**. The policyholder pays a **premium**; in return the company pays **compensation** for losses covered in the policy.}

| Term | Meaning |
| --- | --- |
| **Policyholder** | The person who buys the insurance and receives compensation |
| **Insurance company** | The party that agrees to pay compensation |
| **Premium** | Money paid by the policyholder to the insurance company |
| **Sum insured / face value** | The amount of coverage bought |
| **Principle of indemnity** | Compensation restores the policyholder to the **pre-loss condition** and is **never more than the loss** (and no more than the sum insured) |

Insurance does **not** prevent a loss; it reduces the **financial burden** when a loss happens.

### Life insurance and general insurance

- **Life insurance** pays a stated amount on **death** (or other specified events such as critical illness or total permanent disability).
- **General insurance** covers loss or damage **other than** what life insurance covers. Coverage is usually **one year or less**.

| Type of general insurance | Covers |
| --- | --- |
| **Motor** | Loss or damage related to using a vehicle (compulsory in Malaysia under the Road Transport Act 1987) |
| **Fire** | Damage by fire, lightning, explosion (flood, riot etc. by additional premium) |
| **Medical and health** | Hospital and surgical costs, critical illness, disability income |
| **Personal accident** | Injury, disability or death resulting directly from an accident |
| **Travel** | Loss during travel: luggage, passport, medical expenses, etc. |

**Group insurance** covers a group such as employees or pupils.

### Motor insurance policies

| Coverage | Act | Third party | Third party, fire & theft | Comprehensive |
| --- | --- | --- | --- | --- |
| Injury/death of third party | Yes | Yes | Yes | Yes |
| Loss of third party's property | No | Yes | Yes | Yes |
| Own vehicle: fire or theft | No | No | Yes | Yes |
| Own vehicle: accident damage | No | No | No | Yes |

Motor policies do **not** cover the **driver's and passengers' injuries**.

## 3.2 Calculating Premiums

### Life insurance premium

\definition{
\center{$\text{Annual premium} = \dfrac{\text{Face value}}{\text{RM}1\,000} \times \text{premium rate per RM}1\,000$}}

- The premium rate **increases with age** (life expectancy decreases) and is **higher for smokers** (higher risk).

**Example 1:** Mr Guan (39, non-smoker) buys a RM100 000 policy; the rate is RM2.49 per RM1 000.

\center{$\dfrac{100\,000}{1\,000} \times 2.49 = \text{RM}249.00$}

**Example 2 (with add-on):** Madam Shapuva buys RM250 000 (rate RM1.50) plus critical illness cover of 30% of face value (rate RM1.77).

\center{Critical illness cover $= 30\% \times 250\,000 = \text{RM}75\,000$}
\center{Premium $= \dfrac{250\,000}{1\,000}(1.50) + \dfrac{75\,000}{1\,000}(1.77) = 375 + 132.75 = \text{RM}507.75$}

### Motor insurance premium (Peninsular Malaysia)

\definition{**Comprehensive basic premium** $=$ rate for the **first RM1 000** + **RM26** for **each RM1 000 (or part thereof)** above the first RM1 000.
(For Sabah and Sarawak, the extra charge is **RM20.30** per RM1 000.)}

- **Third party, fire & theft** basic premium $= 75\%$ of the comprehensive basic premium.
- **Third party** premium comes **directly from the tariff table** by engine capacity.
- **NCD (No Claim Discount)** is a percentage taken off the basic premium. **Gross premium = basic premium − NCD.**

**Example 3:** Encik Ramli's car (Peninsular Malaysia): sum insured RM60 000, 1 600 cc (tariff rate RM305.50 for first RM1 000), NCD 25%.

| Comprehensive policy | Working | Amount |
| --- | --- | --- |
| First RM1 000 | from tariff | RM305.50 |
| Balance | $\dfrac{60\,000 - 1\,000}{1\,000} = 59$, so $26 \times 59$ | RM1 534.00 |
| Basic premium | | RM1 839.50 |
| NCD 25% | $0.25 \times 1\,839.50$ | RM459.88 |
| **Gross premium** | | **RM1 379.62** |

- Third party, fire & theft: basic $= 0.75 \times 1\,839.50 = \text{RM}1\,379.63$; NCD $= \text{RM}344.91$; gross $= \text{RM}1\,034.72$.
- Third party (1 600 cc tariff RM135.00): NCD $= \text{RM}33.75$; gross $= \text{RM}101.25$.

\warning{"Each RM1 000 **or part thereof**" means you **round up**. For a sum insured of RM60 500, the balance RM59 500 is charged as **60** units, not 59.5.}

## 3.3 Deductible and Co-insurance

### Deductible

\definition{A **deductible** is the amount the policyholder **must bear first** before the company pays. 
\center{$\text{Compensation} = \text{Loss} - \text{Deductible}$ (if the loss is more than the deductible)}
If the loss is **less than or equal to** the deductible, **no claim** can be made.}

**Example 4:** Madam Suhaila's motor policy has a deductible of RM300. Losses: RM2 800, RM250, RM400.

| Loss | Claim? | Compensation |
| --- | --- | --- |
| RM2 800 | Yes | $2\,800 - 300 = \text{RM}2\,500$ |
| RM250 | No (less than deductible) | None |
| RM400 | Yes | $400 - 300 = \text{RM}100$ |

\info{In motor insurance there is a **compulsory deductible of RM400** if the vehicle is driven by someone not named in the policy, a named driver under 21, a holder of a provisional (L) licence or a full licence holder of less than 2 years.}

### Co-insurance in property insurance

\definition{The policyholder must insure the property for at least a stated **percentage** of its **insurable value**.
\center{$\text{Amount of required insurance} = \text{co-insurance \%} \times \text{insurable value}$}}

| Situation | Compensation |
| --- | --- |
| Insured amount $\ge$ required amount | $\text{Loss} - \text{Deductible}$ (never more than the sum insured) |
| Insured amount $<$ required amount | $\dfrac{\text{Amount insured}}{\text{Amount required}} \times \text{Loss} - \text{Deductible}$ |

- The part of the loss that the policyholder carries because of under-insuring is the **co-insurance penalty**.

**Example 5:** House insurable value RM350 000, co-insurance 80%, deductible RM2 000, loss RM25 000.

- Required insurance $= 0.80 \times 350\,000 = \text{RM}280\,000$.
- **If insured RM280 000 or more:** compensation $= 25\,000 - 2\,000 = \text{RM}23\,000$.
- **If insured RM150 000** (less than required): compensation $= \dfrac{150\,000}{280\,000} \times 25\,000 - 2\,000 = 13\,392.86 - 2\,000 = \text{RM}11\,392.86$.
- Co-insurance penalty $= 25\,000 - 13\,392.86 = \text{RM}11\,607.14$.

### Co-insurance in health insurance

An **80/20** co-insurance means the company pays **80%** and the policyholder pays **20%** of the covered medical cost (after the deductible).

**Example 6:** Madam Chen: deductible RM500, 75/25 co-insurance, covered medical cost RM20 600.

- Cost after deductible $= 20\,600 - 500 = \text{RM}20\,100$.
- Company pays $75\% \times 20\,100 = \text{RM}15\,075$.
- Madam Chen pays $25\% \times 20\,100 + 500 = 5\,025 + 500 = \text{RM}5\,525$.

\important{**Deductible** is paid **first** regardless of the amount. **Co-insurance** is a **percentage share** of the loss. They are different ideas and can appear in the same policy.}

## Self-Check 3

1. Find the annual premium for a RM200 000 life policy with rate RM3.10 per RM1 000.
2. Deductible RM500 and loss RM3 200. What is the compensation?
3. Insurable value RM300 000, co-insurance 80%, insured RM180 000, loss RM60 000, no deductible. Find the compensation.

**Answers:** 1) $200 \times 3.10 = \text{RM}620$. 2) RM2 700. 3) Required $= \text{RM}240\,000$; compensation $= \dfrac{180\,000}{240\,000} \times 60\,000 = \text{RM}45\,000$.

## Wrapping Up

\tip{**In summary:** premium = (face value ÷ 1 000) × rate; motor premium = tariff + RM26 per extra RM1 000, then minus NCD; **deductible** is subtracted from the loss; **co-insurance** scales compensation by $\dfrac{\text{insured}}{\text{required}}$ when you under-insure.}

---

# Chapter 4: Consumer Mathematics: Taxation

## 4.1 Taxation

\definition{**Tax** is a compulsory payment to the government. Tax revenue pays for public services such as education, health care, roads and security.}

| Tax | Type | Basis |
| --- | --- | --- |
| **Income tax** | Direct | Chargeable income (progressive rates) |
| **Property assessment tax** | Direct | Annual value × rate (set by local authority) |
| **Quit rent** | Direct | Land area × rate (set by state government) |
| **Road tax** | Direct | Engine capacity of the vehicle |
| **Sales tax** | Indirect | Percentage (5%, 10% or other) on taxable goods |
| **Service tax** | Indirect | 6% on taxable services |

\info{Income tax is a **progressive tax**: the more you earn, the higher the **rate** on the extra income. Failing to submit the tax return, giving false information or evading tax can lead to **fines and imprisonment** under the Income Tax Act.}

## 4.2 Income Tax

### Step 1: Chargeable income

\definition{
\center{$\text{Chargeable income} = \text{Total income} - \text{Tax exemption} - \text{Tax relief}$}}

**Example 1:** Annual income RM125 300 including RM12 340 of exempted allowances, donation to a library RM2 000, total tax relief RM22 500.

\center{Income after exempted allowances $= 125\,300 - 12\,340 = \text{RM}112\,960$}
\center{Chargeable income $= 112\,960 - 2\,000 - 22\,500 = \text{RM}88\,460$}

### Step 2: Tax from the rate table

Individual rates (textbook table, Assessment Year 2020):

| Chargeable income (RM) | Tax on the first (RM) | Rate on next | Tax on the next (RM) |
| --- | --- | --- | --- |
| 0 – 5 000 | — | 0% | 0 |
| 5 001 – 20 000 | 0 | 1% of next 15 000 | 150 |
| 20 001 – 35 000 | 150 | 3% of next 15 000 | 450 |
| 35 001 – 50 000 | 600 | 8% of next 15 000 | 1 200 |
| 50 001 – 70 000 | 1 800 | 14% of next 20 000 | 2 800 |
| 70 001 – 100 000 | 4 600 | 21% of next 30 000 | 6 300 |
| 100 001 – 250 000 | 10 900 | 24% of next 150 000 | 36 000 |
| 250 001 – 400 000 | 46 900 | 24.5% of next 150 000 | 36 750 |
| 400 001 – 600 000 | 83 650 | 25% of next 200 000 | 50 000 |

\center{$\text{Tax} = (\text{tax on the first } \ldots) + (\text{rate}) \times (\text{income above that band's start})$}

**Example 2:** Chargeable income RM62 000.

\center{$\text{Tax} = 1\,800 + 14\% \times (62\,000 - 50\,000) = 1\,800 + 1\,680 = \text{RM}3\,480$}

**Example 3:** Chargeable income RM88 460 (from Example 1).

\center{$\text{Tax} = 4\,600 + 21\% \times (88\,460 - 70\,000) = 4\,600 + 3\,876.60 = \text{RM}8\,476.60$}

### Step 3: Tax rebate

- **RM400 rebate** if chargeable income does **not exceed RM35 000** (subject to change).
- **Zakat or fitrah** paid by Muslims is deducted as a rebate.

\center{$\text{Income tax payable} = \text{Tax} - \text{Rebates}$}

**Example 4:** Chargeable income RM47 531, zakat paid RM280.

\center{$\text{Tax} = 600 + 8\% \times (47\,531 - 35\,000) = 600 + 1\,002.48 = \text{RM}1\,602.48$}
\center{Payable $= 1\,602.48 - 280 = \text{RM}1\,322.48$ (no RM400 rebate, since income exceeds RM35 000)}

\warning{Do **not** apply the rate to the **whole** chargeable income. The tax on lower bands is already included in the "tax on the first" column.}

## 4.3 Other Taxes

### Road tax

Based on the **engine capacity**. For a private car in Peninsular Malaysia (textbook table):

| Engine capacity | Base rate | Progressive rate |
| --- | --- | --- |
| 1 000 cc and below | RM20 | — |
| 1 001 – 1 200 cc | RM55 | — |
| 1 201 – 1 400 cc | RM70 | — |
| 1 401 – 1 600 cc | RM90 | — |
| 1 601 – 1 800 cc | RM200 | + RM0.40 per cc above 1 600 cc |
| 1 801 – 2 000 cc | RM280 | + RM0.50 per cc above 1 800 cc |

**Example 5:** A 1 997 cc car: $280 + (1\,997 - 1\,800) \times 0.50 = 280 + 98.50 = \text{RM}378.50$.

### Property assessment tax

\center{$\text{Property assessment tax} = \text{rate} \times \text{annual value}$,   $\text{Annual value} = \text{monthly rental} \times 12$}

**Example 6:** Annual value RM6 580, rate 5%. Tax $= 0.05 \times 6\,580 = \text{RM}329$ a year, so RM164.50 per half-year (it is billed twice a year).

### Quit rent

\center{$\text{Quit rent} = \text{rate per unit area} \times \text{total land area}$}

**Example 7:** $130\text{ m}^2$ at RM0.43 per $\text{m}^2$: $0.43 \times 130 = \text{RM}55.90$ a year.

### Sales tax and service tax

- **Sales tax** is charged **once** on taxable goods (5%, 10% or other rates).
- **Service tax** rate is **6%**. A credit card also has a service tax of **RM25 per year**.

**Example 8:** A hotel room at RM240 per night for 2 nights with 6% service tax: $240 \times 2 \times 6\% = \text{RM}28.80$.

## Self-Check 4

1. Chargeable income $= 90\,000 - 3\,000 - 12\,000$. Calculate it.
2. Find the tax on a chargeable income of RM30 000 using the table.
3. A 1 500 cc car in Peninsular Malaysia: road tax? And a $200\text{ m}^2$ lot at RM0.50 per $\text{m}^2$: quit rent?

**Answers:** 1) RM75 000. 2) $150 + 3\% \times (30\,000 - 20\,000) = 150 + 300 = \text{RM}450$; with the RM400 rebate (income $\le$ RM35 000) payable is RM50. 3) RM90; RM100.

## Wrapping Up

\tip{**In summary:** chargeable income = income − exemption − relief. Tax = tax on lower bands + rate × the part in the current band. Subtract rebates (RM400 for low income, zakat) to get the payable tax. Other taxes are simple "rate × quantity" formulas.}

---

# Chapter 5: Congruency, Enlargement and Combined Transformations

## 5.1 Congruency

\definition{Two shapes are **congruent** if they have the **same shape and the same size**. Their **corresponding sides are equal** and their **corresponding angles are equal**.}

- Translation, reflection and rotation produce **congruent** images. They are called **isometries** (distances are preserved).
- Congruent shapes can be turned or flipped; they do not need to face the same way.

### Conditions for congruent triangles

| Condition | Meaning |
| --- | --- |
| **SSS** | Three pairs of corresponding **sides** are equal |
| **SAS** | Two pairs of sides and the **included angle** (the angle between them) are equal |
| **ASA** | Two angles and the **included side** (the side between them) are equal |
| **AAS** | Two angles and a **non-included side** are equal |

\warning{**AAA** does **not** prove congruency (triangles can have the same angles but different sizes; they are only **similar**). **SSA** (two sides and a non-included angle) is also **not** enough.}

### Similarity

\definition{Two shapes are **similar** if the **corresponding angles are equal** and the **corresponding sides are in the same ratio**. All congruent shapes are similar, but similar shapes are not always congruent.}

## 5.2 Enlargement

\definition{An **enlargement** changes the **size** of a shape (but not its shape) using a **centre** and a **scale factor** $k$.
\center{$k = \dfrac{\text{length of image}}{\text{length of object}} = \dfrac{\text{distance from centre to image point}}{\text{distance from centre to object point}}$}}

| Scale factor | Effect on the image |
| --- | --- |
| $k > 1$ | **Larger** than the object, on the same side of the centre |
| $0 < k < 1$ | **Smaller** (a reduction), on the same side of the centre |
| $k = 1$ | Same as the object |
| $k < 0$ | On the **opposite side** of the centre and **inverted** (turned around the centre) |

\definition{**Area of image $= k^2 \times$ area of object.**}

### Enlargement on a coordinate plane

- **Centre at the origin:** $(x, y) \to (kx, ky)$.
- **Centre $(a, b)$:** image $=$ centre $+\ k \times$ (vector from centre to object point).

**Example 1:** Triangle $A(1,1)$, $B(3,1)$, $C(1,2)$ is enlarged with centre $O(0,0)$ and $k = 2$.

\center{$A'(2,2)$, $B'(6,2)$, $C'(2,4)$}
\center{Object area $= \tfrac{1}{2}(2)(1) = 1$; image area $= \tfrac{1}{2}(4)(2) = 4 = 2^2 \times 1$ ✓}

**Example 2:** Point $P(2,3)$ is enlarged with centre $(1,1)$ and $k = 3$.

\center{Vector from centre $= (2-1,\ 3-1) = (1, 2)$}
\center{Image $= (1,1) + 3(1,2) = (4, 7)$}

**Example 3 (areas):** An object has area $12\text{ cm}^2$. With $k = 3$ the image area is $9 \times 12 = 108\text{ cm}^2$. If an image has area $75\text{ cm}^2$ from an object of $3\text{ cm}^2$, then $k^2 = 25$, so $k = 5$.

\important{When finding **area**, use $k^2$, not $k$. For a negative $k$, the **size** uses $|k|$ but the area still uses $k^2$ (which is positive).}

## 5.3 Combined Transformations

\definition{**Combined transformation $AB$** means transformation **$B$ first, followed by $A$**. (Read from the **right** to the left.)}

### Common rules (origin as centre)

| Transformation | Rule for $(x, y)$ |
| --- | --- |
| Translation $\begin{pmatrix} a \\ b \end{pmatrix}$ | $(x + a,\ y + b)$ |
| Reflection in the $x$-axis | $(x, -y)$ |
| Reflection in the $y$-axis | $(-x, y)$ |
| Reflection in the line $y = x$ | $(y, x)$ |
| Rotation $90^\circ$ anticlockwise | $(-y, x)$ |
| Rotation $180^\circ$ | $(-x, -y)$ |
| Rotation $90^\circ$ clockwise | $(y, -x)$ |

*(To describe a rotation you must state the **centre**, the **angle** and the **direction**. To describe a reflection state the **line**. For a translation state the **vector**. For an enlargement state the **centre** and **scale factor**.)*

**Example 4:** Let $R$ = reflection in the $y$-axis and $T$ = translation $\begin{pmatrix} 5 \\ -1 \end{pmatrix}$. Find the image of $P(2, 3)$ under $TR$ and under $RT$.

- $TR$ ($R$ first, then $T$): $(2,3) \to (-2, 3) \to (3, 2)$.
- $RT$ ($T$ first, then $R$): $(2,3) \to (7, 2) \to (-7, 2)$.

\warning{**$TR \neq RT$** in general. The order is important. Always apply the transformation **closest to the point** first.}

### Isometry and similarity of combined transformations

- A combination of **only** translations, reflections and rotations is an **isometry**: the image is **congruent** to the object, so area does not change.
- If an **enlargement** is included, the image is **similar** (not congruent) and the area changes by $k^2$.

**Finding the object:** to find the object from the image, **reverse** the order and **undo** each transformation.

## 5.4 Tessellation

\definition{A **tessellation** is a pattern of shapes that **repeat to cover a plane** with **no gaps** and **no overlaps**.}

- At each **vertex** the angles must add up to **$360^\circ$**.
- Interior angle of a regular polygon with $n$ sides $= \dfrac{(n - 2) \times 180^\circ}{n}$.

| Regular polygon | Interior angle | Fits around a point? | Tessellates alone? |
| --- | --- | --- | --- |
| Equilateral triangle | $60^\circ$ | $6 \times 60 = 360$ | **Yes** |
| Square | $90^\circ$ | $4 \times 90 = 360$ | **Yes** |
| Regular pentagon | $108^\circ$ | $360 \div 108$ is not whole | No |
| Regular hexagon | $120^\circ$ | $3 \times 120 = 360$ | **Yes** |
| Regular octagon | $135^\circ$ | $360 \div 135$ is not whole | No |

**Designing a tessellation:** start with a basic shape (e.g. a square), **modify** it by cutting a piece from one side and **attaching** it to the opposite side (translation) or the adjacent side (rotation), then **repeat** the shape using translation, reflection or rotation.

## Self-Check 5

1. Which condition proves congruency: two sides and the included angle equal?
2. Enlarge $(3, -2)$ with centre the origin and $k = -2$.
3. Image area is $50\text{ cm}^2$ and $k = 5$. Find the object area.

**Answers:** 1) SAS. 2) $(-6, 4)$. 3) $50 \div 25 = 2\text{ cm}^2$.

## Wrapping Up

\tip{**In summary:** congruent = same size and shape (SSS, SAS, ASA, AAS); enlargement gives a **similar** image with area $\times k^2$; **$AB$ means $B$ first**; tessellations need angles that total $360^\circ$ at every vertex.}

---

# Chapter 6: Ratios and Graphs of Trigonometric Functions

## 6.1 The Value of Sine, Cosine and Tangent for $0^\circ < \theta < 360^\circ$

### The unit circle

\definition{The **unit circle** has **radius 1** and centre at the origin. If $P(x, y)$ is the point on the circle at angle $\theta$ measured **anticlockwise from the positive $x$-axis**, then:
\center{$\cos\theta = x$,   $\sin\theta = y$,   $\tan\theta = \dfrac{y}{x}$}}

### Signs in the four quadrants

| Quadrant | Angle | Positive ratio(s) | Mnemonic |
| --- | --- | --- | --- |
| 1 | $0^\circ$ to $90^\circ$ | sin, cos, tan (**All**) | **A**ll |
| 2 | $90^\circ$ to $180^\circ$ | **sin** only | **S**ine |
| 3 | $180^\circ$ to $270^\circ$ | **tan** only | **T**angent |
| 4 | $270^\circ$ to $360^\circ$ | **cos** only | **C**osine |

\tip{Remember **"A-S-T-C"** ("All Students Take Chocolate"), starting from Quadrant 1 and going anticlockwise.}

### Reference angle $\alpha$

\definition{The **reference angle** is the **acute angle** between the terminal line and the **$x$-axis**.}

| Quadrant | Reference angle $\alpha$ |
| --- | --- |
| 1 | $\theta$ |
| 2 | $180^\circ - \theta$ |
| 3 | $\theta - 180^\circ$ |
| 4 | $360^\circ - \theta$ |

The **value** of the ratio for $\theta$ is the value for $\alpha$, with the **sign** from the quadrant.

### Special angles

| $\theta$ | $\sin\theta$ | $\cos\theta$ | $\tan\theta$ |
| --- | --- | --- | --- |
| $30^\circ$ | $\dfrac{1}{2}$ | $\dfrac{\sqrt{3}}{2}$ | $\dfrac{1}{\sqrt{3}}$ |
| $45^\circ$ | $\dfrac{\sqrt{2}}{2}$ | $\dfrac{\sqrt{2}}{2}$ | $1$ |
| $60^\circ$ | $\dfrac{\sqrt{3}}{2}$ | $\dfrac{1}{2}$ | $\sqrt{3}$ |

**Example 1:** Find the exact values.

- $\sin 150^\circ$: Quadrant 2, $\alpha = 30^\circ$, sin is positive → $\sin 150^\circ = \dfrac{1}{2}$.
- $\cos 210^\circ$: Quadrant 3, $\alpha = 30^\circ$, cos is negative → $\cos 210^\circ = -\dfrac{\sqrt{3}}{2} \approx -0.8660$.
- $\tan 315^\circ$: Quadrant 4, $\alpha = 45^\circ$, tan is negative → $\tan 315^\circ = -1$.
- $\sin 240^\circ$: Quadrant 3, $\alpha = 60^\circ$, sin is negative → $-\dfrac{\sqrt{3}}{2}$.

### Finding angles from a ratio

**Example 2:** Find $\theta$ for $0^\circ \le \theta \le 360^\circ$.

- $\sin\theta = -0.5$: sin is negative in Q3 and Q4; $\alpha = 30^\circ$ → $\theta = 210^\circ$ or $330^\circ$.
- $\cos\theta = 0.5$: cos is positive in Q1 and Q4; $\alpha = 60^\circ$ → $\theta = 60^\circ$ or $300^\circ$.
- $\tan\theta = -1$: tan is negative in Q2 and Q4; $\alpha = 45^\circ$ → $\theta = 135^\circ$ or $315^\circ$.

\important{Most equations have **two** answers between $0^\circ$ and $360^\circ$. Find the reference angle with the positive value, then use the signs to choose the two quadrants.}

\warning{Do not forget the **sign**. A calculator gives $\sin^{-1}(-0.5) = -30^\circ$, which is **outside** the range. Use the reference angle $30^\circ$ and place it in the correct quadrants.}

## 6.2 Graphs of Sine, Cosine and Tangent Functions

### Key points ($0^\circ \le \theta \le 360^\circ$)

| $\theta$ | $0^\circ$ | $90^\circ$ | $180^\circ$ | $270^\circ$ | $360^\circ$ |
| --- | --- | --- | --- | --- | --- |
| $\sin\theta$ | 0 | 1 | 0 | $-1$ | 0 |
| $\cos\theta$ | 1 | 0 | $-1$ | 0 | 1 |
| $\tan\theta$ | 0 | undefined | 0 | undefined | 0 |

### Features

| Graph | Shape | Maximum / minimum | Period |
| --- | --- | --- | --- |
| $y = \sin\theta$ | Smooth wave starting at the origin | max $1$ at $90^\circ$, min $-1$ at $270^\circ$ | $360^\circ$ |
| $y = \cos\theta$ | Smooth wave starting at $(0, 1)$ | max $1$ at $0^\circ$ and $360^\circ$, min $-1$ at $180^\circ$ | $360^\circ$ |
| $y = \tan\theta$ | Repeating curves rising steeply | No maximum or minimum | $180^\circ$ |

- The **tangent graph** has **vertical asymptotes** (lines the curve approaches but never touches) at $\theta = 90^\circ$ and $\theta = 270^\circ$.
- The sine and cosine graphs have the **same shape**; cosine is sine shifted $90^\circ$ to the left.

### Solving equations using graphs

\definition{To solve an equation graphically, draw the trigonometric graph and a **horizontal or straight line**. The **$\theta$-values at the intersection points** are the solutions. The **number of intersection points** is the number of solutions.}

**Example 3:** Solve $\sin\theta = 0.5$ for $0^\circ \le \theta \le 360^\circ$. Draw $y = 0.5$ on the graph of $y = \sin\theta$. It cuts the curve at $\theta = 30^\circ$ and $\theta = 150^\circ$.

**Example 4:** How many solutions does $\sin\theta = \dfrac{\theta}{180^\circ} - 1$ have for $0^\circ \le \theta \le 360^\circ$? Draw the straight line $y = \dfrac{\theta}{180^\circ} - 1$ (through $(0^\circ, -1)$, $(180^\circ, 0)$ and $(360^\circ, 1)$). It meets the sine curve only at $(180^\circ, 0)$, so there is **one solution**, $\theta = 180^\circ$.

\tip{To solve an equation by a straight line, **rearrange** it until one side is $\sin\theta$ (or $\cos\theta$, $\tan\theta$) and the other side is a straight-line expression. Then plot both and read the intersections.}

## Self-Check 6

1. Find $\cos 120^\circ$ exactly.
2. Solve $\tan\theta = \sqrt{3}$ for $0^\circ \le \theta \le 360^\circ$.
3. State the maximum value and the period of $y = \cos\theta$.

**Answers:** 1) Q2, $\alpha = 60^\circ$, cos negative: $-\dfrac{1}{2}$. 2) $\alpha = 60^\circ$, tan positive in Q1 and Q3: $\theta = 60^\circ$ or $240^\circ$. 3) Maximum $1$, period $360^\circ$.

## Wrapping Up

\tip{**In summary:** use the **unit circle** ($\cos = x$, $\sin = y$), **A-S-T-C** for signs, the **reference angle** for values, and remember the graph shapes: sine and cosine have period $360^\circ$ with range $-1$ to $1$; tangent has period $180^\circ$ and asymptotes at $90^\circ$ and $270^\circ$.}

---

# Chapter 7: Measures of Dispersion for Grouped Data

## 7.1 Dispersion

### Grouped frequency table terms

| Term | Meaning |
| --- | --- |
| **Class interval** | A range of values, e.g. $21 - 30$ |
| **Lower / upper limit** | The smallest / largest value written in the class |
| **Lower / upper boundary** | Lower limit $-\ 0.5$ / upper limit $+\ 0.5$ (for whole-number data) |
| **Class size** | Upper boundary $-$ lower boundary |
| **Midpoint** | $\dfrac{\text{lower limit} + \text{upper limit}}{2}$ |
| **Modal class** | The class with the **highest frequency** |

For the class $21 - 30$: boundaries $20.5$ and $30.5$, class size $10$, midpoint $25.5$.

### Histogram and frequency polygon

- **Histogram:** bars with **no gaps**; the horizontal axis uses **class boundaries** (or midpoints); the height is the **frequency**.
- **Frequency polygon:** plot **frequency against midpoint**, join the points with straight lines, and **add one class with zero frequency at each end** so the polygon touches the axis.

### Cumulative frequency and ogive

1. Add a class **before** the first one with **zero frequency**.
2. Find the **upper boundary** and the **cumulative frequency** of each class.
3. Plot **cumulative frequency against upper boundary**.
4. Join with a **smooth S-shaped curve**.

\definition{From an ogive (for $N$ data): **$Q_1$** is the value at cumulative frequency $\dfrac{N}{4}$, the **median ($Q_2$)** at $\dfrac{N}{2}$, and **$Q_3$** at $\dfrac{3N}{4}$.}

## 7.2 Measures of Dispersion

For grouped data (using midpoints as estimates):

\definition{
\center{$\text{Range} = \text{midpoint of the highest class} - \text{midpoint of the lowest class}$}
\center{$\text{IQR} = Q_3 - Q_1$ (from the ogive)}
\center{$\text{Mean } \bar{x} = \dfrac{\sum fx}{\sum f}$}
\center{$\text{Variance } \sigma^2 = \dfrac{\sum fx^2}{\sum f} - \bar{x}^2$,   $\sigma = \sqrt{\sigma^2}$}}

Here $x$ is the **midpoint** of each class and $f$ its frequency.

### Worked example

Marks of 40 pupils:

| Marks | $f$ | Midpoint $x$ | $fx$ | $fx^2$ | Upper boundary | Cumulative $f$ |
| --- | --- | --- | --- | --- | --- | --- |
| 1 – 10 | 3 | 5.5 | 16.5 | 90.75 | 10.5 | 3 |
| 11 – 20 | 7 | 15.5 | 108.5 | 1 681.75 | 20.5 | 10 |
| 21 – 30 | 15 | 25.5 | 382.5 | 9 753.75 | 30.5 | 25 |
| 31 – 40 | 10 | 35.5 | 355.0 | 12 602.50 | 40.5 | 35 |
| 41 – 50 | 5 | 45.5 | 227.5 | 10 351.25 | 50.5 | 40 |
| **Total** | **40** | | **1 090** | **34 480** | | |

- **Mean:** $\bar{x} = \dfrac{1\,090}{40} = 27.25$.
- **Variance:** $\sigma^2 = \dfrac{34\,480}{40} - 27.25^2 = 862 - 742.5625 = 119.4375$.
- **Standard deviation:** $\sigma = \sqrt{119.4375} \approx 10.93$.
- **Range:** $45.5 - 5.5 = 40$.
- **Quartiles from the ogive:** $\dfrac{N}{4} = 10$ gives $Q_1 \approx 20.5$; $\dfrac{3N}{4} = 30$ gives $Q_3 \approx 35.5$; so $\text{IQR} \approx 15$.
- **Median** ($\dfrac{N}{2} = 20$) lies in the $21 - 30$ class: about $27.2$.
- **Modal class:** $21 - 30$.

\important{Use the **midpoint** as $x$, **not** the class limits. Also use **upper boundaries** (not midpoints) for the ogive.}

\warning{For the ogive, the first point is (**lower boundary of the first class**, $0$). Forgetting this starting point is a common mistake. And because midpoints are used, results are **estimates**, not exact values.}

### Comparing two sets of data

- A **smaller IQR or standard deviation** means data are **less spread out** (more consistent).
- IQR is not affected by extreme values; standard deviation **is** affected by them.

### Effects of changing class size

If the **class size is changed** (e.g. regrouped), the **estimated** mean and standard deviation change slightly because the midpoints change. A **smaller class size** gives a **more accurate** estimate.

## Self-Check 7

1. For the class $41 - 45$ (whole numbers), state the boundaries and midpoint.
2. $\sum f = 20$, $\sum fx = 300$, $\sum fx^2 = 4\,800$. Find the mean and the standard deviation.
3. For $N = 80$, at what cumulative frequency do you read $Q_1$ and $Q_3$?

**Answers:** 1) $40.5$ to $45.5$; midpoint $43$. 2) $\bar{x} = 15$; $\sigma^2 = 240 - 225 = 15$; $\sigma \approx 3.87$. 3) $20$ and $60$.

## Wrapping Up

\tip{**In summary:** use **midpoints** for mean and variance, **upper boundaries** for the ogive, read $Q_1$, $Q_2$, $Q_3$ at $\dfrac{N}{4}$, $\dfrac{N}{2}$, $\dfrac{3N}{4}$, and remember grouped results are **estimates**.}

---

# Chapter 8: Mathematical Modeling

## 8.1 What Is Mathematical Modeling?

\definition{**Mathematical modeling** is the process of using **mathematics to represent and solve a real-life problem**. The mathematical representation (equation, graph, table or function) is called a **model**.}

- A model is **a simplified version** of a real situation, built using **assumptions**.
- A good model is **useful** for making predictions and decisions, even if it is not perfect.

## 8.2 The Six Steps of the Modeling Process

| Step | What you do |
| --- | --- |
| 1. **Identifying and defining the problem** | State clearly what is to be solved |
| 2. **Making assumptions and identifying variables** | Simplify the situation; decide what changes and what stays fixed |
| 3. **Applying mathematics to solve the problem** | Build the model and calculate |
| 4. **Validating and interpreting the solution** | Check the answer against the real situation |
| 5. **Refining the modeling process** | If the model is not good enough, go back and improve it |
| 6. **Reporting the findings** | Present the problem, method, results and conclusion |

\info{Steps 4 and 5 form a **loop**: if validation shows the solution does not fit the real situation, **refine the assumptions or the model** (Step 2 or 3) and try again.}

## 8.3 Worked Example: Choosing the Cheaper Ride

**Problem:** Two ride services charge differently. Service A: RM3 base fare plus RM1.50 per km. Service B: RM6 base fare plus RM1.00 per km. Which is cheaper?

**Step 1: Define the problem.** Find the distance at which the two fares are equal and decide which service is cheaper for each distance.

**Step 2: Assumptions and variables.**

- Assume there is **no traffic surcharge** and the fares are fixed.
- Let $x$ = distance in km, $C_A$ = fare of A, $C_B$ = fare of B.

**Step 3: Apply mathematics.**

\center{$C_A = 3 + 1.5x$,   $C_B = 6 + x$}
\center{Equal fares: $3 + 1.5x = 6 + x \Rightarrow 0.5x = 3 \Rightarrow x = 6\text{ km}$}

At $6$ km both cost RM12.

**Step 4: Validate.** At $4$ km: $C_A = 9$, $C_B = 10$ (A cheaper). At $10$ km: $C_A = 18$, $C_B = 16$ (B cheaper). The model matches the pattern.

**Step 5: Refine.** In real life, add **waiting time charges** or **surge pricing** if needed.

**Step 6: Report.** *For trips shorter than 6 km, Service A is cheaper. For trips longer than 6 km, Service B is cheaper. At exactly 6 km the fares are equal.*

## 8.4 Writing a Modeling Report

A good report includes:

1. **Title** and **introduction** (background)
2. **Problem statement**
3. **Assumptions and variables**
4. **Solution** (equations, tables, graphs, calculations)
5. **Validation** and discussion of limitations
6. **Conclusion** and recommendations

\tip{Typical modeling topics in the textbook involve **money** (loans, savings, prices), **geometry** (area, volume, optimisation) and **data** (predicting from patterns). Use the mathematics from earlier chapters: **variation, matrices, graphs, statistics and financial maths**.}

\important{**Always state your assumptions.** If an assumption is unrealistic, say how it limits the model. Examiners look for clear **steps**, **correct mathematics**, a **check** of the answer and a **conclusion** that answers the original problem.}

## Self-Check 8

1. Name the six steps of the modeling process in order.
2. Which step comes right after "Validating and interpreting the solution"?
3. In the ride example, what is the fare difference at $8$ km?

**Answers:** 1) Identify and define the problem; make assumptions and identify variables; apply mathematics; validate and interpret; refine; report. 2) Refining the modeling process. 3) $C_A = 15$, $C_B = 14$, so B is RM1 cheaper.

## Wrapping Up

\tip{**In summary:** define → assume → solve → validate → refine → report. A model is a **simplified, useful** picture of reality, and it should be **tested and improved**.}

---

\info{**End of Mathematics Form 5 notebook.**}
