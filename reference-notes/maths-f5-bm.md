# Matematik Tingkatan 5 (KSSM) — Buku Nota

\info{Nota ini mengikut buku teks **Matematik KSSM Tingkatan 5**, Bab 1 hingga Bab 8. Setiap bab mengandungi **takrif**, **contoh berpenyelesaian**, **kesilapan lazim** dan **semak kendiri** beserta jawapan. Kotak bertanda *Lanjutan* melangkaui sedikit skop buku teks. Angka wang (kadar cukai, tarif) ialah angka yang dicetak dalam buku teks dan **tertakluk kepada perubahan**.}

| Bab | Tajuk |
| --- | --- |
| 1 | Ubahan |
| 2 | Matriks |
| 3 | Matematik Pengguna: Insurans |
| 4 | Matematik Pengguna: Percukaian |
| 5 | Kekongruenan, Pembesaran dan Gabungan Transformasi |
| 6 | Nisbah dan Graf Fungsi Trigonometri |
| 7 | Sukatan Serakan Data Terkumpul |
| 8 | Pemodelan Matematik |

---

# Bab 1: Ubahan

## 1.1 Ubahan Langsung

\definition{**$y$ berubah secara langsung dengan $x^n$** bermaksud $y$ bertambah (atau berkurang) apabila $x^n$ bertambah (atau berkurang), pada **nisbah malar**. Ditulis $y \propto x^n$ dan:
\center{$y = kx^n$}
dengan $k$ ialah **pemalar ubahan** ($k \neq 0$).}

- Jika $y \propto x$, graf $y$ melawan $x$ ialah **garis lurus melalui asalan**.
- Jika $y \propto x^2$, graf $y$ melawan $x^2$ ialah garis lurus melalui asalan.
- Untuk membandingkan dua situasi: $\dfrac{y_1}{x_1^{\,n}} = \dfrac{y_2}{x_2^{\,n}}$.

### Langkah penyelesaian

1. Tulis **hubungan**: $y \propto x^n$.
2. Tulis **persamaan** $y = kx^n$.
3. Gunakan pasangan nilai yang diberi untuk mencari $k$.
4. Tulis **persamaan dengan nilai $k$**.
5. Gantikan untuk mencari nilai yang tidak diketahui.

**Contoh 1:** $y \propto x$ dan $y = 12$ apabila $x = 4$. Cari $y$ apabila $x = 7$.

\center{$y = kx \Rightarrow 12 = k(4) \Rightarrow k = 3$}
\center{$y = 3x \Rightarrow y = 3(7) = 21$}

**Contoh 2:** $y \propto x^2$ dan $y = 50$ apabila $x = 5$. Cari $y$ apabila $x = 3$, dan $x$ apabila $y = 128$.

\center{$50 = k(25) \Rightarrow k = 2$, maka $y = 2x^2$}
\center{$x = 3$: $y = 2(9) = 18$}
\center{$y = 128$: $x^2 = 64 \Rightarrow x = 8$ (nilai positif jika $x$ ialah panjang)}

## 1.2 Ubahan Songsang

\definition{**$y$ berubah secara songsang dengan $x^n$** bermaksud $y$ **berkurang** apabila $x^n$ bertambah (dan sebaliknya). Ditulis $y \propto \dfrac{1}{x^n}$ dan:
\center{$y = \dfrac{k}{x^n}$   atau   $x^n y = k$}}

- Hasil darab $x^n y$ ialah **malar**: $x_1^{\,n} y_1 = x_2^{\,n} y_2$.
- Graf $y$ melawan $x$ ialah **lengkung** yang tidak menyentuh paksi.

**Contoh 3:** $y \propto \dfrac{1}{x}$ dan $y = 6$ apabila $x = 4$. Cari $y$ apabila $x = 8$.

\center{$k = xy = 4 \times 6 = 24$, maka $y = \dfrac{24}{x}$}
\center{$y = \dfrac{24}{8} = 3$}

**Contoh 4:** $y \propto \dfrac{1}{x^2}$ dan $y = 5$ apabila $x = 2$. Cari $y$ apabila $x = 10$.

\center{$k = x^2 y = 4 \times 5 = 20$, maka $y = \dfrac{20}{x^2} = \dfrac{20}{100} = 0.2$}

**Contoh 5 (soalan perkataan):** Masa $t$ minit untuk memenuhkan sebuah tangki berubah secara songsang dengan bilangan paip $n$. Tiga paip mengambil $12$ minit. Berapa lamakah $4$ paip akan mengambil masa?

\center{$k = nt = 3 \times 12 = 36$}
\center{$t = \dfrac{36}{4} = 9\text{ minit}$}

## 1.3 Ubahan Bergabung

\definition{**Ubahan bergabung** melibatkan ubahan **langsung dan/atau songsang** bersama-sama, atau **ubahan bersama** (lebih daripada dua pemboleh ubah).}

| Pernyataan | Persamaan |
| --- | --- |
| $y$ berubah secara langsung dengan $x$ dan $z$ (bersama) | $y = kxz$ |
| $y$ berubah secara langsung dengan $x$ dan secara songsang dengan $z$ | $y = \dfrac{kx}{z}$ |
| $y$ berubah secara langsung dengan $x^2$ dan secara songsang dengan $\sqrt{z}$ | $y = \dfrac{kx^2}{\sqrt{z}}$ |

**Contoh 6:** $y \propto \dfrac{x^2}{z}$ dan $y = 18$ apabila $x = 3$, $z = 2$. Cari $y$ apabila $x = 6$, $z = 8$.

\center{$y = \dfrac{kx^2}{z} \Rightarrow 18 = \dfrac{k(9)}{2} \Rightarrow k = 4$}
\center{$y = \dfrac{4x^2}{z} = \dfrac{4(36)}{8} = 18$}

\important{**Baca perkataan dengan teliti.** "Berubah **secara langsung**" → $y = kx^n$. "Berubah **secara songsang**" → $y = \dfrac{k}{x^n}$. "Berubah **secara bersama**" → darab. Kuasa dalam pernyataan (cth. "dengan **kuasa dua** $x$") mesti muncul dalam persamaan.}

\warning{Sentiasa **cari $k$ dahulu** dan **tulis persamaan dengan $k$ digantikan** sebelum mencari nilai yang tidak diketahui. Langkah ini sering dilangkau dan menjadi punca kesilapan.}

### Ujian jadual ringkas

| Hubungan | Perkara yang kekal malar |
| --- | --- |
| $y \propto x^n$ | $\dfrac{y}{x^n}$ |
| $y \propto \dfrac{1}{x^n}$ | $x^n y$ |
| $y \propto \dfrac{x}{z}$ | $\dfrac{yz}{x}$ |

## Semak Kendiri 1

1. $y \propto x^3$, $y = 16$ apabila $x = 2$. Cari $y$ apabila $x = 3$.
2. $y \propto \dfrac{1}{x}$, $y = 10$ apabila $x = 3$. Cari $x$ apabila $y = 5$.
3. $y \propto \dfrac{x}{z}$, $y = 8$ apabila $x = 4$, $z = 3$. Cari $y$ apabila $x = 9$, $z = 6$.

**Jawapan:** 1) $k = 2$, $y = 54$. 2) $k = 30$, $x = 6$. 3) $k = 6$, $y = \dfrac{6 \times 9}{6} = 9$.

## Rumusan

\tip{**Ringkasnya:** kenal pasti jenis ubahan daripada perkataan, tulis $y = kx^n$, $y = \dfrac{k}{x^n}$ atau bentuk bergabung, **cari $k$**, kemudian gantikan. Bagi ubahan langsung $\dfrac{y}{x^n}$ malar; bagi ubahan songsang $x^n y$ malar.}

---

# Bab 2: Matriks

## 2.1 Matriks

\definition{**Matriks** ialah **tatasusunan nombor berbentuk segi empat tepat** yang disusun dalam **baris** dan **lajur**, dan dalam tanda kurungan. Setiap nombor ialah **unsur**.}

