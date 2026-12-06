# Matematik Tingkatan 4 (KSSM) — Buku Nota

\info{Nota ini mengikut buku teks **Matematik KSSM Tingkatan 4**, Bab 1 hingga Bab 10. Setiap bab mengandungi **takrif**, **contoh berpenyelesaian**, **kesilapan lazim** dan **semak kendiri** beserta jawapan. Kotak bertanda *Lanjutan* melangkaui sedikit skop buku teks.}

| Bab | Tajuk |
| --- | --- |
| 1 | Fungsi dan Persamaan Kuadratik dalam Satu Pemboleh Ubah |
| 2 | Asas Nombor |
| 3 | Penaakulan Logik |
| 4 | Operasi Set |
| 5 | Rangkaian dalam Teori Graf |
| 6 | Ketaksamaan Linear dalam Dua Pemboleh Ubah |
| 7 | Graf Gerakan |
| 8 | Sukatan Serakan Data Tak Terkumpul |
| 9 | Kebarangkalian Peristiwa Bergabung |
| 10 | Matematik Pengguna: Pengurusan Kewangan |

---

# Bab 1: Fungsi dan Persamaan Kuadratik dalam Satu Pemboleh Ubah

## 1.1 Ungkapan Kuadratik

\definition{**Ungkapan kuadratik dalam satu pemboleh ubah** ialah ungkapan berbentuk $ax^2 + bx + c$ dengan $a$, $b$ dan $c$ ialah **pemalar**, $a \neq 0$, dan $x$ ialah pemboleh ubah.}

- **Kuasa tertinggi** pemboleh ubah ialah **2**.
- $a$ ialah **pekali bagi $x^2$**, $b$ ialah **pekali bagi $x$**, dan $c$ ialah **sebutan pemalar**.
- $b$ atau $c$ boleh bernilai sifar, tetapi **$a$ tidak boleh sifar** (jika tidak, ungkapan itu bukan lagi kuadratik).

| Ungkapan | Kuadratik? | $a$ | $b$ | $c$ |
| --- | --- | --- | --- | --- |
| $2x^2 + 3x - 5$ | Ya | $2$ | $3$ | $-5$ |
| $x^2 - 9$ | Ya | $1$ | $0$ | $-9$ |
| $4x - x^2$ | Ya | $-1$ | $4$ | $0$ |
| $x^3 + x^2$ | Tidak (kuasa tertinggi ialah 3) | — | — | — |
| $\dfrac{1}{x} + x^2$ | Tidak (kuasa $x$ ialah $-1$) | — | — | — |

\important{Susun ungkapan dalam bentuk $ax^2 + bx + c$ **sebelum** menentukan $a$, $b$, $c$. Bagi $4x - x^2$, nilai $a$ ialah $-1$, bukan $4$.}

## 1.2 Fungsi Kuadratik

\definition{**Fungsi kuadratik** ialah fungsi berbentuk $f(x) = ax^2 + bx + c$, $a \neq 0$. Grafnya ialah lengkung licin yang dipanggil **parabola**.}

### Bentuk graf dan nilai $a$

| | $a > 0$ | $a < 0$ |
| --- | --- | --- |
| Bentuk | **Bentuk U** (terbuka ke atas) | **Bentuk ∩** (terbuka ke bawah) |
| Titik pusingan | Titik **minimum** | Titik **maksimum** |

- Semakin besar $|a|$, semakin **sempit** parabola.
- Semakin kecil $|a|$ (hampir 0), semakin **lebar** parabola.

### Kesan $b$ dan $c$

- **$c$ ialah pintasan-$y$.** Apabila $x = 0$, $f(0) = c$. Graf sentiasa memotong paksi-$y$ di $(0, c)$.
- **$b$ mengubah kedudukan paksi simetri.**
  - Jika $b = 0$, paksi simetri ialah **paksi-$y$**.
  - Jika $a$ dan $b$ mempunyai **tanda yang sama**, paksi simetri berada di **sebelah kiri** paksi-$y$.
  - Jika $a$ dan $b$ mempunyai **tanda berlainan**, paksi simetri berada di **sebelah kanan** paksi-$y$.

### Paksi simetri dan titik verteks

\definition{**Paksi simetri** ialah garis mencancang yang membahagikan parabola kepada dua bahagian yang sama. Garis ini melalui **titik maksimum atau titik minimum**.}

- Jika titik pusingan ialah $(h, k)$, persamaan paksi simetri ialah $x = h$.
- Jika graf memotong paksi-$x$ di $x = p$ dan $x = q$, paksi simetri berada **di tengah-tengah** kedua-dua titik itu:

\center{$x = \dfrac{p + q}{2}$}

\info{*Lanjutan:* bagi $f(x) = ax^2 + bx + c$, paksi simetri ialah $x = -\dfrac{b}{2a}$. Gantikan nilai $x$ ini ke dalam $f(x)$ untuk mendapat koordinat-$y$ titik pusingan.}

### Melukis graf fungsi kuadratik

1. Bina **jadual nilai** (pilih julat $x$ yang sesuai).
2. Plot titik pada kertas graf dengan **skala seragam**.
3. Sambungkan titik dengan **lengkung yang licin** (jangan guna pembaris).
4. Labelkan lengkung dan paksi.

\warning{Jangan sambungkan titik dengan garis lurus. Parabola mestilah **licin** di titik pusingan.}

## 1.3 Melakar Graf Fungsi Kuadratik

**Lakaran** tidak memerlukan jadual nilai. Anda hanya perlu **ciri-ciri utama**.

\definition{Untuk melakar $f(x) = ax^2 + bx + c$:
\center{**Langkah 1** Bentuk graf daripada $a$ (U atau ∩)}
\center{**Langkah 2** Pintasan-$y$ ialah $c$}
\center{**Langkah 3** Pintasan-$x$: selesaikan $f(x) = 0$ (memfaktorkan)}
\center{**Langkah 4** Paksi simetri $x = \frac{p+q}{2}$ dan titik pusingan}}

### Contoh 1: Melakar $f(x) = x^2 - 4x + 3$

- $a = 1 > 0$, maka graf berbentuk **U** dengan **titik minimum**.
- Pintasan-$y$: $f(0) = 3$, iaitu titik $(0, 3)$.
- Pintasan-$x$: $x^2 - 4x + 3 = 0$

\center{$(x - 1)(x - 3) = 0$}
\center{$x = 1$ atau $x = 3$}

- Paksi simetri: $x = \dfrac{1 + 3}{2} = 2$.
- Titik pusingan: $f(2) = 4 - 8 + 3 = -1$, maka titik minimum ialah $(2, -1)$.

### Contoh 2: Melakar $f(x) = 6 - x - x^2$

- Tulis semula: $f(x) = -x^2 - x + 6$. Di sini $a = -1 < 0$, maka graf berbentuk **∩** dengan **titik maksimum**.
- Pintasan-$y$: $(0, 6)$.
- Pintasan-$x$: $x^2 + x - 6 = 0 \Rightarrow (x + 3)(x - 2) = 0$, maka $x = -3$ atau $x = 2$.
- Paksi simetri: $x = \dfrac{-3 + 2}{2} = -0.5$.
- Nilai maksimum: $f(-0.5) = 6 + 0.5 - 0.25 = 6.25$, maka titik maksimum ialah $(-0.5,\ 6.25)$.

## 1.4 Persamaan Kuadratik

\definition{**Persamaan kuadratik** dalam satu pemboleh ubah ialah persamaan yang boleh ditulis dalam **bentuk am** $ax^2 + bx + c = 0$, dengan $a \neq 0$.}

\definition{**Punca** persamaan kuadratik ialah nilai pemboleh ubah yang **memenuhi** persamaan itu.}

- Persamaan kuadratik mempunyai **paling banyak dua punca**.

### Membentuk persamaan kuadratik daripada situasi

**Contoh 3:** Panjang sebuah segi empat tepat ialah $3\text{ cm}$ lebih daripada lebarnya, $x$ cm. Luasnya ialah $28\text{ cm}^2$. Bentukkan persamaan kuadratik.

\center{Luas = panjang × lebar}
\center{$x(x + 3) = 28$}
\center{$x^2 + 3x - 28 = 0$}

## 1.5 Menyelesaikan Persamaan Kuadratik

### Kaedah 1: Pemfaktoran

\definition{**Sifat hasil darab sifar:** jika $m \times n = 0$, maka $m = 0$ atau $n = 0$.}

**Langkah:**

1. Tulis persamaan dalam bentuk $ax^2 + bx + c = 0$ (**semua sebutan di satu sebelah, sifar di sebelah lagi**).
2. **Faktorkan** sebelah kiri.
3. Samakan **setiap faktor dengan sifar**.
4. Selesaikan setiap persamaan linear.

