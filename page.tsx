'use client';
import { useState, useEffect } from 'react';

export default function PerfectStudyApp() {
  const [inputText, setInputText] = useState('');
  const [activeTab, setActiveTab] = useState('input'); // input, voca, writing, review
  const [storage, setStorage] = useState({
    vocabulary: [], idioms: [], writing: [], spoken: []
  });
  const [loading, setLoading] = useState(false);

  // 로컬 스토리지에서 데이터 불러오기 (초기 로드)
  useEffect(() => {
    const saved = localStorage.getItem('english_study_data');
    if (saved) setStorage(JSON.parse(saved));
  }, []);

  // 분석 및 자동 저장 로직
  const handleAnalyzeAndSave = async () => {
    if (!inputText.trim()) return;
    setLoading(true);

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: JSON.stringify({ text: inputText }),
      });
      const newData = await res.json();

      // 기존 데이터에 새 분석 결과 병합 (자동 분류 저장)
      const updatedStorage = {
        vocabulary: [...storage.vocabulary, ...newData.vocabulary],
        idioms: [...storage.idioms, ...newData.idioms],
        writing: [...storage.writing, ...newData.writing],
        spoken: [...storage.spoken, ...newData.spoken],
      };

      setStorage(updatedStorage);
      localStorage.setItem('english_study_data', JSON.stringify(updatedStorage));
      setInputText('');
      setActiveTab('writing'); // 분석 후 바로 결과 확인 페이지로 이동
    } catch (err) {
      alert("분석 실패!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-indigo-600">English Study Hub 🦉</h1>
          <p className="text-gray-500 mt-2">복붙 한 번으로 완성되는 나만의 자동 학습 DB</p>
        </header>

        {/* 네비게이션 탭 */}
        <nav className="flex space-x-2 mb-6 bg-white p-2 rounded-2xl shadow-sm">
          {['input', 'voca', 'writing', 'spoken'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2 rounded-xl font-bold transition ${
                activeTab === tab ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-400 hover:bg-gray-100'
              }`}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </nav>

        <main className="bg-white rounded-3xl p-6 shadow-xl min-h-[500px]">
          {/* 1. 입력 및 분석 섹션 */}
          {activeTab === 'input' && (
            <div className="space-y-4">
              <textarea
                className="w-full h-64 p-5 border-2 border-gray-100 rounded-2xl focus:border-indigo-300 focus:outline-none text-lg"
                placeholder="오늘 학습한 내용을 여기에 붙여넣으세요..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button
                onClick={handleAnalyzeAndSave}
                disabled={loading}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-xl hover:bg-indigo-700 transition"
              >
                {loading ? "AI가 영역별로 분류 중..." : "종합 분석 및 저장하기"}
              </button>
            </div>
          )}

          {/* 2. 단어/숙어 스토리지 */}
          {activeTab === 'voca' && (
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-xl font-bold mb-4 border-b-2 border-blue-500 pb-1">단어장</h3>
                {storage.vocabulary.map((v, i) => (
                  <div key={i} className="mb-3 p-3 bg-blue-50 rounded-lg">
                    <p className="font-bold text-lg">{v.word} <span className="text-sm font-normal text-gray-500">- {v.meaning}</span></p>
                    <p className="text-xs text-blue-700 mt-1 italic">{v.usage}</p>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="text-xl font-bold mb-4 border-b-2 border-purple-500 pb-1">숙어 & Chunk</h3>
                {storage.idioms.map((id, i) => (
                  <div key={i} className="mb-3 p-3 bg-purple-50 rounded-lg">
                    <p className="font-bold">{id.phrase}</p>
                    <p className="text-sm">{id.meaning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. 문장 교정 스토리지 */}
          {activeTab === 'writing' && (
            <div className="space-y-4">
              <h3 className="text-xl font-bold border-b-2 border-green-500 pb-1 inline-block">라이팅 아카이브</h3>
              {storage.writing.map((w, i) => (
                <div key={i} className="p-4 border-2 border-gray-50 rounded-2xl bg-gray-50">
                  <div className="flex justify-between mb-2">
                    <span className="bg-white px-3 py-1 rounded-full text-xs font-bold text-green-600 shadow-sm">Score: {w.score}/10</span>
                  </div>
                  <p className="text-red-400 line-through text-sm mb-1">{w.original}</p>
                  <p className="text-gray-800 font-semibold mb-2">→ {w.corrected}</p>
                  <p className="text-xs text-gray-500 bg-white p-2 rounded-lg">{w.feedback}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