- **Peringkat** matriks ialah **bilangan baris × bilangan lajur**, ditulis $m \times n$.
- $A = \begin{pmatrix} 2 & 1 & 4 \\ 0 & 3 & 5 \end{pmatrix}$ berperingkat $2 \times 3$ (2 baris, 3 lajur).
- Unsur pada baris $i$, lajur $j$ ialah $a_{ij}$. Di sini $a_{23} = 5$.

| Jenis | Penerangan | Contoh |
| --- | --- | --- |
| **Matriks baris** | satu baris ($1 \times n$) | $\begin{pmatrix} 3 & 5 & 7 \end{pmatrix}$ |
| **Matriks lajur** | satu lajur ($m \times 1$) | $\begin{pmatrix} 3 \\ 5 \end{pmatrix}$ |
| **Matriks segi empat sama** | baris = lajur | $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ |
| **Matriks sifar** | semua unsur 0 | $\begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}$ |
| **Matriks identiti** $I$ | segi empat sama, 1 pada pepenjuru utama, 0 di tempat lain | $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ |

\important{Baris dahulu, **kemudian** lajur. Matriks $2 \times 3$ **tidak** sama peringkat dengan matriks $3 \times 2$.}

### Matriks yang sama

\definition{Dua matriks **sama** jika mempunyai **peringkat yang sama** dan **unsur sepadan adalah sama**.}

**Contoh 1:** $\begin{pmatrix} x & 3 \\ 2 & y + 1 \end{pmatrix} = \begin{pmatrix} 5 & 3 \\ 2 & 9 \end{pmatrix}$ memberi $x = 5$ dan $y + 1 = 9 \Rightarrow y = 8$.

## 2.2 Operasi Asas Matriks

### Penambahan dan penolakan

- Hanya boleh dilakukan jika matriks mempunyai **peringkat yang sama**.
- Tambah atau tolak **unsur sepadan**.

Katakan $A = \begin{pmatrix} 2 & 1 \\ 3 & 4 \end{pmatrix}$ dan $B = \begin{pmatrix} 1 & 0 \\ 5 & 2 \end{pmatrix}$.

\center{$A + B = \begin{pmatrix} 3 & 1 \\ 8 & 6 \end{pmatrix}$,   $A - B = \begin{pmatrix} 1 & 1 \\ -2 & 2 \end{pmatrix}$}

### Pendaraban dengan suatu nombor (skalar)

Darab **setiap unsur** dengan nombor itu.

\center{$3A = \begin{pmatrix} 6 & 3 \\ 9 & 12 \end{pmatrix}$}

### Pendaraban dua matriks

\definition{$A \times B$ hanya boleh dilakukan jika **bilangan lajur $A$ = bilangan baris $B$**. Jika $A$ berperingkat $m \times n$ dan $B$ berperingkat $n \times p$, maka $AB$ berperingkat $m \times p$.}

Setiap unsur $AB$ = **baris $A$ × lajur $B$** (darab unsur sepadan dan tambah).

\center{$AB = \begin{pmatrix} 2 & 1 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 5 & 2 \end{pmatrix} = \begin{pmatrix} 2(1)+1(5) & 2(0)+1(2) \\ 3(1)+4(5) & 3(0)+4(2) \end{pmatrix} = \begin{pmatrix} 7 & 2 \\ 23 & 8 \end{pmatrix}$}

\center{$BA = \begin{pmatrix} 2 & 1 \\ 16 & 13 \end{pmatrix}$}

\warning{**$AB \neq BA$ secara amnya.** Pendaraban matriks **tidak bertukar tertib**, maka susunan penting. Semak peringkat dahulu: $2 \times 3$ didarab $3 \times 1$ memberi $2 \times 1$, tetapi sebaliknya tidak boleh dilakukan.}

### Matriks identiti

\definition{Bagi sebarang matriks segi empat sama $A$ dan matriks identiti $I$ yang sama peringkat: $AI = IA = A$.}

### Matriks songsang bagi matriks $2 \times 2$

\definition{Jika $A = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$, maka
\center{$A^{-1} = \dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$}
dan $AA^{-1} = A^{-1}A = I$. Matriks songsang wujud hanya jika $ad - bc \neq 0$.}

- **Tukar tempat** $a$ dan $d$; **tukar tanda** $b$ dan $c$; bahagi dengan **penentu** $ad - bc$.
- Jika $ad - bc = 0$, matriks itu **tiada songsang** (matriks *singular*).

**Contoh 2:** Cari songsang bagi $M = \begin{pmatrix} 4 & 3 \\ 2 & 2 \end{pmatrix}$.

\center{$ad - bc = 4(2) - 3(2) = 2$}
\center{$M^{-1} = \dfrac{1}{2}\begin{pmatrix} 2 & -3 \\ -2 & 4 \end{pmatrix} = \begin{pmatrix} 1 & -1.5 \\ -1 & 2 \end{pmatrix}$}

## 2.3 Menyelesaikan Persamaan Linear Serentak Menggunakan Matriks

Tulis persamaan $ax + by = p$, $cx + dy = q$ sebagai

\center{$\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} p \\ q \end{pmatrix}$}

Darabkan kedua-dua belah **dari sebelah kiri** dengan matriks songsang:

\center{$\begin{pmatrix} x \\ y \end{pmatrix} = \dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}\begin{pmatrix} p \\ q \end{pmatrix}$}

**Contoh 3:** Selesaikan $3x + 2y = 12$ dan $x + y = 5$.

- $\begin{pmatrix} 3 & 2 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 12 \\ 5 \end{pmatrix}$, penentu $= 3(1) - 2(1) = 1$.
- $\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 1 & -2 \\ -1 & 3 \end{pmatrix}\begin{pmatrix} 12 \\ 5 \end{pmatrix} = \begin{pmatrix} 12 - 10 \\ -12 + 15 \end{pmatrix} = \begin{pmatrix} 2 \\ 3 \end{pmatrix}$.
- Maka $x = 2$, $y = 3$. Semak: $3(2) + 2(3) = 12$ ✓ dan $2 + 3 = 5$ ✓.

**Contoh 4:** Selesaikan $x + 2y = 8$ dan $3x - y = 3$.

- Penentu $= 1(-1) - 2(3) = -7$.
- $\begin{pmatrix} x \\ y \end{pmatrix} = \dfrac{1}{-7}\begin{pmatrix} -1 & -2 \\ -3 & 1 \end{pmatrix}\begin{pmatrix} 8 \\ 3 \end{pmatrix} = \dfrac{1}{-7}\begin{pmatrix} -14 \\ -21 \end{pmatrix} = \begin{pmatrix} 2 \\ 3 \end{pmatrix}$.

\important{Letakkan matriks songsang **di sebelah kiri** lajur jawapan: $A^{-1}\begin{pmatrix} p \\ q \end{pmatrix}$. Menulisnya di sebelah kanan memberi hasil darab yang salah (atau mustahil).}

## Semak Kendiri 2

1. Nyatakan peringkat $\begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{pmatrix}$.
2. Cari $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}\begin{pmatrix} 2 \\ 1 \end{pmatrix}$.
3. Cari songsang bagi $\begin{pmatrix} 2 & 5 \\ 1 & 3 \end{pmatrix}$.

**Jawapan:** 1) $2 \times 3$. 2) $\begin{pmatrix} 4 \\ 10 \end{pmatrix}$. 3) penentu $= 1$, maka $\begin{pmatrix} 3 & -5 \\ -1 & 2 \end{pmatrix}$.

## Rumusan

\tip{**Ringkasnya:** tambah/tolak hanya matriks yang sama peringkat; bagi $AB$, peringkat **dalam** mesti sama; $AB \neq BA$; songsang bagi $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ ialah $\dfrac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$; selesaikan persamaan serentak dengan $X = A^{-1}B$.}

---

# Bab 3: Matematik Pengguna: Insurans

## 3.1 Risiko dan Perlindungan Insurans

\definition{**Insurans** ialah **kontrak** antara **syarikat insurans** dengan **pemegang polisi**. Pemegang polisi membayar **premium**; sebagai balasan, syarikat membayar **pampasan** bagi kerugian yang dilindungi dalam polisi.}