**Contoh 4:** Selesaikan $x^2 + 3x - 28 = 0$.

\center{$(x + 7)(x - 4) = 0$}
\center{$x = -7$ atau $x = 4$}

Bagi segi empat tepat dalam Contoh 3, lebar tidak boleh negatif, maka lebar ialah $4\text{ cm}$ dan panjang ialah $7\text{ cm}$. Semak: $4 \times 7 = 28$ ✓.

**Contoh 5:** Selesaikan $2x^2 = 5x + 3$.

\center{$2x^2 - 5x - 3 = 0$}
\center{$(2x + 1)(x - 3) = 0$}
\center{$x = -\dfrac{1}{2}$ atau $x = 3$}

**Contoh 6 (tiada sebutan pemalar):** Selesaikan $3x^2 = 12x$.

\center{$3x^2 - 12x = 0$}
\center{$3x(x - 4) = 0$}
\center{$x = 0$ atau $x = 4$}

\important{**Jangan** bahagikan kedua-dua belah dengan $x$. Anda akan kehilangan punca $x = 0$. Pindahkan semua sebutan ke satu sebelah dan faktorkan.}

**Contoh 7 (beza dua kuasa dua):** Selesaikan $x^2 - 49 = 0$.

\center{$(x - 7)(x + 7) = 0 \Rightarrow x = \pm 7$}

### Kaedah 2: Kaedah graf

\definition{**Punca** persamaan $ax^2 + bx + c = 0$ ialah **koordinat-$x$ bagi titik di mana graf $f(x) = ax^2 + bx + c$ bertemu paksi-$x$** (apabila $f(x) = 0$).}

- Graf memotong paksi-$x$ di **dua titik** → **dua punca berbeza**.
- Graf **menyentuh** paksi-$x$ di satu titik → **dua punca sama**.
- Graf **tidak** bertemu paksi-$x$ → **tiada punca nyata**.

\info{*Lanjutan — rumus kuadratik dan pembeza.* Bagi $ax^2 + bx + c = 0$:
\center{$x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$}
$b^2 - 4ac > 0$: dua punca berbeza. $b^2 - 4ac = 0$: punca sama. $b^2 - 4ac < 0$: tiada punca nyata. Gunakan apabila ungkapan sukar difaktorkan.}

### Menyelesaikan masalah

Ikut empat langkah: **fahami** masalah → **rancang** strategi (bentuk persamaan) → **laksanakan** (selesaikan) → **semak** (tolak punca yang tidak munasabah, contohnya panjang negatif).

**Contoh 8:** Hasil darab dua integer positif berturutan ialah $72$. Cari integer itu.

- Katakan integer itu $n$ dan $n + 1$. Maka $n(n + 1) = 72 \Rightarrow n^2 + n - 72 = 0$.
- $(n + 9)(n - 8) = 0$, maka $n = -9$ (ditolak kerana bukan positif) atau $n = 8$.
- Integer itu ialah **8 dan 9**.

## Semak Kendiri 1

1. Nyatakan $a$, $b$, $c$ bagi $5 - 3x + 2x^2$.
2. Selesaikan $x^2 - 5x + 6 = 0$.
3. Tentukan ciri-ciri $f(x) = x^2 - 2x - 8$: punca, pintasan-$y$, paksi simetri, titik pusingan.

**Jawapan:** 1) $a = 2,\ b = -3,\ c = 5$. 2) $x = 2$ atau $x = 3$. 3) punca $-2$ dan $4$; pintasan-$y$ $-8$; paksi $x = 1$; titik pusingan $(1, -9)$.

## Rumusan

\tip{**Ringkasnya:** tanda $a$ menentukan bentuk graf, $c$ ialah pintasan-$y$, dan punca ialah pintasan-$x$. Untuk menyelesaikan, pindahkan semua sebutan ke satu sebelah, faktorkan, samakan setiap faktor dengan sifar, dan **semak sama ada punca itu munasabah** dalam situasi yang diberi.}

---

# Bab 2: Asas Nombor

## 2.1 Apakah Asas Nombor?

\definition{**Asas nombor** menentukan bilangan digit yang digunakan dan nilai setiap tempat. Dalam **asas $n$**, digitnya ialah $0, 1, \ldots, n-1$ dan nilai tempat ialah kuasa $n$.}

- Sistem harian kita ialah **asas 10** (denari). Nilai tempat: $\ldots, 10^3, 10^2, 10^1, 10^0$.
- Subskrip menunjukkan asas: $1101_2$ dibaca "satu satu sifar satu, asas dua".
- Dalam bab ini asas ialah **2 hingga 10**.

| Asas | Digit yang dibenarkan |
| --- | --- |
| 2 | 0, 1 |
| 3 | 0, 1, 2 |
| 5 | 0, 1, 2, 3, 4 |
| 8 | 0 hingga 7 |
| 10 | 0 hingga 9 |

\warning{Digit **tidak boleh sama dengan atau lebih besar daripada asas**. Maka $253_5$ **tidak sah** (digit 5 tidak dibenarkan dalam asas 5).}

### Nilai tempat dan nilai digit

Bagi $1\,2\,0\,3_4$ dari kanan, nilai tempat ialah $4^0, 4^1, 4^2, 4^3$.

| Digit | 1 | 2 | 0 | 3 |
| --- | --- | --- | --- | --- |
| Nilai tempat | $4^3$ | $4^2$ | $4^1$ | $4^0$ |
| Nilai digit | $1 \times 64$ | $2 \times 16$ | $0 \times 4$ | $3 \times 1$ |

## 2.2 Menukar Asas Nombor

### Daripada asas $n$ kepada asas 10 (kembangkan)

**Contoh 1:** Tukarkan $1101_2$ kepada asas 10.

\center{$1101_2 = 1(2^3) + 1(2^2) + 0(2^1) + 1(2^0)$}
\center{$= 8 + 4 + 0 + 1 = 13_{10}$}

**Contoh 2:** Tukarkan $213_4$ kepada asas 10.

\center{$213_4 = 2(16) + 1(4) + 3(1) = 39_{10}$}

### Daripada asas 10 kepada asas $n$ (pembahagian berulang)

\definition{Bahagikan nombor dengan $n$ berulang kali dan tulis **bakinya**. Berhenti apabila hasil bahagi ialah 0. Baca baki **dari bawah ke atas**.}

**Contoh 3:** Tukarkan $45_{10}$ kepada asas 2.

| Pembahagian | Hasil bahagi | Baki |
| --- | --- | --- |
| $45 \div 2$ | 22 | **1** |
| $22 \div 2$ | 11 | **0** |
| $11 \div 2$ | 5 | **1** |
| $5 \div 2$ | 2 | **1** |
| $2 \div 2$ | 1 | **0** |
| $1 \div 2$ | 0 | **1** |

Baca baki ke atas: $45_{10} = 101101_2$.

\important{Baki dibaca dari **bawah ke atas**. Membaca dari atas ke bawah ialah kesilapan paling lazim.}

### Daripada satu asas kepada asas lain (bukan asas 10)

Tukar **melalui asas 10**: asas $m$ → asas 10 → asas $n$.

**Contoh 4:** Tukarkan $213_4$ kepada asas 6.

- $213_4 = 39_{10}$ (daripada Contoh 2).
- $39 \div 6 = 6$ baki $3$; $6 \div 6 = 1$ baki $0$; $1 \div 6 = 0$ baki $1$.
- Baca ke atas: $213_4 = 103_6$. Semak: $1(36) + 0 + 3 = 39$ ✓.

\tip{**Jalan pintas antara asas 2 dengan asas 8 atau asas 4:** kumpulkan digit dua asas dalam kumpulan 3 (untuk asas 8) atau 2 (untuk asas 4) bermula dari kanan. Contohnya $101\,101_2 = 55_8$ kerana $101_2 = 5$.}

## 2.3 Operasi ke atas Nombor dalam Asas $n$

### Penambahan

Tambah lajur demi lajur dari kanan. Jika jumlah lajur **$n$ atau lebih**, tulis bakinya dan **bawa hasil bahagi** ke lajur seterusnya.

**Contoh 5:** $1101_2 + 1011_2$

| Lajur (kanan ke kiri) | Pengiraan |
| --- | --- |
| 1 | $1 + 1 = 2 = 10_2$ → tulis 0, bawa 1 |
| 2 | $0 + 1 + 1 = 2$ → tulis 0, bawa 1 |
| 3 | $1 + 0 + 1 = 2$ → tulis 0, bawa 1 |
| 4 | $1 + 1 + 1 = 3 = 11_2$ → tulis 1, bawa 1 |
| 5 | bawa 1 → tulis 1 |

