import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot, collection, getDocs } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Search, User, CreditCard, Calendar, CheckCircle, XCircle, Shield, History, Star } from 'lucide-react';

const calculateFee = (room) => {
    const match = room?.match(/\d+/);
    if (!match) return 0;
    const grade = parseInt(match[0]);
    return (grade >= 1 && grade <= 3) ? 200 : (grade >= 4 && grade <= 6) ? 250 : 0;
};

function StudentDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState({ total_collected: 0, total_spent: 0 });
    const [searchName, setSearchName] = useState('');
    const [studentResult, setStudentResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    useEffect(() => {
        const unsub = onSnapshot(doc(db, "team_stats", "summary"), (docSnap) => {
            if (docSnap.exists()) setStats(docSnap.data());
        });
        return () => unsub();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchName.trim()) return;
        setLoading(true); setStudentResult(null); setErrorMsg('');
        try {
            const querySnapshot = await getDocs(collection(db, "students"));
            const allStudents = querySnapshot.docs.map(doc => doc.data());
            const found = allStudents.find(s => s.name.includes(searchName.trim()));
            if (found) setStudentResult(found);
            else setErrorMsg("ไม่พบรายชื่อนี้ในระบบ");
        } catch (error) { console.error("Error:", error); setErrorMsg("เกิดข้อผิดพลาด"); }
        setLoading(false);
    };

    const getAttendanceHistory = (attendance) => {
        if (!attendance) return [];
        const dateKeys = Object.keys(attendance).filter(k => k.match(/^\d{4}-\d{2}-\d{2}$/));
        return dateKeys.sort((a, b) => b.localeCompare(a));
    };

    return (
        <div className="min-h-screen w-full bg-slate-50 flex justify-center items-start pt-10 px-4 font-sans relative">
            <button
                onClick={() => navigate('/showcase')}
                className="absolute top-4 left-4 z-50 flex items-center gap-2 bg-gradient-to-r from-slate-800 to-slate-900 text-white px-4 py-2 rounded-full shadow-lg border border-slate-700 text-xs font-bold hover:scale-105 transition-all cursor-pointer"
            >
                <Star className="w-4 h-4 text-yellow-400" />
                <span className="hidden sm:inline">Project Showcase</span> 
                <span className="sm:hidden">Showcase</span> 
            </button>
            <button
                onClick={() => navigate('/admin')}
                className="absolute top-4 right-4 z-50 flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-slate-200 text-xs font-bold text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-all cursor-pointer"
            >
                <Shield className="w-4 h-4" />
                <span>คณะกรรมการสี</span>
            </button>
            

            <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden mb-10 border border-slate-100 relative z-10">
                <div className="p-8 pb-6">
                    <h1 className="text-3xl font-bold text-blue-900 text-center mb-6">💙 คณะสีน้ำเงิน</h1>
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-800 text-white p-6 rounded-2xl shadow-lg text-center transform transition hover:scale-105 duration-300">
                        <p className="text-blue-100 text-sm font-medium uppercase">งบกองกลางคงเหลือ</p>
                        <h2 className="text-5xl font-extrabold my-3">{(stats.total_collected - stats.total_spent).toLocaleString()}</h2>
                        <span className="text-blue-200 text-lg">บาท</span>
                        <div className="mt-6 flex justify-center gap-6 text-sm bg-white/10 py-2 rounded-lg backdrop-blur-sm">
                            <div className="flex items-center gap-1 text-green-300"><span>📥 รับ:</span><span className="font-bold">{stats.total_collected.toLocaleString()}</span></div>
                            <div className="flex items-center gap-1 text-red-300"><span>💸 จ่าย:</span><span className="font-bold">{stats.total_spent.toLocaleString()}</span></div>
                        </div>
                    </div>
                </div>

                <div className="px-8 pb-8">
                    <h3 className="text-slate-700 font-semibold mb-3 flex items-center gap-2"><Search className="w-5 h-5 text-blue-500" /> ตรวจสอบสถานะ</h3>
                    <form onSubmit={handleSearch} className="flex gap-2">
                        <input type="text" placeholder="พิมพ์ชื่อ (เช่น วายุ)" value={searchName} onChange={e => setSearchName(e.target.value)} className="flex-1 p-3.5 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700" />
                        <button type="submit" disabled={loading} className="px-6 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-md disabled:opacity-70">{loading ? '...' : 'ค้นหา'}</button>
                    </form>
                    {errorMsg && <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center animate-pulse">{errorMsg}</div>}
                </div>

                {studentResult && (
                    <div className="bg-slate-50 border-t border-slate-200 p-8 animate-fade-in-up">
                        <div className="text-center mb-6">
                            <div className="inline-block p-3 bg-blue-100 rounded-full mb-3"><User className="w-8 h-8 text-blue-600" /></div>
                            <h2 className="text-2xl font-bold text-slate-800">{studentResult.name}</h2>
                            <p className="text-slate-500 font-medium">ห้อง {studentResult.room}</p>
                            {studentResult.sport && studentResult.sport !== '-' && <span className="inline-block mt-2 px-3 py-1 bg-orange-100 text-orange-700 text-sm font-bold rounded-full">⚽ กีฬา: {studentResult.sport}</span>}
                        </div>

                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-6 flex justify-between items-center">
                            <div className="flex items-center gap-2 text-slate-600 font-medium"><CreditCard className="w-5 h-5" /> <span>ค่าบำรุงสี</span></div>
                            <div>
                                {studentResult.hasPaid ?
                                    <span className="flex items-center gap-1 text-green-600 bg-green-50 px-3 py-1 rounded-lg font-bold border border-green-100"><CheckCircle className="w-4 h-4" /> จ่ายครบแล้ว</span> :
                                    <div className="text-right"><span className="flex items-center gap-1 text-red-600 bg-red-50 px-3 py-1 rounded-lg font-bold border border-red-100"><XCircle className="w-4 h-4" /> ค้าง {calculateFee(studentResult.room) - (studentResult.paidAmount || 0)}.-</span></div>
                                }
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="font-bold text-slate-700 flex items-center gap-2"><History className="w-5 h-5 text-blue-500" /> ประวัติการเช็คชื่อ</h4>

                            {getAttendanceHistory(studentResult.attendance).length > 0 ? (
                                <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                                    {getAttendanceHistory(studentResult.attendance).map((dateKey) => {
                                        const status = studentResult.attendance[dateKey];
                                        const dateLabel = new Date(dateKey).toLocaleDateString('th-TH', {
                                            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
                                        });

                                        return (
                                            <div key={dateKey} className="flex justify-between items-center p-4 border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                                <div className="text-sm font-bold text-slate-700">{dateLabel}</div>
                                                <div className="flex items-center gap-2">
                                                    {status === 'present' || status === true ? (
                                                        <span className="flex items-center gap-1 text-green-600 bg-green-50 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
                                                            <CheckCircle className="w-3 h-3" /> มา
                                                        </span>
                                                    ) : status === 'absent' ? (
                                                        <span className="flex items-center gap-1 text-red-500 bg-red-50 px-3 py-1 rounded-full text-xs font-bold border border-red-100">
                                                            <XCircle className="w-3 h-3" /> ขาด
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="text-center p-6 bg-white rounded-xl border border-dashed border-slate-300 text-slate-400">
                                    ยังไม่มีประวัติการเช็คชื่อ
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default StudentDashboard;