| Istilah | Maksud |
| --- | --- |
| **Pemegang polisi** | Individu yang membeli insurans dan menerima pampasan |
| **Syarikat insurans** | Pihak yang bersetuju membayar pampasan |
| **Premium** | Wang yang dibayar oleh pemegang polisi kepada syarikat insurans |
| **Jumlah diinsuranskan / nilai muka polisi** | Jumlah perlindungan yang dibeli |
| **Prinsip ganti rugi** | Pampasan memulihkan pemegang polisi kepada **keadaan sebelum kerugian** dan **tidak melebihi kerugian** (serta tidak melebihi jumlah diinsuranskan) |

Insurans **tidak** menghalang kerugian daripada berlaku; ia mengurangkan **beban kewangan** apabila kerugian berlaku.

### Insurans hayat dan insurans am

- **Insurans hayat** membayar jumlah tertentu apabila berlaku **kematian** (atau peristiwa lain yang dinyatakan seperti penyakit kritikal atau hilang upaya menyeluruh dan kekal).
- **Insurans am** melindungi kerugian atau kerosakan **selain** yang dilindungi insurans hayat. Perlindungan biasanya **satu tahun atau kurang**.

| Jenis insurans am | Melindungi |
| --- | --- |
| **Motor** | Kerugian atau kerosakan berkaitan penggunaan kenderaan (wajib di Malaysia di bawah Akta Pengangkutan Jalan 1987) |
| **Kebakaran** | Kerosakan akibat kebakaran, panahan petir, letupan (banjir, rusuhan dll. dengan premium tambahan) |
| **Perubatan dan kesihatan** | Kos hospital dan pembedahan, penyakit kritikal, pendapatan hilang upaya |
| **Kemalangan diri** | Kecederaan, hilang upaya atau kematian akibat langsung kemalangan |
| **Perjalanan** | Kerugian semasa perjalanan: bagasi, pasport, kos perubatan, dsb. |

**Insurans berkumpulan** melindungi sekumpulan orang seperti pekerja atau murid.

### Polisi insurans motor

| Perlindungan | Akta | Pihak ketiga | Pihak ketiga, kebakaran & kecurian | Komprehensif |
| --- | --- | --- | --- | --- |
| Kecederaan/kematian pihak ketiga | Ya | Ya | Ya | Ya |
| Kerugian harta pihak ketiga | Tidak | Ya | Ya | Ya |
| Kenderaan sendiri: kebakaran atau kecurian | Tidak | Tidak | Ya | Ya |
| Kenderaan sendiri: kerosakan kemalangan | Tidak | Tidak | Tidak | Ya |

Polisi motor **tidak** melindungi **kecederaan pemandu dan penumpang**.

## 3.2 Mengira Premium

### Premium insurans hayat

\definition{
\center{$\text{Premium tahunan} = \dfrac{\text{Nilai muka polisi}}{\text{RM}1\,000} \times \text{kadar premium bagi setiap RM}1\,000$}}

- Kadar premium **meningkat apabila umur bertambah** (jangka hayat berkurang) dan **lebih tinggi bagi perokok** (risiko lebih tinggi).

**Contoh 1:** Encik Guan (39 tahun, bukan perokok) membeli polisi RM100 000; kadar RM2.49 bagi setiap RM1 000.

\center{$\dfrac{100\,000}{1\,000} \times 2.49 = \text{RM}249.00$}

**Contoh 2 (dengan perlindungan tambahan):** Puan Shapuva membeli polisi RM250 000 (kadar RM1.50) serta perlindungan penyakit kritikal 30% daripada nilai muka (kadar RM1.77).

\center{Perlindungan penyakit kritikal $= 30\% \times 250\,000 = \text{RM}75\,000$}
\center{Premium $= \dfrac{250\,000}{1\,000}(1.50) + \dfrac{75\,000}{1\,000}(1.77) = 375 + 132.75 = \text{RM}507.75$}

### Premium insurans motor (Semenanjung Malaysia)

\definition{**Premium asas komprehensif** $=$ kadar bagi **RM1 000 pertama** + **RM26** bagi **setiap RM1 000 (atau sebahagiannya)** selepas RM1 000 pertama.
(Bagi Sabah dan Sarawak, caj tambahan ialah **RM20.30** bagi setiap RM1 000.)}

- Premium asas **pihak ketiga, kebakaran & kecurian** $= 75\%$ daripada premium asas komprehensif.
- Premium **pihak ketiga** diambil **terus daripada jadual tarif** mengikut kapasiti enjin.
- **NCD (Diskaun Tanpa Tuntutan)** ialah peratusan yang ditolak daripada premium asas. **Premium kasar = premium asas − NCD.**

**Contoh 3:** Kereta Encik Ramli (Semenanjung Malaysia): jumlah diinsuranskan RM60 000, 1 600 cc (kadar tarif RM305.50 bagi RM1 000 pertama), NCD 25%.

| Polisi komprehensif | Pengiraan | Jumlah |
| --- | --- | --- |
| RM1 000 pertama | daripada tarif | RM305.50 |
| Baki | $\dfrac{60\,000 - 1\,000}{1\,000} = 59$, maka $26 \times 59$ | RM1 534.00 |
| Premium asas | | RM1 839.50 |
| NCD 25% | $0.25 \times 1\,839.50$ | RM459.88 |
| **Premium kasar** | | **RM1 379.62** |

- Pihak ketiga, kebakaran & kecurian: asas $= 0.75 \times 1\,839.50 = \text{RM}1\,379.63$; NCD $= \text{RM}344.91$; kasar $= \text{RM}1\,034.72$.
- Pihak ketiga (tarif 1 600 cc RM135.00): NCD $= \text{RM}33.75$; kasar $= \text{RM}101.25$.

\warning{"Setiap RM1 000 **atau sebahagiannya**" bermaksud **bundarkan ke atas**. Bagi jumlah diinsuranskan RM60 500, baki RM59 500 dikenakan sebagai **60** unit, bukan 59.5.}

## 3.3 Deduktibel dan Ko-insurans

### Deduktibel

\definition{**Deduktibel** ialah jumlah yang **mesti ditanggung dahulu** oleh pemegang polisi sebelum syarikat membayar. 
\center{$\text{Pampasan} = \text{Kerugian} - \text{Deduktibel}$ (jika kerugian melebihi deduktibel)}
Jika kerugian **kurang daripada atau sama dengan** deduktibel, **tiada tuntutan** boleh dibuat.}

**Contoh 4:** Polisi motor Puan Suhaila mempunyai deduktibel RM300. Kerugian: RM2 800, RM250, RM400.

| Kerugian | Tuntutan? | Pampasan |
| --- | --- | --- |
| RM2 800 | Ya | $2\,800 - 300 = \text{RM}2\,500$ |
| RM250 | Tidak (kurang daripada deduktibel) | Tiada |
| RM400 | Ya | $400 - 300 = \text{RM}100$ |

\info{Dalam insurans motor, terdapat **deduktibel wajib RM400** jika kenderaan dipandu oleh orang yang tidak dinamakan dalam polisi, pemandu bernama berumur bawah 21 tahun, pemegang lesen belajar (L) atau pemegang lesen penuh kurang 2 tahun.}

### Ko-insurans dalam insurans harta

\definition{Pemegang polisi mesti menginsuranskan hartanya sekurang-kurangnya pada **peratusan** tertentu daripada **nilai boleh insurans**.
\center{$\text{Jumlah insurans diperlukan} = \text{peratus ko-insurans} \times \text{nilai boleh insurans}$}}

| Situasi | Pampasan |
| --- | --- |
| Jumlah diinsuranskan $\ge$ jumlah diperlukan | $\text{Kerugian} - \text{Deduktibel}$ (tidak melebihi jumlah diinsuranskan) |
| Jumlah diinsuranskan $<$ jumlah diperlukan | $\dfrac{\text{Jumlah diinsuranskan}}{\text{Jumlah diperlukan}} \times \text{Kerugian} - \text{Deduktibel}$ |

- Bahagian kerugian yang ditanggung pemegang polisi kerana kurang insurans ialah **penalti ko-insurans**.