Jawapan: $11000_2$. Semak: $13 + 11 = 24 = 11000_2$ ✓.

### Penolakan

Jika digit atas lebih kecil, **pinjam 1 daripada lajur sebelah kiri**. Satu yang dipinjam bernilai **$n$** dalam lajur di sebelah kanannya.

**Contoh 6:** $421_5 - 134_5$

- Sa (unit): $1 - 4$ tidak boleh. Pinjam daripada lajur 5: $5 + 1 - 4 = 2$.
- Lima: kini $1 - 3$ tidak boleh. Pinjam daripada lajur 25: $5 + 1 - 3 = 3$.
- Dua puluh lima: $3 - 1 = 2$.

Jawapan: $232_5$. Semak: $111 - 44 = 67 = 232_5$ ✓.

\warning{Apabila meminjam dalam asas $n$, anda meminjam **$n$**, bukan 10.}

## 2.4 Penyelesaian Masalah

**Contoh 7:** Cari nilai $n$ jika $123_n = 38_{10}$.

\center{$1(n^2) + 2(n) + 3 = 38$}
\center{$n^2 + 2n - 35 = 0$}
\center{$(n + 7)(n - 5) = 0$}

$n = 5$ (tolak $-7$). Semak: $25 + 10 + 3 = 38$ ✓. Ini berkait terus dengan **Bab 1**.

## Semak Kendiri 2

1. Tukarkan $10110_2$ kepada asas 10.
2. Tukarkan $100_{10}$ kepada asas 5.
3. Hitung $234_5 + 123_5$.

**Jawapan:** 1) $22$. 2) $400_5$. 3) $412_5$.

## Rumusan

\tip{**Ringkasnya:** ke asas 10, **kembangkan** dengan kuasa asas. Daripada asas 10, **bahagi berulang** dan baca baki **ke atas**. Antara dua asas bukan 10, tukar **melalui asas 10**. Dalam pengiraan, bawa dan pinjam dalam unit asas itu.}

---

# Bab 3: Penaakulan Logik

## 3.1 Pernyataan

\definition{**Pernyataan** ialah ayat yang **sama ada benar atau palsu, tetapi tidak kedua-duanya**.}

| Ayat | Pernyataan? | Nilai kebenaran |
| --- | --- | --- |
| $5 + 3 = 8$ | Ya | Benar |
| Segi tiga mempunyai 4 sisi. | Ya | Palsu |
| Adakah $7$ nombor perdana? | Tidak (soalan) | — |
| Tutup pintu itu! | Tidak (arahan) | — |
| $x + 2 = 5$ | Tidak (bergantung pada $x$) | — |
| Durian sangat sedap. | Tidak (pendapat) | — |

\important{Ayat yang mengandungi **nilai tak diketahui** ($x$), **soalan**, **arahan**, **seruan** atau **pendapat** **bukan** pernyataan.}

### Pengkuantiti

\definition{**Pengkuantiti** menyatakan **berapa banyak** objek yang memenuhi sesuatu pernyataan. Contoh: **semua**, **setiap**, **sebilangan**, **beberapa**, **satu daripada**, **sebahagian**.}

- "**Semua** segi empat sama mempunyai empat sisi yang sama panjang." (benar)
- "**Sebilangan** nombor perdana ialah nombor genap." (benar: hanya 2)
- Untuk menunjukkan pernyataan "semua" itu **palsu**, cukup dengan **satu contoh penyangkal**.

### Penafian

\definition{**Penafian** bagi pernyataan $p$, ditulis $\sim p$, mempunyai **nilai kebenaran yang bertentangan** dengan $p$.}

| $p$ | $\sim p$ |
| --- | --- |
| Benar | Palsu |
| Palsu | Benar |

- $p$: "$12$ ialah gandaan $5$." (Palsu) → $\sim p$: "$12$ **bukan** gandaan $5$." (Benar)
- Penafian pengkuantiti:
  - "**Semua** $A$ ialah $B$" → "**Sebilangan** $A$ **bukan** $B$."
  - "**Sebilangan** $A$ ialah $B$" → "**Tiada** $A$ ialah $B$."

### Pernyataan majmuk: "dan" dan "atau"

| $p$ | $q$ | $p$ **dan** $q$ | $p$ **atau** $q$ |
| --- | --- | --- | --- |
| B | B | **B** | **B** |
| B | P | P | **B** |
| P | B | P | **B** |
| P | P | P | P |

- "**dan**" benar **hanya apabila kedua-duanya** benar.
- "**atau**" palsu **hanya apabila kedua-duanya** palsu.

\tip{Anggap "dan" sebagai *ketat* (perlu kedua-duanya) dan "atau" sebagai *murah hati* (cukup salah satu).}

### Implikasi

\definition{**Implikasi** "jika $p$, maka $q$": $p$ ialah **antejadian** (hipotesis) dan $q$ ialah **akibat** (kesimpulan).}

\definition{**"$p$ jika dan hanya jika $q$"** bermaksud **dua** implikasi:
\center{(i) Jika $p$, maka $q$}
\center{(ii) Jika $q$, maka $p$}
Kedua-duanya mesti benar supaya pernyataan "jika dan hanya jika" itu benar.}

### Akas, songsangan dan kontrapositif

Bermula daripada implikasi "**Jika $p$, maka $q$**":

| Nama | Bentuk | Contoh (daripada "Jika $x > 5$, maka $x > 3$") |
| --- | --- | --- |
| Asal | Jika $p$, maka $q$ | Jika $x > 5$, maka $x > 3$. (Benar) |
| **Akas** | Jika $q$, maka $p$ | Jika $x > 3$, maka $x > 5$. (Palsu, cth. $x = 4$) |
| **Songsangan** | Jika $\sim p$, maka $\sim q$ | Jika $x \le 5$, maka $x \le 3$. (Palsu, cth. $x = 4$) |
| **Kontrapositif** | Jika $\sim q$, maka $\sim p$ | Jika $x \le 3$, maka $x \le 5$. (Benar) |

\important{Implikasi dan **kontrapositifnya** sentiasa mempunyai **nilai kebenaran yang sama**. Akas dan songsangan **tidak** semestinya benar walaupun implikasi asal benar.}

Untuk **menyangkal** implikasi, beri **contoh penyangkal**: kes di mana $p$ benar tetapi $q$ palsu.

## 3.2 Hujah

\definition{**Hujah** ialah satu set pernyataan. Pernyataan yang diberi ialah **premis**; pernyataan yang diperoleh daripadanya ialah **kesimpulan**.}

### Hujah deduktif (umum → khusus)

Hujah deduktif **sah** jika kesimpulan **mesti benar** apabila premis benar. Hujah itu **mantap** jika ia sah **dan** semua premis benar.

| | Bentuk I | Bentuk II | Bentuk III |
| --- | --- | --- | --- |
| Premis 1 | Semua $A$ ialah $B$. | Jika $p$, maka $q$. | Jika $p$, maka $q$. |
| Premis 2 | $C$ ialah $A$. | $p$ benar. | $\sim q$ benar. |
| Kesimpulan | $C$ ialah $B$. | $q$ benar. | $\sim p$ benar. |

**Contoh 1 (Bentuk I):** Semua gandaan 4 ialah nombor genap. 20 ialah gandaan 4. **Kesimpulan:** 20 ialah nombor genap.

**Contoh 2 (Bentuk II):** Jika hujan, padang basah. Hari hujan. **Kesimpulan:** padang basah.

**Contoh 3 (Bentuk III):** Jika hujan, padang basah. Padang **tidak** basah. **Kesimpulan:** hari **tidak** hujan.

\warning{Sah tidak bermaksud benar. "Semua burung boleh terbang. Burung penguin ialah burung. Maka penguin boleh terbang." ialah **sah** dari segi bentuk tetapi **tidak mantap**, kerana Premis 1 palsu.}

### Hujah induktif (khusus → umum)

\definition{**Hujah induktif** menggunakan **kes atau pola khusus** untuk membuat **kesimpulan umum** (konjektur).}

- Hujah itu **kuat** jika premis menjadikan kesimpulan **sangat berkemungkinan** benar.
- Hujah itu **lemah** jika premis menjadikan kesimpulan **tidak berkemungkinan** benar.
- Hujah itu **meyakinkan** jika ia kuat **dan** semua premis benar; jika tidak, ia **tidak meyakinkan**.

**Contoh 4:** $1^3 = 1$, $1^3 + 2^3 = 9$, $1^3 + 2^3 + 3^3 = 36$. Jumlah $1, 9, 36$ ialah kuasa dua sempurna. **Kesimpulan:** jumlah $n$ kuasa tiga pertama ialah kuasa dua sempurna. (Hujah induktif kuat.)

