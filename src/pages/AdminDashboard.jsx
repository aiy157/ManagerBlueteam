import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import {
    collection, query, where, getDocs, updateDoc, doc,
    increment, addDoc, onSnapshot, orderBy, limit, setDoc, serverTimestamp, deleteDoc
} from 'firebase/firestore';
import {
    Users, UserPlus, Wallet, LogOut, CheckCircle, XCircle,
    Search, Save, DollarSign, Calendar, Download, Edit, Trash2, X, Clock, Plus
} from 'lucide-react';

function AdminDashboard() {
    const [adminUser, setAdminUser] = useState(null);
    const [accessCode, setAccessCode] = useState('');
    const [tab, setTab] = useState('check');
    const [students, setStudents] = useState([]);
    const [logs, setLogs] = useState([]);

    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
    const [todayLog, setTodayLog] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState('');

    const [newStudent, setNewStudent] = useState({ name: '', room: '', number: '', sport: '' });
    const [withdrawForm, setWithdrawForm] = useState({ amount: '', reason: '', account: '' });

    const [editingStudent, setEditingStudent] = useState(null);

    const [historyStudent, setHistoryStudent] = useState(null);
    const [manualDate, setManualDate] = useState(new Date().toISOString().slice(0, 10)); // วันที่สำหรับเพิ่มย้อนหลัง

    useEffect(() => {
        const savedUser = localStorage.getItem('blue_team_admin');
        if (savedUser) setAdminUser(JSON.parse(savedUser));
    }, []);

    useEffect(() => {
        if (adminUser) fetchData();
    }, [adminUser]);

    useEffect(() => {
        if (!selectedRoom || !selectedDate) return;
        const cleanRoom = selectedRoom.replace('/', '-');
        const logId = `${cleanRoom}_${selectedDate}`;
        const unsub = onSnapshot(doc(db, "check_logs", logId), (docSnap) => {
            setTodayLog(docSnap.exists() ? docSnap.data() : null);
        });
        return () => unsub();
    }, [selectedRoom, selectedDate]);

    const handleLogin = async (e) => {
        e.preventDefault();
        const q = query(collection(db, "admins"), where("access_code", "==", accessCode));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            const userData = querySnapshot.docs[0].data();
            setAdminUser(userData);
            localStorage.setItem('blue_team_admin', JSON.stringify(userData));
        } else {
            alert("รหัสผิดครับ");
        }
    };

    const fetchData = () => {
        onSnapshot(collection(db, "students"), (snapshot) => {
            const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            list.sort((a, b) => a.room.localeCompare(b.room, undefined, { numeric: true }) || a.number - b.number);
            setStudents(list);
        });
        const logsQuery = query(collection(db, "withdrawals"), orderBy("timestamp", "desc"), limit(20));
        onSnapshot(logsQuery, (snapshot) => {
            setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        });
    };

    const getFee = (room) => {
        const match = room?.match(/\d+/);
        if (!match) return 0;
        const grade = parseInt(match[0]);
        return (grade >= 1 && grade <= 3) ? 200 : (grade >= 4 && grade <= 6) ? 250 : 0;
    };

    const handleAddPayment = async (student) => {
        const fee = getFee(student.room);
        if (fee === 0) return alert("ระบุห้องไม่ชัดเจน");
        const currentPaid = student.paidAmount || 0;
        const remaining = fee - currentPaid;

        if (remaining <= 0) {
            if (confirm("คนนี้จ่ายครบแล้ว รีเซ็ตเป็น 0 หรือไม่?")) {
                await updateDoc(doc(db, "students", student.id), { paidAmount: 0, hasPaid: false });
                await updateDoc(doc(db, "team_stats", "summary"), { total_collected: increment(-currentPaid) });
            }
            return;
        }

        const input = prompt(`ค้างชำระ: ${remaining} บาท\nใส่ยอดที่รับเพิ่ม:`, remaining);
        const payAmount = parseInt(input);
        if (!payAmount || isNaN(payAmount) || payAmount <= 0) return;

        try {
            await updateDoc(doc(db, "students", student.id), {
                paidAmount: currentPaid + payAmount,
                hasPaid: (currentPaid + payAmount) >= fee
            });
            await updateDoc(doc(db, "team_stats", "summary"), { total_collected: increment(payAmount) });
        } catch (err) { console.error(err); }
    };

    const toggleAttendance = async (student) => {
        const key = selectedDate;
        const currentStatus = student.attendance?.[key];

        let nextStatus;
        if (!currentStatus) nextStatus = 'present';
        else if (currentStatus === 'present' || currentStatus === true) nextStatus = 'absent';
        else nextStatus = null;

        const updatePayload = {};
        if (nextStatus === null) updatePayload[`attendance.${key}`] = null;
        else updatePayload[`attendance.${key}`] = nextStatus;

        await updateDoc(doc(db, "students", student.id), updatePayload);

        const cleanRoom = student.room.replace('/', '-');
        const logId = `${cleanRoom}_${selectedDate}`;
        await setDoc(doc(db, "check_logs", logId), {
            room: student.room,
            date: selectedDate,
            admin: adminUser.name,
            timestamp: serverTimestamp()
        }, { merge: true });
    };

    const toggleHistoryStatus = async (dateKey, currentStatus) => {
        if (!historyStudent) return;

        let nextStatus;
        if (currentStatus === 'present' || currentStatus === true) nextStatus = 'absent';
        else if (currentStatus === 'absent') nextStatus = null; 
        else nextStatus = 'present';

        const updatePayload = {};
        if (nextStatus === null) updatePayload[`attendance.${dateKey}`] = null;
        else updatePayload[`attendance.${dateKey}`] = nextStatus;

        await updateDoc(doc(db, "students", historyStudent.id), updatePayload);
        setHistoryStudent(prev => ({
            ...prev,
            attendance: {
                ...prev.attendance,
                [dateKey]: nextStatus
            }
        }));
    };

    const addManualAttendance = async () => {
        if (!historyStudent || !manualDate) return;
        const updatePayload = {};
        updatePayload[`attendance.${manualDate}`] = 'present';

        await updateDoc(doc(db, "students", historyStudent.id), updatePayload);

        setHistoryStudent(prev => ({
            ...prev,
            attendance: {
                ...prev.attendance,
                [manualDate]: 'present'
            }
        }));
        alert(`เพิ่มการเช็คชื่อวันที่ ${manualDate} เรียบร้อย`);
    };

    const handleAddStudent = async (e) => {
        e.preventDefault();
        await addDoc(collection(db, "students"), {
            name: newStudent.name, room: newStudent.room, number: parseInt(newStudent.number),
            sport: newStudent.sport.trim() || '-', hasPaid: false, paidAmount: 0, attendance: {},
        });
        alert("เพิ่มสำเร็จ!");
        setNewStudent({ name: '', room: '', number: '', sport: '' });
    };

    const handleUpdateStudent = async (e) => {
        e.preventDefault();
        if (!editingStudent) return;
        try {
            await updateDoc(doc(db, "students", editingStudent.id), {
                name: editingStudent.name,
                room: editingStudent.room,
                number: parseInt(editingStudent.number),
                sport: editingStudent.sport
            });
            alert("แก้ไขข้อมูลเรียบร้อย");
            setEditingStudent(null);
        } catch (err) {
            console.error(err);
            alert("เกิดข้อผิดพลาด");
        }
    };

    const handleDeleteStudent = async () => {
        if (!editingStudent) return;
        if (confirm(`⚠️ ยืนยันการลบ "${editingStudent.name}" หรือไม่?\n(ข้อมูลการเงินและประวัติจะหายไปทั้งหมด)`)) {
            try {
                if (editingStudent.paidAmount > 0) {
                    await updateDoc(doc(db, "team_stats", "summary"), {
                        total_collected: increment(-editingStudent.paidAmount)
                    });
                }
                await deleteDoc(doc(db, "students", editingStudent.id));
                setEditingStudent(null);
            } catch (err) {
                console.error(err);
                alert("ลบไม่สำเร็จ");
            }
        }
    };

    const handleWithdraw = async (e) => {
        e.preventDefault();
        const amount = Number(withdrawForm.amount);
        if (amount <= 0) return;
        if (confirm(`ยืนยันเบิก ${amount} บาท?`)) {
            await addDoc(collection(db, "withdrawals"), {
                amount, reason: withdrawForm.reason, account_number: withdrawForm.account,
                admin_name: adminUser.name, timestamp: new Date().toISOString()
            });
            await updateDoc(doc(db, "team_stats", "summary"), { total_spent: increment(amount) });
            alert("บันทึกแล้ว");
            setWithdrawForm({ amount: '', reason: '', account: '' });
        }
    };

    const exportToCSV = () => {
        let csvContent = "\uFEFFชื่อ,ห้อง,เลขที่,กีฬา,สถานะการเงิน,เช็คชื่อวันที่เลือก\n";
        students.forEach(std => {
            const escapeCSV = (text) => text ? (String(text).includes(",") ? `"${text}"` : text) : "";
            const status = std.attendance?.[selectedDate];
            const statusText = status === 'present' || status === true ? 'มา' : status === 'absent' ? 'ขาด' : '-';

            const row = [
                escapeCSV(std.name), `\t${std.room}`, std.number, escapeCSV(std.sport),
                std.hasPaid ? "ครบ" : `ค้าง ${getFee(std.room) - (std.paidAmount || 0)}`,
                statusText
            ].join(",");
            csvContent += row + "\n";
        });
        const encodedUri = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Check_${selectedRoom}_${selectedDate}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const uniqueRooms = [...new Set(students.map(s => s.room))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    if (!adminUser) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm border border-slate-200">
                <h2 className="text-2xl font-bold text-blue-900 text-center mb-6">Admin Login</h2>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input type="password" placeholder="รหัสผ่าน" value={accessCode} onChange={e => setAccessCode(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center" />
                    <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold">เข้าสู่ระบบ</button>
                </form>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 pb-20 relative">
            <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 py-3 shadow-sm flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg">{adminUser.name.charAt(0)}</div>
                    <div><h2 className="text-sm font-bold text-slate-800">{adminUser.name}</h2></div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={exportToCSV} className="flex items-center gap-1 bg-green-100 text-green-700 px-3 py-2 rounded-lg text-sm font-bold"><Download className="w-4 h-4" /> <span className="hidden sm:inline">Excel</span></button>
                    <button onClick={() => { localStorage.removeItem('blue_team_admin'); window.location.reload(); }} className="p-2 text-red-500 hover:bg-red-50 rounded-full"><LogOut className="w-5 h-5" /></button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-6">
                <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
                    {[{ id: 'check', label: 'เช็คชื่อ', icon: <Calendar className="w-4 h-4" />, color: 'blue' }, { id: 'add', label: 'เพิ่มคน', icon: <UserPlus className="w-4 h-4" />, color: 'indigo' }, { id: 'withdraw', label: 'เบิกงบ', icon: <Wallet className="w-4 h-4" />, color: 'orange' }].map(menu => (
                        <button key={menu.id} onClick={() => setTab(menu.id)} className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold whitespace-nowrap shadow-sm ${tab === menu.id ? `bg-${menu.color}-600 text-white` : 'bg-white text-slate-600'}`}>{menu.icon} {menu.label}</button>
                    ))}
                </div>

                {tab === 'check' && (
                    <div className="animate-fade-in">
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-4 flex flex-wrap gap-4 items-center justify-center sticky top-[70px] z-20">
                            <div className="flex items-center gap-2">
                                <span className="text-slate-500 font-bold text-sm">เลือกวันที่:</span>
                                <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="bg-slate-50 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-blue-500 p-2.5 font-bold" />
                            </div>
                            <select value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)} className="bg-slate-50 border border-slate-300 text-slate-700 text-sm rounded-lg focus:ring-blue-500 p-2.5 font-bold min-w-[120px]">
                                <option value="">-- เลือกห้อง --</option>
                                {uniqueRooms.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>

                        {selectedRoom ? (
                            <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
                                <div className="bg-blue-600 text-white px-4 py-3 font-bold flex justify-between items-center">
                                    <span className="flex items-center gap-2"><Users className="w-5 h-5" /> ห้อง {selectedRoom}</span>
                                    <span className="text-xs bg-blue-500 px-2 py-1 rounded text-white/90">
                                        {new Date(selectedDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}
                                    </span>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left text-slate-500">
                                        <thead className="text-xs text-slate-700 uppercase bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-4 py-3 sticky left-0 bg-slate-50 z-10 shadow-sm">รายชื่อ</th>
                                                <th className="px-2 py-3 text-center">กีฬา</th>
                                                <th className="px-2 py-3 text-center min-w-[100px]">
                                                    <div className="mb-1">เช็คชื่อ</div>
                                                    {todayLog && <div className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold inline-block">โดย {todayLog.admin}</div>}
                                                </th>
                                                <th className="px-4 py-3 text-center">ค่าสี</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.filter(s => s.room === selectedRoom).map((std) => {
                                                const paid = std.paidAmount || 0;
                                                const totalFee = getFee(std.room);
                                                const isPaidFull = paid >= totalFee;
                                                const status = std.attendance?.[selectedDate];

                                                return (
                                                    <tr key={std.id} className="bg-white border-b border-slate-100 hover:bg-slate-50">
                                                        <td className="px-4 py-3 sticky left-0 bg-white z-10 border-r border-slate-100 group">
                                                            <div className="flex items-center justify-between gap-2">
                                                                <div>
                                                                    <div className="font-bold text-slate-800 text-base">{std.name}</div>
                                                                    <div className="text-xs text-slate-400">เลขที่ {std.number}</div>
                                                                </div>
                                                                <div className="flex gap-1">
                                                                    <button onClick={() => setEditingStudent(std)} className="text-slate-300 hover:text-blue-500 transition p-1" title="แก้ไขข้อมูล">
                                                                        <Edit className="w-4 h-4" />
                                                                    </button>
                                                                    <button onClick={() => setHistoryStudent(std)} className="text-slate-300 hover:text-orange-500 transition p-1" title="แก้เวลาย้อนหลัง">
                                                                        <Clock className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-2 py-3 text-center"><span className="bg-slate-100 px-2 py-1 rounded text-xs font-bold">{std.sport || '-'}</span></td>
                                                        <td className="px-2 py-3 text-center">
                                                            <button onClick={() => toggleAttendance(std)} className={`w-10 h-10 rounded-full mx-auto flex items-center justify-center transition-all ${status === 'present' || status === true ? 'bg-green-100 text-green-600 scale-110' : status === 'absent' ? 'bg-red-100 text-red-500 scale-110' : 'bg-slate-100 text-slate-300 hover:bg-slate-200'}`}>
                                                                {status === 'present' || status === true ? <CheckCircle className="w-6 h-6" /> : status === 'absent' ? <XCircle className="w-6 h-6" /> : <div className="w-3 h-3 bg-slate-300 rounded-full" />}
                                                            </button>
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <button onClick={() => handleAddPayment(std)} className={`w-full px-3 py-1.5 rounded-lg text-xs font-bold border ${isPaidFull ? 'bg-green-50 text-green-700 border-green-200' : 'bg-orange-50 text-orange-700 border-orange-200'}`}>
                                                                {isPaidFull ? '✅ จ่ายครบ' : `ค้าง ${totalFee - paid}`}
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center p-10 bg-white border-2 border-dashed border-slate-300 rounded-2xl text-slate-400">กรุณาเลือกห้อง</div>
                        )}
                    </div>
                )}

                {tab === 'add' && (
                    <div className="max-w-md mx-auto bg-white p-6 rounded-2xl shadow-lg border border-slate-100">
                        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2"><UserPlus className="w-6 h-6 text-blue-600" /> เพิ่มรายชื่อ</h3>
                        <form onSubmit={handleAddStudent} className="space-y-4">
                            <div><label className="block text-sm font-medium text-slate-700 mb-1">ชื่อ-นามสกุล</label><input required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="เช่น เด็กชายวายุ ..." value={newStudent.name} onChange={e => setNewStudent({ ...newStudent, name: e.target.value })} /></div>
                            <div className="flex gap-4">
                                <div className="flex-1"><label className="block text-sm font-medium text-slate-700 mb-1">ห้อง</label><input required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="เช่น 4/1" value={newStudent.room} onChange={e => setNewStudent({ ...newStudent, room: e.target.value })} /></div>
                                <div className="flex-1"><label className="block text-sm font-medium text-slate-700 mb-1">เลขที่</label><input required type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="เช่น 1" value={newStudent.number} onChange={e => setNewStudent({ ...newStudent, number: e.target.value })} /></div>
                            </div>
                            <div><label className="block text-sm font-medium text-slate-700 mb-1">กีฬา</label><input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="ถ้าไม่ลงให้เว้นว่าง" value={newStudent.sport} onChange={e => setNewStudent({ ...newStudent, sport: e.target.value })} /></div>
                            <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition flex items-center justify-center gap-2"><Save className="w-5 h-5" /> บันทึกข้อมูล</button>
                        </form>
                    </div>
                )}

                {tab === 'withdraw' && (
                    <div className="max-w-xl mx-auto">
                        <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 mb-8 shadow-sm">
                            <h3 className="text-xl font-bold text-orange-800 mb-4 flex items-center gap-2"><DollarSign className="w-6 h-6" /> ฟอร์มขอเบิกงบ</h3>
                            <form onSubmit={handleWithdraw} className="space-y-4">
                                <input required type="number" className="w-full p-3 bg-white border border-orange-200 rounded-xl focus:ring-2 focus:ring-orange-400 outline-none placeholder-orange-300" placeholder="จำนวนเงิน (บาท)" value={withdrawForm.amount} onChange={e => setWithdrawForm({ ...withdrawForm, amount: e.target.value })} />
                                <input required className="w-full p-3 bg-white border border-orange-200 rounded-xl focus:ring-2 focus:ring-orange-400 outline-none placeholder-orange-300" placeholder="เหตุผล (เช่น ซื้อน้ำแข็ง)" value={withdrawForm.reason} onChange={e => setWithdrawForm({ ...withdrawForm, reason: e.target.value })} />
                                <input required className="w-full p-3 bg-white border border-orange-200 rounded-xl focus:ring-2 focus:ring-orange-400 outline-none placeholder-orange-300" placeholder="เลขบัญชี / พร้อมเพย์" value={withdrawForm.account} onChange={e => setWithdrawForm({ ...withdrawForm, account: e.target.value })} />
                                <button type="submit" className="w-full py-3 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700 transition shadow-lg shadow-orange-200">ยืนยันการเบิกเงิน</button>
                            </form>
                        </div>
                        <h4 className="font-bold text-slate-700 mb-3 px-2">ประวัติการเบิก (20 รายการล่าสุด)</h4>
                        <div className="space-y-3">
                            {logs.map(log => (
                                <div key={log.id} className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-500"><Wallet className="w-5 h-5" /></div>
                                        <div><div className="font-bold text-slate-800 text-lg">-{Number(log.amount).toLocaleString()} ฿</div><div className="text-sm text-slate-500">{log.reason}</div></div>
                                    </div>
                                    <div className="text-right text-xs text-slate-400"><div className="font-medium text-slate-600">{log.admin_name}</div><div>{new Date(log.timestamp).toLocaleDateString('th-TH', { hour: '2-digit', minute: '2-digit' })}</div></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {editingStudent && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
                            <h3 className="font-bold text-lg flex items-center gap-2"><Edit className="w-5 h-5" /> แก้ไขข้อมูล</h3>
                            <button onClick={() => setEditingStudent(null)} className="text-slate-400 hover:text-white"><X className="w-6 h-6" /></button>
                        </div>
                        <form onSubmit={handleUpdateStudent} className="p-6 space-y-4">
                            <div><label className="text-sm font-bold text-slate-600">ชื่อ-นามสกุล</label><input value={editingStudent.name} onChange={e => setEditingStudent({ ...editingStudent, name: e.target.value })} className="w-full p-3 border border-slate-300 rounded-xl mt-1 focus:ring-2 focus:ring-blue-500" /></div>
                            <div className="flex gap-4">
                                <div className="flex-1"><label className="text-sm font-bold text-slate-600">ห้อง</label><input value={editingStudent.room} onChange={e => setEditingStudent({ ...editingStudent, room: e.target.value })} className="w-full p-3 border border-slate-300 rounded-xl mt-1 focus:ring-2 focus:ring-blue-500" /></div>
                                <div className="flex-1"><label className="text-sm font-bold text-slate-600">เลขที่</label><input type="number" value={editingStudent.number} onChange={e => setEditingStudent({ ...editingStudent, number: e.target.value })} className="w-full p-3 border border-slate-300 rounded-xl mt-1 focus:ring-2 focus:ring-blue-500" /></div>
                            </div>
                            <div><label className="text-sm font-bold text-slate-600">กีฬา</label><input value={editingStudent.sport} onChange={e => setEditingStudent({ ...editingStudent, sport: e.target.value })} className="w-full p-3 border border-slate-300 rounded-xl mt-1 focus:ring-2 focus:ring-blue-500" /></div>
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={handleDeleteStudent} className="flex-1 py-3 bg-red-100 text-red-600 rounded-xl font-bold hover:bg-red-200 transition flex justify-center items-center gap-2"><Trash2 className="w-5 h-5" /> ลบคนนี้</button>
                                <button type="submit" className="flex-[2] py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition">บันทึกแก้ไข</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {historyStudent && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[80vh]">
                        <div className="bg-orange-600 text-white p-4 flex justify-between items-center shrink-0">
                            <div>
                                <h3 className="font-bold text-lg flex items-center gap-2"><Clock className="w-5 h-5" /> แก้ไขเวลาเรียน</h3>
                                <p className="text-xs text-orange-100">{historyStudent.name}</p>
                            </div>
                            <button onClick={() => setHistoryStudent(null)} className="text-orange-200 hover:text-white"><X className="w-6 h-6" /></button>
                        </div>

                        <div className="p-4 border-b border-slate-100 bg-orange-50 shrink-0">
                            <label className="text-xs font-bold text-orange-800 mb-2 block">ลืมเช็ควันไหน เพิ่มได้เลย:</label>
                            <div className="flex gap-2">
                                <input type="date" value={manualDate} onChange={e => setManualDate(e.target.value)} className="flex-1 p-2 text-sm border border-orange-200 rounded-lg" />
                                <button onClick={addManualAttendance} className="bg-orange-500 text-white p-2 rounded-lg hover:bg-orange-600"><Plus className="w-5 h-5" /></button>
                            </div>
                        </div>

                        <div className="overflow-y-auto p-4 space-y-2">
                            {historyStudent.attendance && Object.keys(historyStudent.attendance).length > 0 ? (
                                Object.keys(historyStudent.attendance)
                                    .sort((a, b) => b.localeCompare(a)) 
                                    .filter(d => d.match(/^\d{4}-\d{2}-\d{2}$/)) 
                                    .map(dateKey => {
                                        const status = historyStudent.attendance[dateKey];
                                        if (status === null) return null; 
                                        return (
                                            <div key={dateKey} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                                                <span className="text-sm font-bold text-slate-700">{new Date(dateKey).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' })}</span>
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => toggleHistoryStatus(dateKey, status)} className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${status === 'present' || status === true ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}>
                                                        {status === 'present' || status === true ? '✅ มาเรียน' : '❌ ขาดเรียน'}
                                                    </button>
                                                    <button onClick={() => toggleHistoryStatus(dateKey, 'absent')} className="text-slate-400 hover:text-red-500" title="ลบประวัติวันนี้"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            </div>
                                        )
                                    })
                            ) : (
                                <div className="text-center text-slate-400 py-4">ไม่มีประวัติการเช็คชื่อ</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
export default AdminDashboard;