**Contoh 5:** Nilai boleh insurans rumah RM350 000, ko-insurans 80%, deduktibel RM2 000, kerugian RM25 000.

- Insurans diperlukan $= 0.80 \times 350\,000 = \text{RM}280\,000$.
- **Jika diinsuranskan RM280 000 atau lebih:** pampasan $= 25\,000 - 2\,000 = \text{RM}23\,000$.
- **Jika diinsuranskan RM150 000** (kurang daripada yang diperlukan): pampasan $= \dfrac{150\,000}{280\,000} \times 25\,000 - 2\,000 = 13\,392.86 - 2\,000 = \text{RM}11\,392.86$.
- Penalti ko-insurans $= 25\,000 - 13\,392.86 = \text{RM}11\,607.14$.

### Ko-insurans dalam insurans kesihatan

Ko-insurans **80/20** bermaksud syarikat membayar **80%** dan pemegang polisi membayar **20%** daripada kos perubatan yang dilindungi (selepas deduktibel).

**Contoh 6:** Puan Chen: deduktibel RM500, ko-insurans 75/25, kos perubatan dilindungi RM20 600.

- Kos selepas deduktibel $= 20\,600 - 500 = \text{RM}20\,100$.
- Syarikat membayar $75\% \times 20\,100 = \text{RM}15\,075$.
- Puan Chen membayar $25\% \times 20\,100 + 500 = 5\,025 + 500 = \text{RM}5\,525$.

\important{**Deduktibel** dibayar **dahulu** tanpa mengira jumlah. **Ko-insurans** ialah **perkongsian peratusan** kerugian. Kedua-duanya konsep berbeza dan boleh wujud dalam polisi yang sama.}

## Semak Kendiri 3

1. Cari premium tahunan bagi polisi hayat RM200 000 dengan kadar RM3.10 bagi setiap RM1 000.
2. Deduktibel RM500 dan kerugian RM3 200. Berapakah pampasan?
3. Nilai boleh insurans RM300 000, ko-insurans 80%, diinsuranskan RM180 000, kerugian RM60 000, tiada deduktibel. Cari pampasan.

**Jawapan:** 1) $200 \times 3.10 = \text{RM}620$. 2) RM2 700. 3) Diperlukan $= \text{RM}240\,000$; pampasan $= \dfrac{180\,000}{240\,000} \times 60\,000 = \text{RM}45\,000$.

## Rumusan

\tip{**Ringkasnya:** premium = (nilai muka ÷ 1 000) × kadar; premium motor = tarif + RM26 bagi setiap RM1 000 tambahan, kemudian tolak NCD; **deduktibel** ditolak daripada kerugian; **ko-insurans** menskalakan pampasan dengan $\dfrac{\text{diinsuranskan}}{\text{diperlukan}}$ apabila anda kurang insurans.}

---

# Bab 4: Matematik Pengguna: Percukaian

## 4.1 Percukaian

\definition{**Cukai** ialah bayaran wajib kepada kerajaan. Hasil cukai digunakan untuk perkhidmatan awam seperti pendidikan, penjagaan kesihatan, jalan raya dan keselamatan.}

| Cukai | Jenis | Asas |
| --- | --- | --- |
| **Cukai pendapatan** | Langsung | Pendapatan bercukai (kadar progresif) |
| **Cukai pintu** | Langsung | Nilai tahunan × kadar (ditetapkan pihak berkuasa tempatan) |
| **Cukai tanah** | Langsung | Luas tanah × kadar (ditetapkan kerajaan negeri) |
| **Cukai jalan** | Langsung | Kapasiti enjin kenderaan |
| **Cukai jualan** | Tidak langsung | Peratusan (5%, 10% atau lain-lain) ke atas barang bercukai |
| **Cukai perkhidmatan** | Tidak langsung | 6% ke atas perkhidmatan bercukai |

\info{Cukai pendapatan ialah **cukai progresif**: semakin tinggi pendapatan, semakin tinggi **kadar** ke atas pendapatan tambahan. Gagal menghantar borang, memberi maklumat palsu atau mengelak cukai boleh membawa **denda dan pemenjaraan** di bawah Akta Cukai Pendapatan.}

## 4.2 Cukai Pendapatan

### Langkah 1: Pendapatan bercukai

\definition{
\center{$\text{Pendapatan bercukai} = \text{Jumlah pendapatan} - \text{Pengecualian cukai} - \text{Pelepasan cukai}$}}

**Contoh 1:** Pendapatan tahunan RM125 300 termasuk elaun dikecualikan RM12 340, derma kepada perpustakaan RM2 000, jumlah pelepasan cukai RM22 500.

\center{Pendapatan selepas elaun dikecualikan $= 125\,300 - 12\,340 = \text{RM}112\,960$}
\center{Pendapatan bercukai $= 112\,960 - 2\,000 - 22\,500 = \text{RM}88\,460$}

### Langkah 2: Cukai daripada jadual kadar

Kadar individu (jadual buku teks, Tahun Taksiran 2020):

| Pendapatan bercukai (RM) | Cukai ke atas (RM) yang pertama | Kadar bagi baki | Cukai bagi baki (RM) |
| --- | --- | --- | --- |
| 0 – 5 000 | — | 0% | 0 |
| 5 001 – 20 000 | 0 | 1% daripada 15 000 seterusnya | 150 |
| 20 001 – 35 000 | 150 | 3% daripada 15 000 seterusnya | 450 |
| 35 001 – 50 000 | 600 | 8% daripada 15 000 seterusnya | 1 200 |
| 50 001 – 70 000 | 1 800 | 14% daripada 20 000 seterusnya | 2 800 |
| 70 001 – 100 000 | 4 600 | 21% daripada 30 000 seterusnya | 6 300 |
| 100 001 – 250 000 | 10 900 | 24% daripada 150 000 seterusnya | 36 000 |
| 250 001 – 400 000 | 46 900 | 24.5% daripada 150 000 seterusnya | 36 750 |
| 400 001 – 600 000 | 83 650 | 25% daripada 200 000 seterusnya | 50 000 |

\center{$\text{Cukai} = (\text{cukai ke atas jumlah yang pertama}) + (\text{kadar}) \times (\text{pendapatan melebihi permulaan lingkungan})$}

**Contoh 2:** Pendapatan bercukai RM62 000.

\center{$\text{Cukai} = 1\,800 + 14\% \times (62\,000 - 50\,000) = 1\,800 + 1\,680 = \text{RM}3\,480$}

**Contoh 3:** Pendapatan bercukai RM88 460 (daripada Contoh 1).

\center{$\text{Cukai} = 4\,600 + 21\% \times (88\,460 - 70\,000) = 4\,600 + 3\,876.60 = \text{RM}8\,476.60$}

### Langkah 3: Rebat cukai

- **Rebat RM400** jika pendapatan bercukai **tidak melebihi RM35 000** (tertakluk kepada perubahan).
- **Zakat atau fitrah** yang dibayar oleh orang Islam ditolak sebagai rebat.

\center{$\text{Cukai pendapatan yang dibayar} = \text{Cukai} - \text{Rebat}$}

**Contoh 4:** Pendapatan bercukai RM47 531, zakat dibayar RM280.

\center{$\text{Cukai} = 600 + 8\% \times (47\,531 - 35\,000) = 600 + 1\,002.48 = \text{RM}1\,602.48$}
\center{Dibayar $= 1\,602.48 - 280 = \text{RM}1\,322.48$ (tiada rebat RM400 kerana pendapatan melebihi RM35 000)}

\warning{**Jangan** kenakan kadar ke atas **seluruh** pendapatan bercukai. Cukai bagi lingkungan yang lebih rendah sudah termasuk dalam ruangan "cukai ke atas yang pertama".}

## 4.3 Cukai Lain

### Cukai jalan

Berdasarkan **kapasiti enjin**. Bagi kereta persendirian di Semenanjung Malaysia (jadual buku teks):