**Contoh 5:** Tiga rakan saya dari Kelas 4A suka bola sepak. **Kesimpulan:** semua murid Kelas 4A suka bola sepak. (Lemah: sampel terlalu kecil.)

\info{**Konjektur** boleh disangkal dengan satu contoh penyangkal, tetapi **tidak boleh dibuktikan** hanya dengan menyemak lebih banyak contoh. Hanya hujah deduktif yang boleh membuktikannya.}

## Semak Kendiri 3

1. Adakah "$2x - 1 = 7$" suatu pernyataan? Mengapa?
2. Tulis akas dan kontrapositif bagi "Jika suatu bentuk ialah segi empat sama, maka bentuk itu ialah segi empat tepat."
3. Lengkapkan hujah: *Premis 1: Jika $x$ genap, maka $x^2$ genap. Premis 2: $x^2 = 15$ tidak genap.* Kesimpulan?

**Jawapan:** 1) Bukan, kerana mengandungi nilai tak diketahui $x$. 2) Akas: "Jika suatu bentuk ialah segi empat tepat, maka bentuk itu ialah segi empat sama." Kontrapositif: "Jika suatu bentuk bukan segi empat tepat, maka bentuk itu bukan segi empat sama." 3) $x$ **tidak** genap (Bentuk III).

## Rumusan

\tip{**Ringkasnya:** pernyataan sama ada benar atau palsu (tidak kedua-duanya). "Dan" perlu kedua-duanya, "atau" cukup salah satu. Ingat **kontrapositif** sentiasa sepadan dengan implikasi asal. Dalam hujah, *deduktif* = umum → khusus (sah/mantap) dan *induktif* = khusus → umum (kuat/meyakinkan).}

---

# Bab 4: Operasi Set

## Imbasan Pantas Tatatanda Set

| Simbol | Maksud |
| --- | --- |
| $\xi$ | Set semesta (semua unsur yang dibincangkan) |
| $\in$, $\notin$ | ialah unsur bagi, bukan unsur bagi |
| $\emptyset$ atau $\{\ \}$ | Set kosong |
| $A \subset B$ | $A$ ialah subset bagi $B$ |
| $A'$ | Pelengkap set $A$ (unsur dalam $\xi$ tetapi **bukan** dalam $A$) |
| $n(A)$ | Bilangan unsur dalam $A$ |
| $\cap$ | Persilangan |
| $\cup$ | Kesatuan |

\important{Baca **set semesta** $\xi$ dahulu. Pelengkap $A'$ hanya bermakna berbanding $\xi$.}

## 4.1 Persilangan Set

\definition{**Persilangan** set $A$ dan $B$, ditulis $A \cap B$, ialah set unsur yang menjadi unsur bagi **kedua-dua** $A$ **dan** $B$.}

- Dalam gambar rajah Venn, $A \cap B$ ialah **kawasan bertindih** antara dua bulatan.
- Jika $A \subset B$, maka $A \cap B = A$.
- Jika $A$ dan $B$ tiada unsur sepunya (**set tak bercantum**), maka $A \cap B = \emptyset$.
- Perkataan "**dan**" dalam soalan biasanya bermaksud persilangan.

**Contoh 1:** $\xi = \{1, 2, 3, \ldots, 10\}$, $A = \{2, 3, 5, 7\}$ (nombor perdana), $B = \{1, 3, 5, 7, 9\}$ (nombor ganjil).

\center{$A \cap B = \{3, 5, 7\}$, maka $n(A \cap B) = 3$}

### Tiga set

$P \cap Q \cap R$ ialah kawasan yang sepunya bagi **ketiga-tiga** bulatan. Dalam gambar rajah Venn tiga bulatan terdapat **8 kawasan** (termasuk kawasan di luar semua bulatan).

## 4.2 Kesatuan Set

\definition{**Kesatuan** set $A$ dan $B$, ditulis $A \cup B$, ialah set unsur yang menjadi unsur bagi $A$ **atau** $B$ **atau kedua-duanya**.}

- Dalam gambar rajah Venn, $A \cup B$ ialah **seluruh kawasan** yang dilitupi kedua-dua bulatan.
- Jika $A \subset B$, maka $A \cup B = B$.
- Setiap unsur disenaraikan **hanya sekali** dalam kesatuan.

\center{$A \cup B = \{1, 2, 3, 5, 7, 9\}$ (daripada Contoh 1)}

\definition{**Rumus pengiraan:**
\center{$n(A \cup B) = n(A) + n(B) - n(A \cap B)$}}

Kita menolak $n(A \cap B)$ kerana unsur yang bertindih telah dikira **dua kali**.

Semak dengan Contoh 1: $4 + 5 - 3 = 6$ ✓.

## 4.3 Gabungan Operasi Set

### Pelengkap bagi kesatuan atau persilangan

| Ungkapan | Maksud | Daripada Contoh 1 |
| --- | --- | --- |
| $(A \cup B)'$ | Bukan dalam $A$ **dan** bukan dalam $B$ (di luar kedua-dua bulatan) | $\{4, 6, 8, 10\}$ |
| $(A \cap B)'$ | Semua unsur kecuali kawasan bertindih | $\{1, 2, 4, 6, 8, 9, 10\}$ |
| $A' \cap B$ | Dalam $B$ tetapi bukan dalam $A$ | $\{1, 9\}$ |
| $A \cap B'$ | Dalam $A$ tetapi bukan dalam $B$ | $\{2\}$ |

\info{**Hukum De Morgan** (berguna untuk menyemak): $(A \cup B)' = A' \cap B'$ dan $(A \cap B)' = A' \cup B'$.}

### Tiga set

**Contoh 2:** $\xi = \{1, 2, \ldots, 10\}$, $P = \{1, 2, 3, 4, 5, 6\}$, $Q = \{4, 5, 6, 7, 8\}$, $R = \{2, 4, 6, 8, 10\}$.

- $P \cap Q = \{4, 5, 6\}$, $P \cap R = \{2, 4, 6\}$, $Q \cap R = \{4, 6, 8\}$, $P \cap Q \cap R = \{4, 6\}$.
- $(P \cup Q) \cap R$: $P \cup Q = \{1, \ldots, 8\}$, maka jawapannya $\{2, 4, 6, 8\}$.
- $P \cap (Q \cup R)$: $Q \cup R = \{4, 5, 6, 7, 8, 10\}$, maka jawapannya $\{4, 5, 6\}$.
- $(P \cap Q) \cup R = \{2, 4, 5, 6, 8, 10\}$.

\warning{**Kurungan mengubah jawapan.** $(P \cup Q) \cap R \neq P \cup (Q \cap R)$ secara amnya. Selesaikan kurungan dahulu.}

**Petua melukis gambar rajah Venn tiga set:** isi $P \cap Q \cap R$ **dahulu**, kemudian kawasan pertindihan dua set (tolak bahagian tengah), kemudian kawasan "sahaja", dan akhir sekali kawasan di luar.

### Penyelesaian masalah dengan gambar rajah Venn

**Contoh 3:** Dalam sebuah kelas 40 murid, 25 suka bola sepak ($F$), 18 suka bola keranjang ($B$) dan 8 suka kedua-duanya.

(a) $n(F \cup B) = 25 + 18 - 8 = 35$.
(b) Murid yang tidak suka kedua-duanya: $40 - 35 = 5$.
(c) Bola sepak sahaja: $25 - 8 = 17$. Bola keranjang sahaja: $18 - 8 = 10$.
(d) Semak: $17 + 8 + 10 + 5 = 40$ ✓.

## Semak Kendiri 4

1. $A = \{a, b, c, d\}$, $B = \{c, d, e\}$. Cari $A \cap B$ dan $A \cup B$.
2. Jika $n(A) = 12$, $n(B) = 9$, $n(A \cap B) = 4$, cari $n(A \cup B)$.
3. Jika $n(\xi) = 30$, $n(A \cup B) = 22$, cari $n(A \cup B)'$.

**Jawapan:** 1) $\{c, d\}$; $\{a, b, c, d, e\}$. 2) $17$. 3) $8$.

## Rumusan

