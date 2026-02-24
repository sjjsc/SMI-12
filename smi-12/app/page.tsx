'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation'; //

export default function LoginPage() {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter(); //

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // 나중에 실제 로그인 로직을 여기에 넣을 거예요!
    if(id === 'admin' && password === '5555') {
      router.push('/dashboard'); //
    } else {
    alert(`아이디를 admin으로 입력해보세요.`);
  }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl overflow-hidden">
        {/* 상단 파란색 포인트 바 */}
        <div className="h-2 bg-blue-600"></div>
        
        <div className="p-10">
          {/* 로고 이미지 영역 */}
          <div className="text-center mb-8">
            <div className='flex justify-center mb-4'>
              <Image
              src="/logo.png"
              alt="세종메이저인터내쇼날 로고"
              width={220}
              height={80}
              priority
            />
            </div>
            <h1 className="text-4xl font-black text-blue-700 tracking-tighter mb-2">SMI-T</h1>
            <p className="text-slate-500 font-medium">㈜세종메이저인터내쇼날 관리 시스템</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">아이디</label>
              <input 
                type="text" 
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-800"
                placeholder="아이디를 입력하세요"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2 ml-1">비밀번호</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-slate-800"
                placeholder="••••••••"
                required
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transform active:scale-[0.98] transition-all shadow-lg shadow-blue-100 mt-4"
            >
              로그인
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              시스템 접근 권한이 없는 경우 관리자에게 문의하세요.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}