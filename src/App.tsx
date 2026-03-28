/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  FileText, 
  Settings2, 
  Sparkles, 
  Download, 
  Copy, 
  Check, 
  RefreshCw,
  AlertCircle,
  ChevronRight,
  LayoutDashboard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { generateQuestions, QuestionRequest } from './services/gemini';

type PackageType = "Paket A" | "Paket B" | "Paket C";

const SUBJECTS = {
  "Paket A": ["Bahasa Indonesia", "Matematika", "IPAS", "Pendidikan Pancasila", "Seni Budaya", "PJOK"],
  "Paket B": ["Bahasa Indonesia", "Matematika", "IPA", "IPS", "Bahasa Inggris", "Pendidikan Pancasila", "Informatika"],
  "Paket C": ["Bahasa Indonesia", "Matematika", "Bahasa Inggris", "Pendidikan Pancasila", "Sejarah", "Ekonomi", "Sosiologi", "Geografi", "Fisika", "Kimia", "Biologi"]
};

const CLASSES = {
  "Paket A": ["1", "2", "3", "4", "5", "6"],
  "Paket B": ["7", "8", "9"],
  "Paket C": ["10", "11", "12"]
};

export default function App() {
  const [selectedPackage, setSelectedPackage] = useState<PackageType>("Paket A");
  const [selectedClass, setSelectedClass] = useState("1");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [stimulus, setStimulus] = useState("");
  const [count, setCount] = useState(5);
  const [type, setType] = useState<QuestionRequest["type"]>("Pilihan Ganda");
  const [difficulty, setDifficulty] = useState<QuestionRequest["difficulty"]>("Sedang");
  const [authorName, setAuthorName] = useState("");
  const [institutionName, setInstitutionName] = useState("");
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");

  const loadingMessages = [
    "Menganalisis Capaian Pembelajaran...",
    "Merumuskan Tujuan Pembelajaran yang bermakna...",
    "Menyusun stimulus soal yang kontekstual...",
    "Menyelaraskan dengan prinsip Kurikulum Merdeka...",
    "Hampir selesai, sedang memvalidasi kunci jawaban...",
  ];

  useEffect(() => {
    if (isLoading) {
      let i = 0;
      const interval = setInterval(() => {
        setLoadingMessage(loadingMessages[i % loadingMessages.length]);
        i++;
      }, 3000);
      setLoadingMessage(loadingMessages[0]);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleGenerate = async () => {
    if (!subject || !topic) {
      setError("Mohon isi mata pelajaran dan topik/tujuan pembelajaran.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const questions = await generateQuestions({
        package: selectedPackage,
        class: selectedClass,
        subject,
        topic,
        stimulus: stimulus || undefined,
        count,
        type,
        difficulty,
        authorName: authorName || undefined,
        institutionName: institutionName || undefined
      });
      setResult(questions || "Gagal menghasilkan soal.");
    } catch (err) {
      setError("Terjadi kesalahan saat menghubungi AI. Pastikan API Key sudah terpasang.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReset = () => {
    setSelectedPackage("Paket A");
    setSelectedClass("1");
    setSubject("");
    setTopic("");
    setStimulus("");
    setCount(5);
    setType("Pilihan Ganda");
    setDifficulty("Sedang");
    setAuthorName("");
    setInstitutionName("");
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-display font-bold text-slate-900 hidden sm:block">
              AppSoal Kesetaraan-FK PKBM Ciamis
            </h1>
            <h1 className="text-xl font-display font-bold text-slate-900 sm:hidden">
              AppSoal
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
              Kurikulum Merdeka 2025
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-3 sm:p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Sidebar / Configuration */}
        <div className="lg:col-span-4 space-y-4 md:space-y-6">
          <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 sm:mb-6">
              <Settings2 className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-display font-semibold">Konfigurasi Soal</h2>
            </div>

            <div className="space-y-4 sm:space-y-5">
              {/* Package Selector */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Jenjang Pendidikan</label>
                <div className="grid grid-cols-3 gap-2">
                  {(["Paket A", "Paket B", "Paket C"] as PackageType[]).map((pkg) => (
                    <button
                      key={pkg}
                      onClick={() => {
                        setSelectedPackage(pkg);
                        setSelectedClass(CLASSES[pkg][0]);
                        setSubject("");
                      }}
                      className={cn(
                        "py-2 px-3 rounded-xl text-sm font-medium transition-all border",
                        selectedPackage === pkg 
                          ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200" 
                          : "bg-white text-slate-600 border-slate-200 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50"
                      )}
                    >
                      {pkg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Class Selector */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Kelas</label>
                <div className="flex flex-wrap gap-2">
                  {CLASSES[selectedPackage].map((cls) => (
                    <button
                      key={cls}
                      onClick={() => setSelectedClass(cls)}
                      className={cn(
                        "w-10 h-10 rounded-xl text-sm font-medium transition-all border flex items-center justify-center",
                        selectedClass === cls 
                          ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200" 
                          : "bg-white text-slate-600 border-slate-200 hover:border-blue-400 hover:text-blue-600 hover:bg-blue-50"
                      )}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subject Selector */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Mata Pelajaran</label>
                <select 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                >
                  <option value="">Pilih Mata Pelajaran</option>
                  {SUBJECTS[selectedPackage].map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                  <option value="Lainnya">Lainnya (Ketik Manual)</option>
                </select>
                {subject === "Lainnya" && (
                  <input 
                    type="text"
                    placeholder="Masukkan nama mata pelajaran..."
                    className="mt-2 w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    onChange={(e) => setSubject(e.target.value)}
                  />
                )}
              </div>

              {/* Author & Institution */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">Nama Pembuat</label>
                  <input 
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Nama Anda..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">Satuan Pendidikan</label>
                  <input 
                    type="text"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    placeholder="Nama PKBM/SKB..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Topic / TP */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Topik / Tujuan Pembelajaran (TP)</label>
                <textarea 
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Contoh: Memahami sistem tata surya dan dampaknya bagi kehidupan..."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                />
              </div>

              {/* Stimulus / Image Description */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700 block">Stimulus (Opsional)</label>
                  <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">HOTS</span>
                </div>
                <textarea 
                  value={stimulus}
                  onChange={(e) => setStimulus(e.target.value)}
                  placeholder="Deskripsikan gambar, grafik, atau skenario di sini untuk membuat soal yang lebih kontekstual..."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                />
                <p className="text-[10px] text-slate-400 mt-1 italic">
                  *Gunakan ini untuk mendeskripsikan gambar yang akan Anda lampirkan nantinya.
                </p>
              </div>

              {/* Advanced Options Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">Jumlah Soal</label>
                  <input 
                    type="number"
                    min={1}
                    max={20}
                    value={count}
                    onChange={(e) => setCount(parseInt(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-2 block">Kesulitan</label>
                  <select 
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="Mudah">Mudah</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Sulit">Sulit</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-700 mb-2 block">Tipe Soal</label>
                <select 
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                >
                  <option value="Pilihan Ganda">Pilihan Ganda</option>
                  <option value="Esai">Esai</option>
                  <option value="Campuran">Campuran</option>
                </select>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleGenerate}
                  disabled={isLoading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-200 active:scale-[0.98]"
                >
                  {isLoading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Sparkles className="w-5 h-5" />
                  )}
                  Buat Soal
                </button>
                <button
                  onClick={handleReset}
                  disabled={isLoading}
                  className="px-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-600 font-semibold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                  title="Reset Form"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>
            </div>
          </section>

          {/* Info Card */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <p className="text-xs text-amber-800 leading-relaxed">
              Aplikasi ini menggunakan AI untuk menghasilkan soal berdasarkan Panduan Pembelajaran dan Asesmen 2025. Harap tinjau kembali soal yang dihasilkan sebelum digunakan.
            </p>
          </div>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            {!result && !isLoading && !error && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-white rounded-2xl border border-dashed border-slate-300"
              >
                <div className="bg-slate-50 p-6 rounded-full mb-6">
                  <LayoutDashboard className="w-12 h-12 text-slate-300" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-800 mb-2">Siap Membuat Soal?</h3>
                <p className="text-slate-500 max-w-md">
                  Pilih jenjang, mata pelajaran, dan topik di panel kiri untuk mulai menghasilkan soal latihan yang sesuai dengan Kurikulum Merdeka.
                </p>
              </motion.div>
            )}

            {isLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[400px] flex flex-col items-center justify-center p-8 bg-white rounded-2xl border border-slate-200 shadow-sm"
              >
                <div className="relative mb-8">
                  <div className="w-20 h-20 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin"></div>
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-display font-bold text-slate-800 mb-2">Sedang Memproses...</h3>
                <p className="text-slate-500 animate-pulse">{loadingMessage}</p>
              </motion.div>
            )}

            {error && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-4"
              >
                <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
                <div>
                  <h3 className="font-bold text-red-800 mb-1">Terjadi Kesalahan</h3>
                  <p className="text-sm text-red-700">{error}</p>
                  <button 
                    onClick={handleGenerate}
                    className="mt-4 text-sm font-bold text-red-800 underline hover:no-underline"
                  >
                    Coba lagi
                  </button>
                </div>
              </motion.div>
            )}

            {result && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full"
              >
                <div className="bg-slate-50 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span className="font-display font-bold text-slate-800">Hasil Generasi Soal</span>
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <button 
                      onClick={handleCopy}
                      className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all flex items-center gap-2 text-sm font-medium text-slate-600"
                    >
                      {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      {copied ? "Tersalin" : "Salin"}
                    </button>
                    <button 
                      onClick={() => {
                        if (result) {
                          const blob = new Blob([result], { type: 'text/markdown' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `soal-${selectedPackage.replace(' ', '-')}-kelas-${selectedClass}-${subject.replace(' ', '-')}.md`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }
                      }}
                      className="p-2 hover:bg-white rounded-lg border border-transparent hover:border-slate-200 transition-all flex items-center gap-2 text-sm font-medium text-slate-600"
                    >
                      <Download className="w-4 h-4" />
                      Unduh
                    </button>
                  </div>
                </div>
                <div className="p-4 sm:p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
                  <div className="markdown-body">
                    <ReactMarkdown>{result}</ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 px-4 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            <span>Pendidikan Kesetaraan Indonesia</span>
          </div>
          <p>© 2026 FK PKBM Ciamis</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Panduan</a>
            <a href="#" className="hover:text-white transition-colors">Kebijakan</a>
          </div>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}