\tip{**Ringkasnya:** $\cap$ = "dan" (bertindih), $\cup$ = "atau" (semua), $'$ = "bukan". Gunakan $n(A \cup B) = n(A) + n(B) - n(A \cap B)$ dan **isi gambar rajah Venn dari tengah ke luar**.}

---

# Bab 5: Rangkaian dalam Teori Graf

## 5.1 Graf dan Rangkaian

\definition{**Graf** terdiri daripada **bucu** (titik) yang disambungkan oleh **tepi** (garis atau lengkung). **Rangkaian** ialah graf yang digunakan untuk mewakili situasi sebenar seperti jalan raya, penerbangan atau hubungan persahabatan.}

- $V$ = set bucu; $n(V)$ = bilangan bucu.
- $E$ = set tepi; $n(E)$ = bilangan tepi. Tepi ditulis mengikut bucu hujungnya, cth. $(A, B)$.

**Contoh:** $V = \{A, B, C, D\}$, $E = \{(A,B), (A,C), (B,C), (C,D)\}$, maka $n(V) = 4$ dan $n(E) = 4$.

### Darjah bucu

\definition{**Darjah** sesuatu bucu ialah **bilangan tepi** yang bertemu di bucu itu. **Gelung** menambah **2** kepada darjah bucunya.}

| Bucu | $A$ | $B$ | $C$ | $D$ |
| --- | --- | --- | --- | --- |
| Darjah | 2 | 2 | 3 | 1 |

\definition{**Jumlah darjah = 2 × bilangan tepi.**
\center{$\sum \text{darjah} = 2 \times n(E)$}}

Semak: $2 + 2 + 3 + 1 = 8 = 2 \times 4$ ✓. Setiap tepi mempunyai dua hujung, maka dikira dua kali.

\tip{Jumlah semua darjah sentiasa **genap**. Jika anda mendapat jumlah ganjil, bermakna ada kesilapan mengira.}

## 5.2 Jenis Graf

| Jenis | Penerangan |
| --- | --- |
| **Graf mudah** | Tiada gelung dan tiada berbilang tepi |
| **Berbilang tepi** | Dua atau lebih tepi yang menyambung **pasangan bucu yang sama** |
| **Gelung** | Tepi yang bermula dan berakhir di **bucu yang sama** |
| **Graf terarah** | Tepi mempunyai **anak panah** yang menunjukkan arah |
| **Graf berpemberat** | Setiap tepi mempunyai **nombor** (jarak, kos, masa) |

### Graf terarah: darjah masuk dan darjah keluar

- **Darjah masuk** sesuatu bucu = bilangan tepi yang **masuk** (anak panah menuju bucu itu).
- **Darjah keluar** sesuatu bucu = bilangan tepi yang **keluar**.
- **Jumlah darjah masuk = jumlah darjah keluar = bilangan tepi.**

### Graf berpemberat

**Pemberat** sesuatu lintasan ialah **jumlah pemberat** tepi-tepinya. Untuk mencari **lintasan terpendek** (jumlah pemberat paling kecil) antara dua bucu, senaraikan lintasan yang mungkin dan bandingkan jumlahnya.

**Contoh 4:** Lintasan dari $P$ ke $S$: $P \to Q \to S$ dengan pemberat $4 + 7 = 11$, atau $P \to R \to S$ dengan pemberat $5 + 3 = 8$. Lintasan terpendek ialah $P \to R \to S$ dengan jumlah pemberat $8$.

## 5.3 Subgraf dan Pokok

\definition{**Subgraf** ialah graf yang dibentuk daripada **sebahagian bucu dan tepi** sesuatu graf lain.}

\definition{**Pokok** ialah **graf mudah yang bersambung dan tidak mempunyai kitaran** (tiada lintasan tertutup).}

- Pokok yang mempunyai $n$ bucu mempunyai tepat **$n - 1$ tepi**.
- Pokok ialah subgraf jika ia dilukis menggunakan sebahagian graf yang lebih besar.

\info{*Lanjutan:* **pokok mercu** (*spanning tree*) ialah subgraf berbentuk pokok yang merangkumi **semua** bucu graf asal. Pokok mercu dengan jumlah pemberat paling kecil ialah **pokok mercu minimum**.}

\important{**Subgraf hanya boleh menggunakan bucu dan tepi yang wujud dalam graf asal**, dan setiap tepi mesti mengekalkan kedua-dua bucu hujungnya.}

## Semak Kendiri 5

1. Sebuah graf mempunyai tepi $(A,B), (B,C), (C,D), (D,A), (A,C)$. Beri darjah setiap bucu.
2. Sebuah graf mudah mempunyai 5 bucu dengan darjah $2, 3, 3, 2, 2$. Berapakah bilangan tepi?
3. Sebuah pokok mempunyai 9 bucu. Berapakah bilangan tepi?

**Jawapan:** 1) $A = 3, B = 2, C = 3, D = 2$. 2) $12 \div 2 = 6$ tepi. 3) $8$.

## Rumusan

\tip{**Ringkasnya:** darjah = bilangan tepi pada sesuatu bucu, gelung dikira dua kali, dan **jumlah darjah ialah dua kali bilangan tepi**. Kenali jenis graf (mudah, berbilang tepi/gelung, terarah, berpemberat) dan ingat bahawa pokok dengan $n$ bucu mempunyai $n - 1$ tepi.}

---

# Bab 6: Ketaksamaan Linear dalam Dua Pemboleh Ubah

## 6.1 Ketaksamaan Linear dalam Dua Pemboleh Ubah

\definition{**Ketaksamaan linear dalam dua pemboleh ubah** berbentuk $ax + by > c$ (atau $<$, $\ge$, $\le$), dengan $a$, $b$, $c$ ialah pemalar dan $x$, $y$ ialah pemboleh ubah.}

### Melukis garis sempadan

| Simbol | Jenis garis | Titik pada garis |
| --- | --- | --- |
| $>$ atau $<$ | Garis **putus-putus** | **Tidak** termasuk |
| $\ge$ atau $\le$ | Garis **padu** | **Termasuk** |

### Menentukan sebelah yang perlu dilorek

1. Lukis garis $ax + by = c$ (putus-putus atau padu).
2. Pilih satu **titik ujian** yang tidak terletak pada garis (asalan $(0,0)$ paling mudah).
3. Gantikan ke dalam ketaksamaan. Jika **benar**, lorek sebelah yang **mengandungi** titik ujian. Jika **palsu**, lorek sebelah **yang lain**.

**Peraturan ringkas** (apabila $y$ ialah perkara rumus):

- $y > mx + c$ atau $y \ge mx + c$ → rantau **di atas** garis.
- $y < mx + c$ atau $y \le mx + c$ → rantau **di bawah** garis.
- $x > k$ → rantau di sebelah **kanan** $x = k$; $x < k$ → rantau di sebelah **kiri**.

**Contoh 1:** Tunjukkan rantau bagi $y \ge 2x - 1$.

- Sempadan $y = 2x - 1$, **padu** (kerana $\ge$). Titik: $(0, -1)$ dan $(1, 1)$.
- Uji $(0, 0)$: $0 \ge -1$ benar, maka lorek sebelah yang mengandungi asalan (di atas garis).

\warning{Jika asalan **terletak pada** garis (contohnya $y = 2x$), anda **tidak boleh** menggunakannya sebagai titik ujian. Pilih titik lain seperti $(1, 0)$.}

### Menulis ketaksamaan daripada graf

- Cari **persamaan garis sempadan** ($y = mx + c$ atau $x = k$).
- Putus-putus → $>$ atau $<$; padu → $\ge$ atau $\le$.
- Pilih satu titik dalam rantau berlorek dan semak arah yang menjadikannya benar.

## 6.2 Sistem Ketaksamaan Linear dalam Dua Pemboleh Ubah

\definition{**Rantau penyelesaian** bagi suatu sistem ialah rantau di mana kawasan berlorek bagi **semua** ketaksamaan **bertindih**. Setiap titik dalam rantau ini memenuhi semua ketaksamaan.}

**Contoh 2:** Tunjukkan rantau yang memenuhi $y \ge 1$, $x + y \le 5$ dan $y \le x + 1$.

- Lukis $y = 1$ (padu), $x + y = 5$ (padu) dan $y = x + 1$ (padu).
- Rantau penyelesaian ialah segi tiga dengan bucu yang diperoleh dengan menyelesaikan pasangan garis:
  - $y = 1$ dan $y = x + 1$: $(0, 1)$
  - $y = 1$ dan $x + y = 5$: $(4, 1)$
  - $y = x + 1$ dan $x + y = 5$: $x + (x + 1) = 5 \Rightarrow x = 2$, maka $(2, 3)$
- Semak dengan titik ujian $(2, 2)$: $2 \ge 1$ ✓, $4 \le 5$ ✓, $2 \le 3$ ✓. Maka $(2,2)$ berada dalam rantau itu.

### Masalah kehidupan sebenar

**Contoh 3:** Sebuah kantin menjual $x$ pinggan nasi lemak dan $y$ pinggan mi goreng. Kantin itu menjual paling banyak 50 pinggan, nasi lemak sekurang-kurangnya 3 kali ganda mi goreng, dan sekurang-kurangnya 5 pinggan mi goreng.