| Kapasiti enjin | Kadar asas | Kadar progresif |
| --- | --- | --- |
| 1 000 cc ke bawah | RM20 | — |
| 1 001 – 1 200 cc | RM55 | — |
| 1 201 – 1 400 cc | RM70 | — |
| 1 401 – 1 600 cc | RM90 | — |
| 1 601 – 1 800 cc | RM200 | + RM0.40 setiap cc melebihi 1 600 cc |
| 1 801 – 2 000 cc | RM280 | + RM0.50 setiap cc melebihi 1 800 cc |

**Contoh 5:** Kereta 1 997 cc: $280 + (1\,997 - 1\,800) \times 0.50 = 280 + 98.50 = \text{RM}378.50$.

### Cukai pintu

\center{$\text{Cukai pintu} = \text{kadar} \times \text{nilai tahunan}$,   $\text{Nilai tahunan} = \text{sewa bulanan} \times 12$}

**Contoh 6:** Nilai tahunan RM6 580, kadar 5%. Cukai $= 0.05 \times 6\,580 = \text{RM}329$ setahun, maka RM164.50 bagi setiap separuh tahun (dibil dua kali setahun).

### Cukai tanah

\center{$\text{Cukai tanah} = \text{kadar bagi setiap unit luas} \times \text{jumlah luas tanah}$}

**Contoh 7:** $130\text{ m}^2$ pada RM0.43 setiap $\text{m}^2$: $0.43 \times 130 = \text{RM}55.90$ setahun.

### Cukai jualan dan cukai perkhidmatan

- **Cukai jualan** dikenakan **sekali** ke atas barang bercukai (5%, 10% atau kadar lain).
- Kadar **cukai perkhidmatan** ialah **6%**. Kad kredit juga dikenakan cukai perkhidmatan **RM25 setahun**.

**Contoh 8:** Bilik hotel RM240 semalam selama 2 malam dengan cukai perkhidmatan 6%: $240 \times 2 \times 6\% = \text{RM}28.80$.

## Semak Kendiri 4

1. Pendapatan bercukai $= 90\,000 - 3\,000 - 12\,000$. Hitung.
2. Cari cukai bagi pendapatan bercukai RM30 000 menggunakan jadual.
3. Kereta 1 500 cc di Semenanjung Malaysia: cukai jalan? Dan sebidang tanah $200\text{ m}^2$ pada RM0.50 setiap $\text{m}^2$: cukai tanah?

**Jawapan:** 1) RM75 000. 2) $150 + 3\% \times (30\,000 - 20\,000) = 150 + 300 = \text{RM}450$; dengan rebat RM400 (pendapatan $\le$ RM35 000), jumlah dibayar ialah RM50. 3) RM90; RM100.

## Rumusan

\tip{**Ringkasnya:** pendapatan bercukai = pendapatan − pengecualian − pelepasan. Cukai = cukai bagi lingkungan lebih rendah + kadar × bahagian dalam lingkungan semasa. Tolak rebat (RM400 bagi pendapatan rendah, zakat) untuk mendapat cukai yang dibayar. Cukai lain ialah rumus mudah "kadar × kuantiti".}

---

# Bab 5: Kekongruenan, Pembesaran dan Gabungan Transformasi

## 5.1 Kekongruenan

\definition{Dua bentuk **kongruen** jika mempunyai **bentuk dan saiz yang sama**. **Sisi sepadan adalah sama** dan **sudut sepadan adalah sama**.}

- Translasi, pantulan dan putaran menghasilkan imej yang **kongruen**. Transformasi ini dipanggil **isometri** (jarak dikekalkan).
- Bentuk kongruen boleh diputar atau dibalikkan; ia tidak semestinya menghadap arah yang sama.

### Syarat segi tiga kongruen

| Syarat | Maksud |
| --- | --- |
| **SSS** | Tiga pasang **sisi** sepadan sama |
| **SAS** | Dua pasang sisi dan **sudut kandung** (sudut di antara kedua-duanya) sama |
| **ASA** | Dua sudut dan **sisi kandung** (sisi di antara kedua-duanya) sama |
| **AAS** | Dua sudut dan **sisi bukan kandung** sama |

\warning{**AAA** **tidak** membuktikan kekongruenan (segi tiga boleh mempunyai sudut sama tetapi saiz berbeza; ia hanya **serupa**). **SSA** (dua sisi dan sudut bukan kandung) juga **tidak** mencukupi.}

*Nota: SSS = sisi-sisi-sisi; SAS = sisi-sudut-sisi; ASA = sudut-sisi-sudut; AAS = sudut-sudut-sisi.*

### Keserupaan

\definition{Dua bentuk **serupa** jika **sudut sepadan sama** dan **sisi sepadan berada dalam nisbah yang sama**. Semua bentuk kongruen adalah serupa, tetapi bentuk serupa tidak semestinya kongruen.}

## 5.2 Pembesaran

\definition{**Pembesaran** mengubah **saiz** sesuatu bentuk (tetapi bukan bentuknya) menggunakan **pusat** dan **faktor skala** $k$.
\center{$k = \dfrac{\text{panjang imej}}{\text{panjang objek}} = \dfrac{\text{jarak dari pusat ke titik imej}}{\text{jarak dari pusat ke titik objek}}$}}

| Faktor skala | Kesan pada imej |
| --- | --- |
| $k > 1$ | **Lebih besar** daripada objek, di sebelah pusat yang sama |
| $0 < k < 1$ | **Lebih kecil** (pengecilan), di sebelah pusat yang sama |
| $k = 1$ | Sama seperti objek |
| $k < 0$ | Di **sebelah bertentangan** pusat dan **songsang** (terbalik mengelilingi pusat) |

\definition{**Luas imej $= k^2 \times$ luas objek.**}

### Pembesaran pada satah Cartes

- **Pusat di asalan:** $(x, y) \to (kx, ky)$.
- **Pusat $(a, b)$:** imej $=$ pusat $+\ k \times$ (vektor dari pusat ke titik objek).

**Contoh 1:** Segi tiga $A(1,1)$, $B(3,1)$, $C(1,2)$ dibesarkan dengan pusat $O(0,0)$ dan $k = 2$.

