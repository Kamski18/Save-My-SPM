# Matematik Tambahan Tingkatan 4: Panduan Mudah Berserta Contoh

---

## Topik 1: Fungsi & Fungsi Kuadratik

### 1.1 Fungsi & Fungsi Gubahan

#### Konsep Mudah
Bayangkan **fungsi** seperti mesin jual minuman:
- Anda masukkan sesuatu ($x$, domain).
- Mesin memproses ikut peraturan (contoh: darab 2 dan tambah 1).
- Mesin mengeluarkan hasil ($y$, julat).

**Fungsi gubahan** $fg(x)$ bermaksud masukkan $x$ ke dalam mesin $g$ dahulu, kemudian hasil daripada $g$ dimasukkan pula ke dalam mesin $f$.

---

#### Contoh 1 (Fungsi Gubahan)
**Soalan**:
Diberi $f(x) = 2x + 3$ dan $g(x) = x^2 - 1$, cari nilai $fg(3)$.

**Langkah demi Langkah**:
1. **Selesaikan dari dalam ke luar**: Cari nilai $g(3)$ terlebih dahulu.
   Gantikan $x = 3$ ke dalam $g(x)$:
   $$g(3) = (3)^2 - 1 = 9 - 1 = 8$$

2. **Masukkan hasil ke dalam $f$**: Seterusnya hitung $f(8)$.
   Gantikan $x = 8$ ke dalam $f(x)$:
   $$f(8) = 2(8) + 3 = 16 + 3 = 19$$

**Jawapan Akhir**: $fg(3) = 19$

---

### 1.2 Persamaan Kuadratik & Punca-Punca

#### Konsep Asas: HTP dan HDP
Bagi sebarang persamaan kuadratik dalam bentuk piawai $ax^2 + bx + c = 0$:
- **Hasil Tambah Punca (HTP)** = $\alpha + \beta = -\frac{b}{a}$
- **Hasil Darab Punca (HDP)** = $\alpha \beta = \frac{c}{a}$

Formula membentuk persamaan kuadratik baharu:
$$x^2 - (\text{HTP})x + (\text{HDP}) = 0$$

---

#### Contoh 2 (Membentuk Persamaan Kuadratik)
**Soalan**:
Punca-punca bagi $x^2 - 5x + 6 = 0$ ialah $\alpha$ dan $\beta$. Bentuk persamaan kuadratik baharu yang mempunyai punca-punca $2\alpha$ dan $2\beta$.

**Langkah demi Langkah**:
1. **Cari HTP dan HDP asal**:
   Daripada $x^2 - 5x + 6 = 0$:
   - $a = 1, b = -5, c = 6$
   - HTP asal: $\alpha + \beta = -\frac{-5}{1} = 5$
   - HDP asal: $\alpha\beta = \frac{6}{1} = 6$

2. **Cari HTP BAHARU dan HDP BAHARU**:
   - HTP Baharu = $2\alpha + 2\beta = 2(\alpha + \beta) = 2(5) = 10$
   - HDP Baharu = $(2\alpha)(2\beta) = 4(\alpha\beta) = 4(6) = 24$

3. **Masukkan ke dalam bentuk umum**:
   $$x^2 - (\text{HTP Baharu})x + (\text{HDP Baharu}) = 0$$
   $$x^2 - 10x + 24 = 0$$

**Jawapan Akhir**: $x^2 - 10x + 24 = 0$

---

### 1.3 Titik Maksimum / Minimum & Penyempurnaan Kuasa Dua

#### Kaedah Penyempurnaan Kuasa Dua
Tukarkan $f(x) = ax^2 + bx + c$ kepada $f(x) = a(x - h)^2 + k$.
- Titik Pusingan / Bintik (Vertex): $(h, k)$
- Nilai minimum jika $a > 0$ (graf bentuk $\cup$)
- Nilai maksimum jika $a < 0$ (graf bentuk $\cap$)

---

#### Contoh 3 (Bentuk Vertex)
**Soalan**:
Ungkapkan $f(x) = x^2 - 6x + 11$ dalam bentuk $f(x) = (x - h)^2 + k$. Nyatakan nilai minimum bagi $f(x)$ dan nilai $x$ yang sepadan.

