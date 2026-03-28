import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = "gemini-3.1-pro-preview";

export interface QuestionRequest {
  package: "Paket A" | "Paket B" | "Paket C";
  class: string;
  subject: string;
  topic: string;
  count: number;
  type: "Pilihan Ganda" | "Esai" | "Campuran";
  difficulty: "Mudah" | "Sedang" | "Sulit";
  stimulus?: string;
  authorName?: string;
  institutionName?: string;
}

export async function generateQuestions(request: QuestionRequest) {
  const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  
  const prompt = `
    Anda adalah seorang pakar pendidikan di Indonesia yang sangat memahami Kurikulum Merdeka dan Pendidikan Kesetaraan (Paket A, B, dan C).
    
    Tugas Anda adalah membuat soal latihan yang berkualitas tinggi sesuai dengan panduan Kurikulum Merdeka 2025.
    
    Detail Permintaan:
    - Jenjang: ${request.package} (Paket A setara SD, Paket B setara SMP, Paket C setara SMA)
    - Kelas: ${request.class}
    - Mata Pelajaran: ${request.subject}
    - Topik/Tujuan Pembelajaran: ${request.topic}
    - Jumlah Soal: ${request.count}
    - Tipe Soal: ${request.type}
    - Tingkat Kesulitan: ${request.difficulty}
    ${request.authorName ? `- Pembuat Soal: ${request.authorName}` : ""}
    ${request.institutionName ? `- Satuan Pendidikan: ${request.institutionName}` : ""}
    ${request.stimulus ? `- Stimulus Tambahan (Deskripsi Gambar/Skenario): ${request.stimulus}` : ""}
    
    Prinsip Pembuatan Soal:
    1. **Bermakna & Kontekstual**: Soal harus relevan dengan kehidupan nyata dan mendorong pemahaman mendalam, bukan sekadar hafalan.
    2. **Berpikir Tingkat Tinggi (HOTS)**: Terutama untuk tingkat Sedang dan Sulit, gunakan stimulus berupa teks, skenario, atau deskripsi gambar yang disediakan. Jika stimulus disediakan, soal HARUS merujuk pada stimulus tersebut.
    3. **Sesuai Fase**: 
       - Paket A (Kelas 1-6): Fase A/B/C (gunakan bahasa yang mudah dimengerti anak SD).
       - Paket B (Kelas 7-9): Fase D.
       - Paket C (Kelas 10-12): Fase E/F.
    
    Format Output:
    Berikan dalam format Markdown yang sangat rapi dan profesional, mencakup:
    1. **Judul Lengkap**: (Jenjang, Kelas, Mata Pelajaran, dan Topik).
    2. **Identitas**: Tampilkan Nama Pembuat Soal dan Nama Satuan Pendidikan (jika disediakan) di bawah judul.
    3. **Stimulus**: Tampilkan kembali stimulus (jika ada) di awal bagian soal.
    4. **Daftar Soal**: 
       - Untuk Pilihan Ganda: Gunakan format nomor (1, 2, 3...). Setiap pilihan (A, B, C, D, E) HARUS diletakkan di baris baru yang diawali dengan huruf pilihan dan titik (misal: A. [opsi]). Pastikan setiap opsi sejajar dan rapi.
       - Untuk Esai: Berikan pertanyaan yang menantang pemikiran kritis.
    5. **Pemisah Jelas**: Gunakan garis pemisah horizontal (---) sebelum bagian kunci jawaban.
    6. **Kunci Jawaban & Pembahasan**: 
       - Letakkan di bagian paling akhir sehingga mudah dipisahkan saat dicetak.
       - Untuk Pilihan Ganda: Sertakan huruf jawaban yang benar DAN penjelasan singkat mengapa jawaban tersebut benar.
       - Untuk Esai: Berikan poin-poin jawaban ideal atau kriteria penilaian.
    7. **Rubrik Penilaian/KKTP**: Sertakan kriteria ketercapaian singkat di akhir dokumen.
    
    Bahasa: Indonesia yang baku dan sesuai dengan konteks Pendidikan Kesetaraan.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating questions:", error);
    throw error;
  }
}