\center{$A'(2,2)$, $B'(6,2)$, $C'(2,4)$}
\center{Luas objek $= \tfrac{1}{2}(2)(1) = 1$; luas imej $= \tfrac{1}{2}(4)(2) = 4 = 2^2 \times 1$ ✓}

**Contoh 2:** Titik $P(2,3)$ dibesarkan dengan pusat $(1,1)$ dan $k = 3$.

\center{Vektor dari pusat $= (2-1,\ 3-1) = (1, 2)$}
\center{Imej $= (1,1) + 3(1,2) = (4, 7)$}

**Contoh 3 (luas):** Suatu objek mempunyai luas $12\text{ cm}^2$. Dengan $k = 3$, luas imej ialah $9 \times 12 = 108\text{ cm}^2$. Jika imej berluas $75\text{ cm}^2$ daripada objek $3\text{ cm}^2$, maka $k^2 = 25$, jadi $k = 5$.

\important{Apabila mencari **luas**, gunakan $k^2$, bukan $k$. Bagi $k$ negatif, **saiz** menggunakan $|k|$ tetapi luas tetap menggunakan $k^2$ (yang positif).}

## 5.3 Gabungan Transformasi

\definition{**Gabungan transformasi $AB$** bermaksud transformasi **$B$ dahulu, diikuti $A$**. (Baca dari **kanan** ke kiri.)}

### Peraturan lazim (asalan sebagai pusat)

| Transformasi | Peraturan bagi $(x, y)$ |
| --- | --- |
| Translasi $\begin{pmatrix} a \\ b \end{pmatrix}$ | $(x + a,\ y + b)$ |
| Pantulan pada paksi-$x$ | $(x, -y)$ |
| Pantulan pada paksi-$y$ | $(-x, y)$ |
| Pantulan pada garis $y = x$ | $(y, x)$ |
| Putaran $90^\circ$ lawan arah jam | $(-y, x)$ |
| Putaran $180^\circ$ | $(-x, -y)$ |
| Putaran $90^\circ$ ikut arah jam | $(y, -x)$ |

*(Untuk memerihalkan putaran, nyatakan **pusat**, **sudut** dan **arah**. Untuk pantulan, nyatakan **garis**. Untuk translasi, nyatakan **vektor**. Untuk pembesaran, nyatakan **pusat** dan **faktor skala**.)*

**Contoh 4:** Katakan $R$ = pantulan pada paksi-$y$ dan $T$ = translasi $\begin{pmatrix} 5 \\ -1 \end{pmatrix}$. Cari imej bagi $P(2, 3)$ di bawah $TR$ dan di bawah $RT$.

- $TR$ ($R$ dahulu, kemudian $T$): $(2,3) \to (-2, 3) \to (3, 2)$.
- $RT$ ($T$ dahulu, kemudian $R$): $(2,3) \to (7, 2) \to (-7, 2)$.

\warning{**$TR \neq RT$** secara amnya. Tertib adalah penting. Sentiasa laksanakan transformasi yang **paling dekat dengan titik** dahulu.}

### Isometri dan keserupaan bagi gabungan transformasi

- Gabungan **hanya** translasi, pantulan dan putaran ialah **isometri**: imej **kongruen** dengan objek, maka luas tidak berubah.
- Jika **pembesaran** terlibat, imej **serupa** (bukan kongruen) dan luas berubah mengikut $k^2$.

**Mencari objek:** untuk mencari objek daripada imej, **songsangkan** tertib dan **buat asal** setiap transformasi.

## 5.4 Teselasi

\definition{**Teselasi** ialah corak bentuk yang **berulang untuk menutup suatu satah** tanpa **sebarang ruang kosong** dan **tanpa pertindihan**.}

- Pada setiap **bucu**, jumlah sudut mesti **$360^\circ$**.
- Sudut pedalaman poligon sekata bersisi $n$ $= \dfrac{(n - 2) \times 180^\circ}{n}$.

| Poligon sekata | Sudut pedalaman | Muat di sekeliling satu titik? | Boleh teselasi sendiri? |
| --- | --- | --- | --- |
| Segi tiga sama sisi | $60^\circ$ | $6 \times 60 = 360$ | **Ya** |
| Segi empat sama | $90^\circ$ | $4 \times 90 = 360$ | **Ya** |
| Pentagon sekata | $108^\circ$ | $360 \div 108$ bukan nombor bulat | Tidak |
| Heksagon sekata | $120^\circ$ | $3 \times 120 = 360$ | **Ya** |
| Oktagon sekata | $135^\circ$ | $360 \div 135$ bukan nombor bulat | Tidak |

**Mereka bentuk teselasi:** mulakan dengan bentuk asas (cth. segi empat sama), **ubah suai** dengan memotong satu bahagian daripada satu sisi dan **melekatkannya** pada sisi bertentangan (translasi) atau sisi bersebelahan (putaran), kemudian **ulang** bentuk itu menggunakan translasi, pantulan atau putaran.

## Semak Kendiri 5

1. Syarat manakah yang membuktikan kekongruenan: dua sisi dan sudut kandung sama?
2. Besarkan $(3, -2)$ dengan pusat asalan dan $k = -2$.
3. Luas imej ialah $50\text{ cm}^2$ dan $k = 5$. Cari luas objek.

**Jawapan:** 1) SAS (sisi-sudut-sisi). 2) $(-6, 4)$. 3) $50 \div 25 = 2\text{ cm}^2$.

## Rumusan

\tip{**Ringkasnya:** kongruen = saiz dan bentuk sama (SSS, SAS, ASA, AAS); pembesaran menghasilkan imej **serupa** dengan luas $\times k^2$; **$AB$ bermaksud $B$ dahulu**; teselasi memerlukan sudut berjumlah $360^\circ$ pada setiap bucu.}

---

# Bab 6: Nisbah dan Graf Fungsi Trigonometri

## 6.1 Nilai Sinus, Kosinus dan Tangen bagi Sudut $\theta$, $0^\circ < \theta < 360^\circ$

### Bulatan unit

\definition{**Bulatan unit** berjejari **1** dengan pusat di asalan. Jika $P(x, y)$ ialah titik pada bulatan pada sudut $\theta$ yang diukur **lawan arah jam dari paksi-$x$ positif**, maka:
\center{$\cos\theta = x$,   $\sin\theta = y$,   $\tan\theta = \dfrac{y}{x}$}}

### Tanda dalam empat sukuan

| Sukuan | Sudut | Nisbah positif | Peringatan |
| --- | --- | --- | --- |
| 1 | $0^\circ$ hingga $90^\circ$ | sin, kos, tan (**Semua**) | **S**emua |
| 2 | $90^\circ$ hingga $180^\circ$ | **sin** sahaja | **S**inus |
| 3 | $180^\circ$ hingga $270^\circ$ | **tan** sahaja | **T**angen |
| 4 | $270^\circ$ hingga $360^\circ$ | **kos** sahaja | **K**osinus |

\tip{Ingat **"S-S-T-K"** (Semua, Sinus, Tangen, Kosinus), bermula dari Sukuan 1 dan bergerak lawan arah jam. (Sebahagian murid menggunakan **"A-S-T-C"** dalam bahasa Inggeris.)}

### Sudut rujukan $\alpha$

\definition{**Sudut rujukan** ialah **sudut tirus** di antara garis hujung dengan **paksi-$x$**.}

| Sukuan | Sudut rujukan $\alpha$ |
| --- | --- |
| 1 | $\theta$ |
| 2 | $180^\circ - \theta$ |
| 3 | $\theta - 180^\circ$ |
| 4 | $360^\circ - \theta$ |

**Nilai** nisbah bagi $\theta$ ialah nilai bagi $\alpha$, dengan **tanda** daripada sukuan.

### Sudut khas

| $\theta$ | $\sin\theta$ | $\cos\theta$ | $\tan\theta$ |
| --- | --- | --- | --- |
| $30^\circ$ | $\dfrac{1}{2}$ | $\dfrac{\sqrt{3}}{2}$ | $\dfrac{1}{\sqrt{3}}$ |
| $45^\circ$ | $\dfrac{\sqrt{2}}{2}$ | $\dfrac{\sqrt{2}}{2}$ | $1$ |
| $60^\circ$ | $\dfrac{\sqrt{3}}{2}$ | $\dfrac{1}{2}$ | $\sqrt{3}$ |

**Contoh 1:** Cari nilai tepat.

- $\sin 150^\circ$: Sukuan 2, $\alpha = 30^\circ$, sin positif → $\sin 150^\circ = \dfrac{1}{2}$.
- $\cos 210^\circ$: Sukuan 3, $\alpha = 30^\circ$, kos negatif → $\cos 210^\circ = -\dfrac{\sqrt{3}}{2} \approx -0.8660$.
- $\tan 315^\circ$: Sukuan 4, $\alpha = 45^\circ$, tan negatif → $\tan 315^\circ = -1$.
- $\sin 240^\circ$: Sukuan 3, $\alpha = 60^\circ$, sin negatif → $-\dfrac{\sqrt{3}}{2}$.

### Mencari sudut daripada nisbah

**Contoh 2:** Cari $\theta$ bagi $0^\circ \le \theta \le 360^\circ$.

- $\sin\theta = -0.5$: sin negatif dalam Sukuan 3 dan 4; $\alpha = 30^\circ$ → $\theta = 210^\circ$ atau $330^\circ$.
- $\cos\theta = 0.5$: kos positif dalam Sukuan 1 dan 4; $\alpha = 60^\circ$ → $\theta = 60^\circ$ atau $300^\circ$.
- $\tan\theta = -1$: tan negatif dalam Sukuan 2 dan 4; $\alpha = 45^\circ$ → $\theta = 135^\circ$ atau $315^\circ$.

\important{Kebanyakan persamaan mempunyai **dua** jawapan antara $0^\circ$ dengan $360^\circ$. Cari sudut rujukan menggunakan nilai positif, kemudian gunakan tanda untuk memilih dua sukuan.}

\warning{Jangan lupa **tanda**. Kalkulator memberi $\sin^{-1}(-0.5) = -30^\circ$, iaitu **di luar** julat. Gunakan sudut rujukan $30^\circ$ dan letakkannya dalam sukuan yang betul.}