\center{$x + y \le 50$,   $x \ge 3y$,   $y \ge 5$}

Bolehkah kantin menjual 30 nasi lemak dan 10 mi goreng? $x + y = 40 \le 50$ ✓; $30 \ge 30$ ✓; $10 \ge 5$ ✓. **Boleh**, dan titik itu terletak pada sempadan $x = 3y$, maka dibenarkan kerana garis itu padu.

\important{Terjemah perkataan dengan teliti: "**paling banyak**" → $\le$; "**sekurang-kurangnya**" → $\ge$; "**lebih daripada**" → $>$; "**kurang daripada**" → $<$. Jika $x$ dan $y$ mewakili bilangan objek, nilainya biasanya **nombor bulat $\ge 0$**.}

## Semak Kendiri 6

1. Patutkah garis bagi $2x + y > 6$ padu atau putus-putus?
2. Adakah $(1, 3)$ berada dalam rantau $y \le 2x + 1$?
3. Tulis ketaksamaan: "jumlah kos $x$ batang pen (RM2 setiap satu) dan $y$ buah buku (RM5 setiap satu) paling banyak RM40".

**Jawapan:** 1) Putus-putus. 2) $3 \le 3$ benar, maka ya (pada sempadan padu). 3) $2x + 5y \le 40$.

## Rumusan

\tip{**Ringkasnya:** putus-putus untuk $>$ dan $<$, padu untuk $\ge$ dan $\le$; uji satu titik untuk memilih sebelah; bagi suatu sistem, jawapannya ialah **kawasan bertindih** semua rantau. Tukar "paling banyak / sekurang-kurangnya" kepada $\le$ / $\ge$ dengan betul.}

---

# Bab 7: Graf Gerakan

## 7.1 Graf Jarak-Masa

\definition{**Graf jarak-masa** menunjukkan **jarak dari satu titik tetap** (paksi mencancang) melawan **masa** (paksi mengufuk).}

### Membaca graf

| Ciri graf | Maksud |
| --- | --- |
| Garis lurus **condong ke atas** | Bergerak menjauhi pada **laju malar** |
| Garis **mengufuk** | **Pegun** (laju = 0) |
| Garis lurus **condong ke bawah** | **Kembali** ke titik permulaan |
| Garis yang **lebih curam** | **Lebih laju** |
| Lengkung | Laju berubah |

\definition{**Laju = kecerunan graf jarak-masa.**
\center{$\text{Laju} = \dfrac{\text{perubahan jarak}}{\text{perubahan masa}}$}
\center{$\text{Laju purata} = \dfrac{\text{jumlah jarak yang dilalui}}{\text{jumlah masa yang diambil}}$}}

### Contoh 1

Ali berbasikal dari rumah: 0 → 60 km dalam jam pertama; berehat dari $t = 1$ hingga $t = 1.5$ j; kemudian pulang ke rumah dan tiba pada $t = 3$ j.

- Laju dalam jam pertama: $\dfrac{60}{1} = 60\text{ km/j}$.
- Berehat: kecerunan 0, maka laju $= 0$.
- Perjalanan pulang: $\dfrac{60}{3 - 1.5} = 40\text{ km/j}$ (kecerunan negatif, tetapi laju positif).
- Jumlah jarak yang dilalui $= 60 + 60 = 120\text{ km}$; jumlah masa $= 3\text{ j}$.
- Laju purata $= \dfrac{120}{3} = 40\text{ km/j}$.

\important{**Jumlah jarak yang dilalui** termasuk perjalanan pulang ($60 + 60 = 120$ km), walaupun Ali berakhir di tempat permulaan. **Jangan** gunakan kedudukan akhir sebagai jarak yang dilalui.}

\tip{**Penukaran unit:** km/j → m/s: bahagi dengan $3.6$. m/s → km/j: darab dengan $3.6$. Contohnya $72\text{ km/j} = 20\text{ m/s}$.}

## 7.2 Graf Laju-Masa

\definition{**Graf laju-masa** menunjukkan **laju** (paksi mencancang) melawan **masa** (paksi mengufuk).}

| Ciri graf | Maksud |
| --- | --- |
| Garis **condong ke atas** | **Pecutan** (bertambah laju) |
| Garis **mengufuk** | **Laju seragam (malar)**, pecutan $= 0$ |
| Garis **condong ke bawah** | **Nyahpecutan** (berkurang laju) |
| Garis pada paksi masa | Pegun |

\definition{**Pecutan = kecerunan graf laju-masa.**
\center{$a = \dfrac{v - u}{t}$   (unit: $\text{m s}^{-2}$)}
**Jarak yang dilalui = luas di bawah graf laju-masa.**}

- Segi empat tepat: $\text{panjang} \times \text{lebar}$.
- Segi tiga: $\tfrac{1}{2} \times \text{tapak} \times \text{tinggi}$.
- Trapezium: $\tfrac{1}{2}(a + b) \times h$ dengan $a$, $b$ ialah **sisi selari** (iaitu sisi mencancang jika masa di paksi mengufuk).

### Contoh 2

Sebuah kereta memecut daripada keadaan rehat kepada $12\text{ m/s}$ dalam $4$ s, bergerak pada $12\text{ m/s}$ selama $6$ s, kemudian berhenti dalam $4$ s.

- Pecutan (0 hingga 4 s): $\dfrac{12 - 0}{4} = 3\text{ m s}^{-2}$.
- Laju seragam dari $t = 4$ hingga $t = 10$: pecutan $= 0$.
- Nyahpecutan: $\dfrac{0 - 12}{4} = -3\text{ m s}^{-2}$, maka **nyahpecutan ialah $3\text{ m s}^{-2}$**.
- Jarak $= \tfrac{1}{2}(4)(12) + 6(12) + \tfrac{1}{2}(4)(12) = 24 + 72 + 24 = 120\text{ m}$.
- Laju purata $= \dfrac{120}{14} \approx 8.57\text{ m/s}$.

### Contoh 3 (mencari laju yang tidak diketahui)

Sebutir zarah memecut daripada keadaan rehat kepada $v\text{ m/s}$ dalam $5$ s, kemudian bergerak pada $v\text{ m/s}$ selama $10$ s. Jarak yang dilalui ialah $175$ m. Cari $v$.

\center{$\tfrac{1}{2}(5)(v) + 10v = 175$}
\center{$12.5v = 175 \Rightarrow v = 14\text{ m/s}$}

\warning{**Kecerunan negatif** pada graf laju-masa bermaksud **nyahpecutan**. Pada **graf jarak-masa** ia bermaksud **bergerak kembali**. Bentuk yang sama bermakna lain pada setiap graf, maka semak paksi dahulu.}

## Semak Kendiri 7

1. Graf jarak-masa naik dari $(0, 0)$ ke $(2, 90)$. Cari laju dalam km/j.
2. Graf laju-masa bergerak dari $(0, 4)$ ke $(8, 20)$. Cari pecutan.
3. Cari jarak bagi laju malar $15\text{ m/s}$ selama $12$ s.

**Jawapan:** 1) $45\text{ km/j}$. 2) $\dfrac{20 - 4}{8} = 2\text{ m s}^{-2}$. 3) $180\text{ m}$.

## Rumusan

\tip{**Ringkasnya:** kecerunan jarak-masa = **laju**; kecerunan laju-masa = **pecutan**; **luas** di bawah laju-masa = **jarak**. Semak paksi dan unit, dan ingat laju purata = jumlah jarak ÷ jumlah masa.}

---

# Bab 8: Sukatan Serakan Data Tak Terkumpul

## 8.1 Serakan

\definition{**Serakan** menerangkan **tahap taburan** nilai dalam suatu set data. Sukatan serakan termasuk **julat**, **julat antara kuartil**, **varians** dan **sisihan piawai**.}

### Cara mempersembahkan data

- **Plot titik:** satu titik bagi setiap nilai data di atas garis nombor. Mudah untuk melihat kelompok dan data terpencil.
- **Plot batang-dan-daun:** **batang** mengandungi digit permulaan, **daun** mengandungi digit terakhir. Sentiasa sertakan **kekunci** (cth. $2\,|\,5$ bermaksud $25$).
- **Plot kotak:** kotak dari $Q_1$ hingga $Q_3$ dengan garis pada median, dan misai ke nilai minimum dan maksimum.

## 8.2 Sukatan Serakan

### Julat

\center{$\text{Julat} = \text{nilai terbesar} - \text{nilai terkecil}$}

### Kuartil dan julat antara kuartil (JAK)

Langkah (mengikut buku teks):

