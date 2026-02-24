'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  updateDoc, 
  doc, 
  deleteDoc, 
  query, 
  orderBy 
} from 'firebase/firestore';

/**
 * [Project: smi-12]
 * ㈜세종메이저인터내쇼날 수거 관리 시스템 (SMI-T)
 */

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function Dashboard() {
  const [locations, setLocations] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newLoc, setNewLoc] = useState({ name: '', address: '', unitPrice: '', note: '' });

  // 1. 실시간 데이터 동기화 (smi-12 프로젝트 데이터베이스)
  useEffect(() => {
    const q = query(collection(db, "locations"), orderBy("name"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const locArray: any[] = [];
      querySnapshot.forEach((doc) => {
        locArray.push({ id: doc.id, ...doc.data() });
      });
      setLocations(locArray);
    });
    return () => unsubscribe();
  }, []);

  // 2. 신규 지점 등록
  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLoc.name) return alert("지점명을 입력해 주세요.");
    await addDoc(collection(db, "locations"), {
      ...newLoc,
      visitHistory: [],
      createdAt: new Date().toISOString()
    });
    setNewLoc({ name: '', address: '', unitPrice: '', note: '' });
    setIsAdding(false);
  };

  // 3. 지점 정보 실시간 수정
  const updateField = async (id: string, field: string, value: string) => {
    const locRef = doc(db, "locations", id);
    await updateDoc(locRef, { [field]: value });
  };

  // 4. 방문 이력 추가 (오늘 날짜 자동 입력)
  const addVisit = async (id: string, history: string[]) => {
    const today = new Date().toISOString().split('T')[0];
    const newHistory = [today, ...(history || [])].sort().reverse();
    const locRef = doc(db, "locations", id);
    await updateDoc(locRef, { visitHistory: newHistory });
  };

  // 5. 지점 삭제 확인
  const deleteLocation = async (id: string, name: string) => {
    if (confirm(`'${name}' 지점을 정말 삭제하시겠습니까? smi-12 시스템에서 영구 제거됩니다.`)) {
      await deleteDoc(doc(db, "locations", id));
    }
  };

  // --- 방문 주기 및 우선순위 계산 로직 ---
  const getAvgCycle = (history: string[]) => {
    if (!history || history.length < 2) return 0;
    const intervals = [];
    for (let i = 0; i < history.length - 1; i++) {
      const diff = Math.abs(new Date(history[i]).getTime() - new Date(history[i+1]).getTime());
      intervals.push(diff / (1000 * 60 * 60 * 24));
    }
    return Math.round(intervals.reduce((a, b) => a + b, 0) / intervals.length);
  };

  const getPriorityScore = (loc: any) => {
    if (!loc.visitHistory || loc.visitHistory.length < 2) return 0;
    const avg = getAvgCycle(loc.visitHistory);
    const daysSinceLast = (new Date().getTime() - new Date(loc.visitHistory[0]).getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceLast / avg;
  };

  const sortedAndFiltered = useMemo(() => {
    return locations
      .filter(loc => loc.name.includes(searchTerm) || loc.address.includes(searchTerm))
      .sort((a, b) => getPriorityScore(b) - getPriorityScore(a));
  }, [locations, searchTerm]);

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans pb-20">
      <div className="max-w-6xl mx-auto mb-10">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-4xl font-black text-blue-800 tracking-tighter italic">SMI-T</h1>
            <p className="text-slate-400 font-bold text-xs mt-1 uppercase tracking-widest">Project: smi-12</p>
          </div>
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all"
          >
            {isAdding ? '취소' : '+ 새 지점 등록'}
          </button>
        </div>

        {/* 신규 등록 폼 */}
        {isAdding && (
          <form onSubmit={handleAddLocation} className="mb-10 bg-white p-8 rounded-[2rem] shadow-2xl border-2 border-blue-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <input placeholder="지점명 (필수)" className="p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" value={newLoc.name} onChange={e => setNewLoc({...newLoc, name: e.target.value})} />
              <input placeholder="주소" className="p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" value={newLoc.address} onChange={e => setNewLoc({...newLoc, address: e.target.value})} />
              <input placeholder="단가 (예: 500원)" className="p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-blue-600" value={newLoc.unitPrice} onChange={e => setNewLoc({...newLoc, unitPrice: e.target.value})} />
              <input placeholder="비고 (특이사항)" className="p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500" value={newLoc.note} onChange={e => setNewLoc({...newLoc, note: e.target.value})} />
            </div>
            <button type="submit" className="mt-6 w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-blue-800 transition-all">smi-12 데이터베이스에 저장</button>
          </form>
        )}

        <input 
          type="text" 
          placeholder="지점명 또는 주소 검색..." 
          className="w-full px-8 py-5 rounded-[1.5rem] shadow-sm border-none outline-none focus:ring-2 focus:ring-blue-500 text-lg bg-white"
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* 카드 리스트 */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {sortedAndFiltered.map(loc => {
          const avg = getAvgCycle(loc.visitHistory);
          const isUrgent = getPriorityScore(loc) >= 1;

          return (
            <div key={loc.id} className={`bg-white rounded-[2rem] p-8 shadow-md border-2 transition-all ${isUrgent ? 'border-red-400 bg-red-50/30' : 'border-transparent'}`}>
              <div className="flex justify-between items-start mb-6">
                <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-tighter ${isUrgent ? 'bg-red-500 text-white animate-pulse' : 'bg-blue-50 text-blue-600'}`}>
                  {isUrgent ? '🚨 Visit Urgent' : `Cycle: ${avg || '-'} Days`}
                </span>
                <button onClick={() => deleteLocation(loc.id, loc.name)} className="text-slate-300 hover:text-red-500 font-bold transition-colors">REMOVE</button>
              </div>

              <input className="text-2xl font-black text-slate-800 w-full bg-transparent outline-none mb-6 focus:text-blue-600" value={loc.name} onChange={(e) => updateField(loc.id, 'name', e.target.value)} />
              
              <div className="space-y-4 mb-8">
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Address</span>
                  <input className="text-right outline-none bg-transparent font-medium text-slate-600" value={loc.address} onChange={(e) => updateField(loc.id, 'address', e.target.value)} />
                </div>
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Unit Price</span>
                  <input className="text-right outline-none bg-transparent text-blue-600 font-black" value={loc.unitPrice} onChange={(e) => updateField(loc.id, 'unitPrice', e.target.value)} />
                </div>
                <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase">Note</span>
                  <input className="text-right outline-none bg-transparent italic text-slate-500" value={loc.note} onChange={(e) => updateField(loc.id, 'note', e.target.value)} />
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex gap-1 overflow-x-auto max-w-[65%] scrollbar-hide">
                  {loc.visitHistory?.slice(0, 3).map((date: string, i: number) => (
                    <span key={i} className="bg-slate-100 px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold text-slate-500 whitespace-nowrap">{date}</span>
                  ))}
                </div>
                <button 
                  onClick={() => addVisit(loc.id, loc.visitHistory)} 
                  className="bg-slate-900 text-white px-5 py-3 rounded-2xl text-xs font-black hover:bg-blue-600 transition-all shadow-lg"
                >
                  + LOG
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}