## 6.2 Graf Fungsi Sinus, Kosinus dan Tangen

### Titik utama ($0^\circ \le \theta \le 360^\circ$)

| $\theta$ | $0^\circ$ | $90^\circ$ | $180^\circ$ | $270^\circ$ | $360^\circ$ |
| --- | --- | --- | --- | --- | --- |
| $\sin\theta$ | 0 | 1 | 0 | $-1$ | 0 |
| $\cos\theta$ | 1 | 0 | $-1$ | 0 | 1 |
| $\tan\theta$ | 0 | tak tertakrif | 0 | tak tertakrif | 0 |

### Ciri-ciri

| Graf | Bentuk | Maksimum / minimum | Kala |
| --- | --- | --- | --- |
| $y = \sin\theta$ | Gelombang licin bermula di asalan | maks $1$ pada $90^\circ$, min $-1$ pada $270^\circ$ | $360^\circ$ |
| $y = \cos\theta$ | Gelombang licin bermula di $(0, 1)$ | maks $1$ pada $0^\circ$ dan $360^\circ$, min $-1$ pada $180^\circ$ | $360^\circ$ |
| $y = \tan\theta$ | Lengkung berulang yang naik curam | Tiada maksimum atau minimum | $180^\circ$ |

- **Graf tangen** mempunyai **asimptot mencancang** (garis yang didekati lengkung tetapi tidak disentuh) pada $\theta = 90^\circ$ dan $\theta = 270^\circ$.
- Graf sinus dan kosinus mempunyai **bentuk yang sama**; kosinus ialah sinus yang dianjak $90^\circ$ ke kiri.

### Menyelesaikan persamaan menggunakan graf

\definition{Untuk menyelesaikan persamaan secara graf, lukis graf trigonometri dan **garis mengufuk atau garis lurus**. **Nilai-$\theta$ pada titik persilangan** ialah penyelesaian. **Bilangan titik persilangan** ialah bilangan penyelesaian.}

**Contoh 3:** Selesaikan $\sin\theta = 0.5$ bagi $0^\circ \le \theta \le 360^\circ$. Lukis $y = 0.5$ pada graf $y = \sin\theta$. Garis itu memotong lengkung pada $\theta = 30^\circ$ dan $\theta = 150^\circ$.

**Contoh 4:** Berapakah bilangan penyelesaian bagi $\sin\theta = \dfrac{\theta}{180^\circ} - 1$ untuk $0^\circ \le \theta \le 360^\circ$? Lukis garis lurus $y = \dfrac{\theta}{180^\circ} - 1$ (melalui $(0^\circ, -1)$, $(180^\circ, 0)$ dan $(360^\circ, 1)$). Garis itu bertemu lengkung sinus hanya di $(180^\circ, 0)$, maka terdapat **satu penyelesaian**, $\theta = 180^\circ$.

\tip{Untuk menyelesaikan persamaan dengan garis lurus, **susun semula** persamaan sehingga satu sebelah ialah $\sin\theta$ (atau $\cos\theta$, $\tan\theta$) dan sebelah lagi ialah ungkapan garis lurus. Kemudian plot kedua-duanya dan baca titik persilangan.}

## Semak Kendiri 6

1. Cari $\cos 120^\circ$ secara tepat.
2. Selesaikan $\tan\theta = \sqrt{3}$ bagi $0^\circ \le \theta \le 360^\circ$.
3. Nyatakan nilai maksimum dan kala bagi $y = \cos\theta$.

**Jawapan:** 1) Sukuan 2, $\alpha = 60^\circ$, kos negatif: $-\dfrac{1}{2}$. 2) $\alpha = 60^\circ$, tan positif dalam Sukuan 1 dan 3: $\theta = 60^\circ$ atau $240^\circ$. 3) Maksimum $1$, kala $360^\circ$.

## Rumusan

\tip{**Ringkasnya:** gunakan **bulatan unit** ($\cos = x$, $\sin = y$), **S-S-T-K** untuk tanda, **sudut rujukan** untuk nilai, dan ingat bentuk graf: sinus dan kosinus berkala $360^\circ$ dengan julat $-1$ hingga $1$; tangen berkala $180^\circ$ dan mempunyai asimptot pada $90^\circ$ dan $270^\circ$.}

---

# Bab 7: Sukatan Serakan Data Terkumpul

## 7.1 Serakan

### Istilah jadual kekerapan terkumpul

| Istilah | Maksud |
| --- | --- |
| **Selang kelas** | Julat nilai, cth. $21 - 30$ |
| **Had bawah / had atas** | Nilai terkecil / terbesar yang ditulis dalam kelas |
| **Sempadan bawah / sempadan atas** | Had bawah $-\ 0.5$ / had atas $+\ 0.5$ (bagi data nombor bulat) |
| **Saiz kelas** | Sempadan atas $-$ sempadan bawah |
| **Titik tengah** | $\dfrac{\text{had bawah} + \text{had atas}}{2}$ |
| **Kelas mod** | Kelas yang mempunyai **kekerapan tertinggi** |

Bagi kelas $21 - 30$: sempadan $20.5$ dan $30.5$, saiz kelas $10$, titik tengah $25.5$.

### Histogram dan poligon kekerapan

- **Histogram:** bar **tanpa jurang**; paksi mengufuk menggunakan **sempadan kelas** (atau titik tengah); tinggi ialah **kekerapan**.
- **Poligon kekerapan:** plot **kekerapan melawan titik tengah**, sambung titik dengan garis lurus, dan **tambah satu kelas berkekerapan sifar pada setiap hujung** supaya poligon menyentuh paksi.

### Kekerapan longgokan dan ogif

1. Tambah satu kelas **sebelum** kelas pertama dengan **kekerapan sifar**.
2. Cari **sempadan atas** dan **kekerapan longgokan** bagi setiap kelas.
3. Plot **kekerapan longgokan melawan sempadan atas**.
4. Sambung dengan **lengkung licin berbentuk S**.

\definition{Daripada ogif (bagi $N$ data): **$Q_1$** ialah nilai pada kekerapan longgokan $\dfrac{N}{4}$, **median ($Q_2$)** pada $\dfrac{N}{2}$, dan **$Q_3$** pada $\dfrac{3N}{4}$.}

## 7.2 Sukatan Serakan

Bagi data terkumpul (menggunakan titik tengah sebagai anggaran):

\definition{
\center{$\text{Julat} = \text{titik tengah kelas tertinggi} - \text{titik tengah kelas terendah}$}
\center{$\text{JAK} = Q_3 - Q_1$ (daripada ogif)}
\center{$\text{Min } \bar{x} = \dfrac{\sum fx}{\sum f}$}
\center{$\text{Varians } \sigma^2 = \dfrac{\sum fx^2}{\sum f} - \bar{x}^2$,   $\sigma = \sqrt{\sigma^2}$}}

Di sini $x$ ialah **titik tengah** setiap kelas dan $f$ kekerapannya.

### Contoh berpenyelesaian

Markah 40 orang murid:

| Markah | $f$ | Titik tengah $x$ | $fx$ | $fx^2$ | Sempadan atas | Kekerapan longgokan |
| --- | --- | --- | --- | --- | --- | --- |
| 1 – 10 | 3 | 5.5 | 16.5 | 90.75 | 10.5 | 3 |
| 11 – 20 | 7 | 15.5 | 108.5 | 1 681.75 | 20.5 | 10 |
| 21 – 30 | 15 | 25.5 | 382.5 | 9 753.75 | 30.5 | 25 |
| 31 – 40 | 10 | 35.5 | 355.0 | 12 602.50 | 40.5 | 35 |
| 41 – 50 | 5 | 45.5 | 227.5 | 10 351.25 | 50.5 | 40 |
| **Jumlah** | **40** | | **1 090** | **34 480** | | |