1. Susun data mengikut **tertib menaik**.
2. Cari **median** ($Q_2$).
3. Bahagikan data kepada bahagian **sebelum** dan **selepas** median (**kecualikan median** apabila bilangan data ganjil).
4. $Q_1$ = median bahagian bawah; $Q_3$ = median bahagian atas.

\center{$\text{JAK} = Q_3 - Q_1$}

**Contoh 1:** Data: $11, 14, 14, 17, 19, 20, 20, 21, 22$ ($n = 9$).

- Median $= 19$. Bahagian bawah: $11, 14, 14, 17$ → $Q_1 = \dfrac{14 + 14}{2} = 14$. Bahagian atas: $20, 20, 21, 22$ → $Q_3 = \dfrac{20 + 21}{2} = 20.5$.
- $\text{JAK} = 20.5 - 14 = 6.5$ ✓ (sepadan dengan buku teks).

**Contoh 2:** Data: $2, 4, 4, 4, 5, 5, 7, 9$ ($n = 8$).

- Median $= \dfrac{4 + 5}{2} = 4.5$. $Q_1 = \dfrac{4 + 4}{2} = 4$, $Q_3 = \dfrac{5 + 7}{2} = 6$.
- Julat $= 9 - 2 = 7$; $\text{JAK} = 6 - 4 = 2$.

\info{**JAK** mengukur serakan **50% data di tengah**, maka **tidak dipengaruhi oleh nilai ekstrem** (data terpencil). **Julat** sangat dipengaruhi oleh nilai ekstrem.}

### Varians dan sisihan piawai

\definition{Bagi data tak terkumpul $x_1, x_2, \ldots, x_N$ dengan min $\mu$:
\center{$\mu = \dfrac{\sum x}{N}$}
\center{$\sigma^2 = \dfrac{\sum (x - \mu)^2}{N} = \dfrac{\sum x^2}{N} - \mu^2$}
\center{$\sigma = \sqrt{\sigma^2}$ (sisihan piawai)}}

Bagi data berkekerapan $f$: $\sigma^2 = \dfrac{\sum f(x - \mu)^2}{\sum f} = \dfrac{\sum f x^2}{\sum f} - \mu^2$.

**Contoh 3:** Data daripada Contoh 2: $2, 4, 4, 4, 5, 5, 7, 9$.

- $\mu = \dfrac{40}{8} = 5$.
- $\sum x^2 = 4 + 16 + 16 + 16 + 25 + 25 + 49 + 81 = 232$.
- $\sigma^2 = \dfrac{232}{8} - 5^2 = 29 - 25 = 4$.
- $\sigma = \sqrt{4} = 2$.

\important{**Sisihan piawai** ialah punca kuasa dua varians, maka ia mempunyai **unit yang sama** dengan data. Varians mempunyai unit kuasa dua. Jangan lupa mengambil punca kuasa dua pada akhir pengiraan.}

### Membandingkan dua set data

**Sisihan piawai yang lebih kecil** bermaksud data **lebih hampir dengan min** dan lebih **konsisten**. Sisihan piawai yang lebih besar bermaksud data lebih bertaburan.

## 8.3 Kesan Perubahan Data

| Perubahan pada setiap nilai | Min | Julat / JAK | Sisihan piawai | Varians |
| --- | --- | --- | --- | --- |
| **Tambah** $k$ | $+k$ | tidak berubah | tidak berubah | tidak berubah |
| **Tolak** $k$ | $-k$ | tidak berubah | tidak berubah | tidak berubah |
| **Darab** dengan $k$ | $\times k$ | $\times k$ | $\times k$ | $\times k^2$ |
| **Bahagi** dengan $k$ | $\div k$ | $\div k$ | $\div k$ | $\div k^2$ |

(Menggunakan $k > 0$; jika $k < 0$ sukatan serakan didarab dengan $|k|$.)

**Contoh 4:** Suatu set data mempunyai min $5$ dan sisihan piawai $2$. Setiap nilai didarab dengan $3$ kemudian ditambah $1$. Min baharu $= 5 \times 3 + 1 = 16$. Sisihan piawai baharu $= 2 \times 3 = 6$ (menambah $1$ tidak mengubah serakan).

## Semak Kendiri 8

1. Cari julat dan JAK bagi $3, 5, 6, 8, 9, 11, 14$.
2. Cari varians dan sisihan piawai bagi $1, 3, 5, 7$.
3. Min $= 10$, sisihan piawai $= 4$. Setiap nilai dibahagi dengan 2. Nyatakan min dan sisihan piawai baharu.

**Jawapan:** 1) Julat $11$; median $8$, $Q_1 = 5$, $Q_3 = 11$, JAK $6$. 2) $\mu = 4$, $\sigma^2 = \dfrac{1 + 9 + 25 + 49}{4} - 16 = 5$, $\sigma = \sqrt{5} \approx 2.24$. 3) min $5$, sisihan piawai $2$.

## Rumusan

\tip{**Ringkasnya:** julat mudah tetapi sensitif kepada data terpencil; $\text{JAK} = Q_3 - Q_1$ lebih boleh dipercayai; $\sigma^2 = \dfrac{\sum x^2}{N} - \mu^2$. Menambah pemalar hanya menganjak min; mendarab mengubah skala min **dan** serakan.}

---

# Bab 9: Kebarangkalian Peristiwa Bergabung

## 9.1 Peristiwa Bergabung

\definition{**Peristiwa bergabung** dibentuk dengan menggabungkan dua atau lebih peristiwa menggunakan "**dan**" (kedua-duanya berlaku) atau "**atau**" (sekurang-kurangnya satu berlaku).}

- Kebarangkalian peristiwa $A$: $P(A) = \dfrac{n(A)}{n(S)}$ dengan $S$ ialah ruang sampel.
- $0 \le P(A) \le 1$, dan $P(A') = 1 - P(A)$.
- "$A$ dan $B$" ialah $A \cap B$; "$A$ atau $B$" ialah $A \cup B$.

## 9.2 Peristiwa Bersandar dan Peristiwa Tak Bersandar

\definition{Dua peristiwa **tak bersandar** jika berlakunya satu peristiwa **tidak mempengaruhi** kebarangkalian peristiwa yang satu lagi. Jika sebaliknya, peristiwa itu **bersandar**.}

\definition{**Peristiwa tak bersandar:**
\center{$P(A \cap B) = P(A) \times P(B)$}}

**Contoh 1:** Gulingkan sebiji dadu dan lambungkan sekeping syiling. $P(\text{6 dan kepala}) = \dfrac{1}{6} \times \dfrac{1}{2} = \dfrac{1}{12}$.

### Peristiwa bersandar (tanpa pengembalian)

Apabila item dikeluarkan **tanpa pengembalian**, jumlah dan kandungan **berubah** selepas pengeluaran pertama.

**Contoh 2:** Sebuah beg mengandungi 5 bola merah dan 3 bola biru. Dua biji bola dikeluarkan satu demi satu **tanpa pengembalian**. Cari $P(\text{kedua-duanya merah})$.

\center{$P = \dfrac{5}{8} \times \dfrac{4}{7} = \dfrac{20}{56} = \dfrac{5}{14}$}

Jika bola pertama **dikembalikan**, peristiwa itu tak bersandar: $\dfrac{5}{8} \times \dfrac{5}{8} = \dfrac{25}{64}$.

\warning{"Dengan pengembalian" → peristiwa **tak bersandar** (kebarangkalian tidak berubah). "Tanpa pengembalian" → peristiwa **bersandar** (kurangkan pengangka dan penyebut).}

## 9.3 Peristiwa Saling Eksklusif dan Peristiwa Tidak Saling Eksklusif

\definition{Peristiwa **saling eksklusif** ialah peristiwa yang **tidak boleh berlaku serentak**: $A \cap B = \emptyset$. Jika sebaliknya, peristiwa itu **tidak saling eksklusif**.}

\definition{**Saling eksklusif:**
\center{$P(A \cup B) = P(A) + P(B)$}
**Tidak saling eksklusif:**
\center{$P(A \cup B) = P(A) + P(B) - P(A \cap B)$}}

**Contoh 3 (saling eksklusif):** Gulingkan dadu. $P(\text{genap atau 5}) = \dfrac{3}{6} + \dfrac{1}{6} = \dfrac{4}{6} = \dfrac{2}{3}$ (nombor tidak boleh genap dan 5 serentak).

**Contoh 4 (tidak saling eksklusif):** Gulingkan dadu. $A$ = genap $= \{2, 4, 6\}$, $B$ = lebih daripada 3 $= \{4, 5, 6\}$, $A \cap B = \{4, 6\}$.

\center{$P(A \cup B) = \dfrac{3}{6} + \dfrac{3}{6} - \dfrac{2}{6} = \dfrac{4}{6} = \dfrac{2}{3}$}

Semak dengan penyenaraian: $A \cup B = \{2, 4, 5, 6\}$, iaitu $4$ kesudahan ✓.

## 9.4 Aplikasi Kebarangkalian Peristiwa Bergabung

Masalah **"sekurang-kurangnya satu"** paling mudah diselesaikan dengan pelengkap:

\center{$P(\text{sekurang-kurangnya satu}) = 1 - P(\text{tiada})$}

**Contoh 5:** Kebarangkalian Aina lewat ialah $0.2$ dan kebarangkalian Bala lewat ialah $0.1$, secara tak bersandar.

- $P(\text{kedua-duanya lewat}) = 0.2 \times 0.1 = 0.02$.
- $P(\text{kedua-duanya tidak lewat}) = 0.8 \times 0.9 = 0.72$.
- $P(\text{sekurang-kurangnya seorang lewat}) = 1 - 0.72 = 0.28$.

## Semak Kendiri 9

1. Sekeping syiling adil dilambung dua kali. Cari $P(\text{dua kepala})$.
2. Sekeping kad dipilih daripada 10 kad bernombor 1 hingga 10. Cari $P(\text{gandaan 3 atau gandaan 5})$.
3. Beg: 4 bola merah, 6 bola hijau. Dua bola dikeluarkan tanpa pengembalian. Cari $P(\text{kedua-duanya hijau})$.

**Jawapan:** 1) $\dfrac{1}{4}$. 2) $\{3, 6, 9, 5, 10\}$ ialah $\dfrac{5}{10} = \dfrac{1}{2}$ (saling eksklusif). 3) $\dfrac{6}{10} \times \dfrac{5}{9} = \dfrac{1}{3}$.