**Langkah demi Langkah**:
1. Ambil pekali bagi $x$, iaitu $-6$. Bahagikan dengan $2$ dapat $-3$, kemudian kuasa duakan: $(-3)^2 = 9$.
2. Tambah dan tolak $9$ dalam ungkapan:
   $$f(x) = x^2 - 6x + 9 - 9 + 11$$
3. Permudahkan 3 sebutan pertama menjadi kuasa dua sempurna:
   $$f(x) = (x - 3)^2 - 9 + 11$$
   $$f(x) = (x - 3)^2 + 2$$

4. **Tafsirkan jawapan**:
   - Bandingkan dengan $(x - h)^2 + k$: $h = 3$, $k = 2$.
   - Nilai minimum ialah **$2$**, dan ia berlaku apabila $x = 3$.

---

## Topik 2: Sistem Persamaan, Indeks, Surd & Logaritma

### 2.1 Persamaan Serentak (Linear & Tak Linear)

#### Kaedah Penggantian
1. Jadikan satu pemboleh ubah sebagai tajuk daripada persamaan **linear**.
2. Gantikan ke dalam persamaan **tak linear**.
3. Selesaikan persamaan kuadratik.
4. Cari nilai pemboleh ubah satu lagi.

---

#### Contoh 4
**Soalan**:
Selesaikan persamaan serentak berikut:
$$\begin{cases} x - y = 2 \\ x^2 + y^2 = 10 \end{cases}$$

**Langkah demi Langkah**:
1. **Susun semula persamaan linear**:
   $$x - y = 2 \implies x = y + 2 \quad \text{--- (Persamaan 1)}$$

2. **Gantikan ke dalam persamaan tak linear**:
   $$(y + 2)^2 + y^2 = 10$$
   Kembangkan $(y + 2)^2$:
   $$(y^2 + 4y + 4) + y^2 = 10$$
   $$2y^2 + 4y + 4 - 10 = 0$$
   $$2y^2 + 4y - 6 = 0$$

3. **Permudahkan dan selesaikan $y$**:
   Bahagikan semua dengan 2:
   $$y^2 + 2y - 3 = 0$$
   Faktorkan:
   $$(y + 3)(y - 1) = 0$$
   $$y = -3 \quad \text{atau} \quad y = 1$$

4. **Cari nilai $x$ yang sepadan**:
   - Apabila $y = -3$: $x = (-3) + 2 = -1$
   - Apabila $y = 1$: $x = 1 + 2 = 3$

**Jawapan Akhir**: $(x, y) = (-1, -3)$ atau $(3, 1)$

---

### 2.2 Hukum Logaritma

#### Pengaturseimbangan Log
- $\log_a (A \times B) = \log_a A + \log_a B$
- $\log_a \left(\frac{A}{B}\right) = \log_a A - \log_a B$
- $\log_a (A^k) = k \log_a A$

---

#### Contoh 5 (Persamaan Logaritma)
**Soalan**:
Selesaikan $\log_2 (x + 3) + \log_2 (x - 1) = 5$.

**Langkah demi Langkah**:
1. **Gabungkan logaritma menggunakan petua pendaraban**:
   $$\log_2 [(x + 3)(x - 1)] = 5$$

2. **Tukarkan bentuk logaritma kepada bentuk indeks**:
   *(Petua: $\log_b A = c \implies A = b^c$)*
   $$(x + 3)(x - 1) = 2^5$$
   $$(x + 3)(x - 1) = 32$$

3. **Kembangkan dan selesaikan persamaan kuadratik**:
   $$x^2 + 2x - 3 = 32$$
   $$x^2 + 2x - 35 = 0$$
   Faktorkan:
   $$(x + 7)(x - 5) = 0$$
   $$x = -7 \quad \text{atau} \quad x = 5$$

4. **Semak kesahihan nilai**:
   Logaritma tidak boleh menerima nombor negatif atau sifar!
   - Jika $x = -7$, $\log_2(-7 + 3) = \log_2(-4)$ (Tidak tertakrif).
   - Maka, abaikan $x = -7$.