- **Min:** $\bar{x} = \dfrac{1\,090}{40} = 27.25$.
- **Varians:** $\sigma^2 = \dfrac{34\,480}{40} - 27.25^2 = 862 - 742.5625 = 119.4375$.
- **Sisihan piawai:** $\sigma = \sqrt{119.4375} \approx 10.93$.
- **Julat:** $45.5 - 5.5 = 40$.
- **Kuartil daripada ogif:** $\dfrac{N}{4} = 10$ memberi $Q_1 \approx 20.5$; $\dfrac{3N}{4} = 30$ memberi $Q_3 \approx 35.5$; maka $\text{JAK} \approx 15$.
- **Median** ($\dfrac{N}{2} = 20$) berada dalam kelas $21 - 30$: kira-kira $27.2$.
- **Kelas mod:** $21 - 30$.

\important{Gunakan **titik tengah** sebagai $x$, **bukan** had kelas. Gunakan juga **sempadan atas** (bukan titik tengah) untuk ogif.}

\warning{Bagi ogif, titik pertama ialah (**sempadan bawah kelas pertama**, $0$). Terlupa titik permulaan ini ialah kesilapan lazim. Oleh sebab titik tengah digunakan, hasilnya ialah **anggaran**, bukan nilai tepat.}

### Membandingkan dua set data

- **JAK atau sisihan piawai yang lebih kecil** bermaksud data **kurang bertaburan** (lebih konsisten).
- JAK tidak dipengaruhi nilai ekstrem; sisihan piawai **dipengaruhi** nilai ekstrem.

### Kesan perubahan saiz kelas

Jika **saiz kelas diubah** (cth. dikumpulkan semula), anggaran min dan sisihan piawai berubah sedikit kerana titik tengah berubah. **Saiz kelas yang lebih kecil** memberi anggaran yang **lebih tepat**.

## Semak Kendiri 7

1. Bagi kelas $41 - 45$ (nombor bulat), nyatakan sempadan dan titik tengah.
2. $\sum f = 20$, $\sum fx = 300$, $\sum fx^2 = 4\,800$. Cari min dan sisihan piawai.
3. Bagi $N = 80$, pada kekerapan longgokan berapakah anda membaca $Q_1$ dan $Q_3$?

**Jawapan:** 1) $40.5$ hingga $45.5$; titik tengah $43$. 2) $\bar{x} = 15$; $\sigma^2 = 240 - 225 = 15$; $\sigma \approx 3.87$. 3) $20$ dan $60$.

## Rumusan

\tip{**Ringkasnya:** gunakan **titik tengah** untuk min dan varians, **sempadan atas** untuk ogif, baca $Q_1$, $Q_2$, $Q_3$ pada $\dfrac{N}{4}$, $\dfrac{N}{2}$, $\dfrac{3N}{4}$, dan ingat hasil data terkumpul ialah **anggaran**.}

---

# Bab 8: Pemodelan Matematik

## 8.1 Apakah Pemodelan Matematik?

\definition{**Pemodelan matematik** ialah proses menggunakan **matematik untuk mewakili dan menyelesaikan masalah kehidupan sebenar**. Perwakilan matematik (persamaan, graf, jadual atau fungsi) dipanggil **model**.}

- Model ialah **versi ringkas** sesuatu situasi sebenar, dibina menggunakan **andaian**.
- Model yang baik **berguna** untuk membuat ramalan dan keputusan, walaupun tidak sempurna.

## 8.2 Enam Langkah Proses Pemodelan

| Langkah | Apa yang dilakukan |
| --- | --- |
| 1. **Mengenal pasti dan mentakrifkan masalah** | Nyatakan dengan jelas apa yang perlu diselesaikan |
| 2. **Membuat andaian dan mengenal pasti pemboleh ubah** | Ringkaskan situasi; tentukan apa yang berubah dan apa yang tetap |
| 3. **Mengaplikasikan matematik untuk menyelesaikan masalah** | Bina model dan buat pengiraan |
| 4. **Mengesahkan dan mentafsir penyelesaian** | Semak jawapan dengan situasi sebenar |
| 5. **Memperhalusi proses pemodelan** | Jika model belum memuaskan, kembali dan perbaiki |
| 6. **Melaporkan dapatan** | Bentangkan masalah, kaedah, hasil dan kesimpulan |

\info{Langkah 4 dan 5 membentuk **gelung**: jika pengesahan menunjukkan penyelesaian tidak sepadan dengan situasi sebenar, **perhalusi andaian atau model** (Langkah 2 atau 3) dan cuba semula.}

## 8.3 Contoh Berpenyelesaian: Memilih Perkhidmatan Tumpangan yang Lebih Murah

**Masalah:** Dua perkhidmatan tumpangan mengenakan caj berbeza. Perkhidmatan A: tambang asas RM3 tambah RM1.50 sekilometer. Perkhidmatan B: tambang asas RM6 tambah RM1.00 sekilometer. Yang manakah lebih murah?

**Langkah 1: Takrif masalah.** Cari jarak apabila kedua-dua tambang sama dan tentukan perkhidmatan yang lebih murah bagi setiap jarak.

**Langkah 2: Andaian dan pemboleh ubah.**

- Andaikan **tiada caj tambahan akibat kesesakan** dan tambang adalah tetap.
- Katakan $x$ = jarak dalam km, $C_A$ = tambang A, $C_B$ = tambang B.

**Langkah 3: Aplikasi matematik.**

\center{$C_A = 3 + 1.5x$,   $C_B = 6 + x$}
\center{Tambang sama: $3 + 1.5x = 6 + x \Rightarrow 0.5x = 3 \Rightarrow x = 6\text{ km}$}

Pada $6$ km, kedua-duanya berharga RM12.

**Langkah 4: Pengesahan.** Pada $4$ km: $C_A = 9$, $C_B = 10$ (A lebih murah). Pada $10$ km: $C_A = 18$, $C_B = 16$ (B lebih murah). Model sepadan dengan corak itu.

**Langkah 5: Perhalusi.** Dalam kehidupan sebenar, tambah **caj masa menunggu** atau **harga lonjakan** jika perlu.

**Langkah 6: Laporan.** *Bagi perjalanan kurang daripada 6 km, Perkhidmatan A lebih murah. Bagi perjalanan lebih daripada 6 km, Perkhidmatan B lebih murah. Tepat pada 6 km, tambang adalah sama.*

## 8.4 Menulis Laporan Pemodelan

Laporan yang baik mengandungi:

1. **Tajuk** dan **pengenalan** (latar belakang)
2. **Pernyataan masalah**
3. **Andaian dan pemboleh ubah**
4. **Penyelesaian** (persamaan, jadual, graf, pengiraan)
5. **Pengesahan** dan perbincangan had model
6. **Kesimpulan** dan cadangan

\tip{Topik pemodelan lazim dalam buku teks melibatkan **wang** (pinjaman, simpanan, harga), **geometri** (luas, isi padu, pengoptimuman) dan **data** (ramalan daripada corak). Gunakan matematik daripada bab terdahulu: **ubahan, matriks, graf, statistik dan matematik kewangan**.}

\important{**Sentiasa nyatakan andaian anda.** Jika sesuatu andaian tidak realistik, terangkan bagaimana ia mengehadkan model. Pemeriksa mencari **langkah** yang jelas, **matematik yang betul**, **semakan** jawapan dan **kesimpulan** yang menjawab masalah asal.}

## Semak Kendiri 8

1. Namakan enam langkah proses pemodelan mengikut tertib.
2. Langkah manakah yang datang selepas "Mengesahkan dan mentafsir penyelesaian"?
3. Dalam contoh tumpangan, berapakah perbezaan tambang pada $8$ km?

**Jawapan:** 1) Mengenal pasti dan mentakrifkan masalah; membuat andaian dan mengenal pasti pemboleh ubah; mengaplikasikan matematik; mengesahkan dan mentafsir; memperhalusi; melaporkan. 2) Memperhalusi proses pemodelan. 3) $C_A = 15$, $C_B = 14$, maka B lebih murah RM1.

## Rumusan

\tip{**Ringkasnya:** takrif → andaian → selesai → sahkan → perhalusi → lapor. Model ialah gambaran **ringkas dan berguna** tentang realiti, dan ia perlu **diuji dan diperbaiki**.}

---

\info{**Tamat nota Matematik Tingkatan 5.**}