## Rumusan

\tip{**Ringkasnya:** "dan" → darab (tak bersandar) dan berhati-hati dengan peristiwa bersandar; "atau" → tambah, dan **tolak pertindihan** apabila peristiwa tidak saling eksklusif. Gunakan pelengkap untuk "sekurang-kurangnya satu".}

---

# Bab 10: Matematik Pengguna: Pengurusan Kewangan

## 10.1 Perancangan dan Pengurusan Kewangan

\definition{**Pengurusan kewangan** ialah proses mengurus wang daripada **sumber pendapatan** kepada **simpanan, perbelanjaan, perlindungan dan pelaburan**.}

### Lima langkah proses pengurusan kewangan

| Langkah | Apa yang perlu dilakukan |
| --- | --- |
| 1. **Menetapkan matlamat** | Tentukan apa yang ingin dicapai dan utamakan |
| 2. **Menilai status kewangan** | Lihat aset, liabiliti dan bayaran tertunggak |
| 3. **Mewujudkan pelan kewangan** | Rancang pendapatan, perbelanjaan dan simpanan |
| 4. **Melaksanakan pelan kewangan** | Ikut pelan; banding perbelanjaan dirancang dan sebenar |
| 5. **Menyemak dan menyemak semula** | Laraskan pelan apabila keadaan berubah |

### Langkah 1: Menetapkan matlamat

- **Matlamat jangka pendek:** dicapai dalam **kurang daripada 1 tahun** (cth. membeli komputer riba atau telefon).
- **Matlamat jangka panjang:** biasanya mengambil masa **lebih daripada 5 tahun** (cth. persaraan, pendidikan anak, rumah).
- Utamakan **keperluan** (makanan, tempat tinggal, pakaian) sebelum **kehendak**.

\definition{**Matlamat SMART:**
\center{**S**pesifik · **B**oleh diukur · **B**oleh dicapai · **R**ealistik · **T**empoh masa (*Specific, Measurable, Attainable, Realistic, Time-bound*)}}

**Contoh 1:** Encik Yusuf merancang lawatan Hari Keluarga ke Port Dickson dalam 6 bulan dengan kos RM1 500. Dia menyimpan RM250 sebulan daripada pendapatan RM2 500.

- **Spesifik:** lawatan ke tempat tertentu. **Boleh diukur:** dia tahu kosnya RM1 500.
- **Boleh dicapai:** RM250 sebulan mampu dibayar daripada RM2 500. **Realistik:** $6 \times 250 = \text{RM}1\,500$ ✓.
- **Tempoh masa:** dalam 6 bulan. Maka matlamat itu mengikut konsep SMART.

\tip{**Simpanan bulanan yang diperlukan** $= \dfrac{\text{jumlah matlamat}}{\text{bilangan bulan}}$. Bagi RM1 500 dalam 6 bulan: $\dfrac{1500}{6} = \text{RM}250$.}

### Langkah 2: Menilai status kewangan

- **Aset:** barang berharga yang dimiliki (tunai, simpanan, deposit tetap, amanah saham, saham, hartanah).
- **Liabiliti:** apa yang terhutang (pinjaman bank, hutang kad kredit, bil belum bayar).
- Sebagai panduan umum, simpan wang (**dana kecemasan**) yang cukup untuk keperluan asas selama **sekurang-kurangnya enam bulan**.

### Langkah 3: Mewujudkan pelan kewangan

| Aliran masuk tunai (pendapatan) | Aliran keluar tunai (perbelanjaan) |
| --- | --- |
| **Pendapatan aktif:** gaji, elaun, komisen | **Perbelanjaan tetap:** sewa, insurans, ansuran pinjaman dan kereta, bayaran kad kredit |
| **Pendapatan pasif:** sewa diterima, faedah, dividen | **Perbelanjaan boleh ubah:** petrol, barangan runcit, bil elektrik dan air |

\center{$\text{Aliran tunai} = \text{Jumlah pendapatan} - \text{Jumlah perbelanjaan}$}

- **Aliran tunai positif** (lebihan): pendapatan > perbelanjaan.
- **Aliran tunai negatif** (defisit): pendapatan < perbelanjaan.

**Contoh 2:** Encik Derrick memperoleh pendapatan aktif RM3 000 dan pendapatan pasif RM1 000. Perbelanjaan tetap RM1 350 dan perbelanjaan boleh ubah RM650.

\center{Aliran tunai $= 3000 + 1000 - 1350 - 650 = \text{RM}2\,000$ (positif)}

Jika dia tiada pendapatan pasif dan perbelanjaan meningkat 60%: perbelanjaan baharu $= 160\% \times 2000 = \text{RM}3\,200$, maka aliran tunai $= 3000 - 3200 = -\text{RM}200$ (negatif). Dia mungkin perlu menggunakan kemudahan kredit, yang berisiko.

\warning{Peningkatan 60% dalam Contoh 2 dikenakan pada **jumlah perbelanjaan RM2 000** ($1350 + 650$), bukan pada pendapatan. Cari jumlah perbelanjaan dahulu.}

### Langkah 4: Melaksanakan pelan

- Bandingkan perbelanjaan **dirancang** dengan **sebenar** setiap bulan.
- Jika jumlah sebenar melebihi yang dirancang (cth. elektrik dirancang RM150 tetapi dibelanjakan RM200), **kurangkan** sebanyak perbezaan itu (RM50).
- Bayar **komitmen tetap** dahulu; bayaran lewat menyebabkan caj tambahan dan penalti.
- Pastikan aliran tunai bulanan sentiasa **positif**.

### Langkah 5: Menyemak dan menyemak semula

Jika aliran tunai negatif atau matlamat tidak tercapai, **ubah tingkah laku perbelanjaan**, cari pendapatan tambahan, atau **laraskan matlamat** dan tempoh masa.

## Semak Kendiri 10

1. Pendapatan: RM3 200 (aktif) + RM300 (pasif). Perbelanjaan: RM1 400 tetap, RM900 boleh ubah. Cari aliran tunai.
2. Berapakah simpanan sebulan yang diperlukan untuk mencapai RM12 000 dalam 2 tahun?
3. Adakah "Saya mahu menyimpan lebih banyak wang" matlamat SMART? Jelaskan.

**Jawapan:** 1) $3500 - 2300 = \text{RM}1\,200$ (positif). 2) $\dfrac{12000}{24} = \text{RM}500$. 3) Bukan. Ia tidak spesifik, tidak boleh diukur dan tiada tempoh masa.

## Rumusan

\tip{**Ringkasnya:** tetapkan matlamat **SMART**, nilai aset dan liabiliti, rancang pendapatan berbanding perbelanjaan tetap dan boleh ubah, ikut dan semak pelan itu. Sasarkan **aliran tunai positif** dan simpan dana kecemasan sekurang-kurangnya enam bulan.}

---

\info{**Tamat nota Matematik Tingkatan 4.**}