**Jawapan Akhir**: $x = 5$

---

## Topik 3: Geometri Koordinat & Vektor

### 3.1 Pembahagian Tembereng Garis ($m:n$)

#### Formula
Jika titik $P$ membahagikan garis $AB$ dengan nisbah $m:n$:
$$P = \left( \frac{n x_1 + m x_2}{m + n}, \frac{n y_1 + m y_2}{m + n} \right)$$

---

#### Contoh 6
**Soalan**:
Titik $P$ membahagikan garis yang menyambungkan $A(1, 2)$ dan $B(6, 7)$ mengikut nisbah $2:3$. Cari koordinat titik $P$.

**Langkah demi Langkah**:
1. Kenal pasti maklumat:
   - $(x_1, y_1) = (1, 2)$
   - $(x_2, y_2) = (6, 7)$
   - $m = 2, n = 3$

2. Hitung koordinat-$x$ bagi $P$:
   $$x_P = \frac{3(1) + 2(6)}{2 + 3} = \frac{3 + 12}{5} = \frac{15}{5} = 3$$

3. Hitung koordinat-$y$ bagi $P$:
   $$y_P = \frac{3(2) + 2(7)}{2 + 3} = \frac{6 + 14}{5} = \frac{20}{5} = 4$$

**Jawapan Akhir**: $P(3, 4)$

---

## Topik 4: Kalkulus (Pembezaan & Pengamiran)

### 4.1 Pembezaan (Mencari Kecerunan Tangen)

#### Petua Kuasa Asas
Jika $y = a x^n$, maka $\frac{dy}{dx} = a \cdot n x^{n-1}$.
*(Bawa kuasa ke depan sebagai darab, kurangkan kuasa asal dengan 1)*

---

#### Contoh 7 (Persamaan Tangen)
**Soalan**:
Cari persamaan garis tangen bagi lengkung $y = 2x^2 - 3x + 1$ pada titik $P(2, 3)$.

**Langkah demi Langkah**:
1. **Cari fungsi kecerunan ($\frac{dy}{dx}$)**:
   $$\frac{dy}{dx} = 4x - 3$$

2. **Cari nilai kecerunan ($m$) pada $x = 2$**:
   $$m = 4(2) - 3 = 8 - 3 = 5$$

3. **Gunakan formula persamaan garis lurus**:
   $$y - y_1 = m(x - x_1)$$
   Gantikan $m = 5$ dan titik $(2, 3)$:
   $$y - 3 = 5(x - 2)$$
   $$y - 3 = 5x - 10$$
   $$y = 5x - 7$$

**Jawapan Akhir**: $y = 5x - 7$

---

### 4.2 Pengamiran (Luas di Bawah Lengkung)

#### Formula Asas
$$\int x^n \, dx = \frac{x^{n+1}}{n+1} + C$$

---

#### Contoh 8 (Kamiran Tentu & Luas)
**Soalan**:
Cari luas rantau yang dibatasi oleh lengkung $y = x^2 + 1$, paksi-$x$, dan garis $x = 0$ hingga $x = 2$.

**Langkah demi Langkah**:
1. **Bina kamiran tentu**:
   $$\text{Luas} = \int_{0}^{2} (x^2 + 1) \, dx$$

2. **Kamirkan sebutan demi sebutan**:
   $$\left[ \frac{x^3}{3} + x \right]_0^2$$

3. **Gantikan had atas ($2$) dan had bawah ($0$)**:
   $$\text{Had atas ($x=2$)} = \frac{2^3}{3} + 2 = \frac{8}{3} + 2 = \frac{14}{3}$$
   $$\text{Had bawah ($x=0$)} = \frac{0^3}{3} + 0 = 0$$

4. **Tolak nilai had bawah daripada nilai had atas**:
   $$\text{Luas} = \frac{14}{3} - 0 = \frac{14}{3} \text{ unit}^2$$

**Jawapan Akhir**: $\frac{14}{3} \text{ unit}^2$