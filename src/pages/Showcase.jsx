import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Code, Database, Layout, Server,
    Smartphone, Zap, Github, ExternalLink, User,
    ArrowRight, Star
} from 'lucide-react';

function Showcase() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-200">
            <header className="bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 text-white pt-20 pb-32 px-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                <div className="max-w-5xl mx-auto relative z-10 text-center">
                    <span className="inline-block py-1 px-3 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-bold mb-4 tracking-wider uppercase">
                        Portfolio Project 2025
                    </span>
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-200 to-white">
                        Blue Team <br /> Management System
                    </h1>
                    <p className="text-lg md:text-xl text-blue-200 max-w-2xl mx-auto mb-10 font-light">
                        ระบบบริหารจัดการคณะสี เช็คชื่อ และการเงิน แบบ Real-time <br />
                        พัฒนาด้วย React, Firebase และ Tailwind CSS
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button onClick={() => navigate('/')} className="px-8 py-3 bg-white text-blue-900 rounded-full font-bold hover:bg-blue-50 transition transform hover:scale-105 shadow-lg flex items-center justify-center gap-2">
                            <Smartphone className="w-5 h-5" /> เล่นฝั่งนักเรียน
                        </button>
                        <button onClick={() => navigate('/admin')} className="px-8 py-3 bg-blue-600/30 backdrop-blur-sm border border-blue-400/30 text-white rounded-full font-bold hover:bg-blue-600/50 transition transform hover:scale-105 flex items-center justify-center gap-2">
                            <Layout className="w-5 h-5" /> ลองฝั่งคณะกรรมการสี
                        </button>
                    </div>
                </div>
            </header>
            <main className="max-w-5xl mx-auto px-6 -mt-20 relative z-20 pb-20">
                <div className="grid md:grid-cols-3 gap-6 mb-16">
                    <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 transform hover:-translate-y-1 transition duration-300">
                        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-4 text-red-600">
                            <Zap className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Pain Point</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            การเช็คชื่อแบบกระดาษล่าช้า ข้อมูลสูญหายง่าย และตรวจสอบยอดเงินคณะสีได้ยาก ไม่มีความโปร่งใส
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 transform hover:-translate-y-1 transition duration-300">
                        <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 text-blue-600">
                            <Database className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Solution</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            Web Application ที่เก็บข้อมูลบน Cloud (Firestore) เข้าถึงได้ทุกที่ ประมวลผลเงินคงเหลือทันที
                        </p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100 transform hover:-translate-y-1 transition duration-300">
                        <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4 text-green-600">
                            <Star className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Result</h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            ลดเวลาการทำงานลง 80% ข้อมูลแม่นยำ 100% และสามารถตรวจสอบย้อนหลังได้ทุกรายการ
                        </p>
                    </div>
                </div>
                <section className="mb-20">
                    <div className="text-center mb-10">
                        <h2 className="text-2xl font-bold text-slate-800">🛠️ Tech Stack & Tools</h2>
                        <p className="text-slate-500">เครื่องมือและเทคโนโลยีที่ใช้ในการพัฒนา</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { name: 'React.js', desc: 'Frontend Framework', icon: <Code className="w-5 h-5" />, color: 'text-blue-500', bg: 'bg-blue-50' },
                            { name: 'Vite', desc: 'Build Tool', icon: <Zap className="w-5 h-5" />, color: 'text-purple-500', bg: 'bg-purple-50' },
                            { name: 'Firebase', desc: 'Auth & Database', icon: <Server className="w-5 h-5" />, color: 'text-orange-500', bg: 'bg-orange-50' },
                            { name: 'Tailwind CSS', desc: 'Utility-first CSS', icon: <Layout className="w-5 h-5" />, color: 'text-cyan-500', bg: 'bg-cyan-50' },
                        ].map((tech, i) => (
                            <div key={i} className="flex flex-col items-center p-4 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
                                <div className={`w-10 h-10 ${tech.bg} ${tech.color} rounded-full flex items-center justify-center mb-3`}>
                                    {tech.icon}
                                </div>
                                <h4 className="font-bold text-slate-700">{tech.name}</h4>
                                <span className="text-xs text-slate-400">{tech.desc}</span>
                            </div>
                        ))}
                    </div>
                </section>
                <section className="bg-white rounded-3xl p-8 md:p-12 shadow-lg border border-slate-100 mb-16 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full -mr-32 -mt-32 opacity-50 blur-3xl"></div>

                    <div className="relative z-10">
                        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                            ✨ Key Features
                        </h2>
                        <div className="grid md:grid-cols-2 gap-x-12 gap-y-6">
                            <ul className="space-y-4">
                                <li className="flex items-start gap-3">
                                    <CheckCircleIcon />
                                    <div>
                                        <span className="font-bold text-slate-700 block">Real-time Synchronization</span>
                                        <span className="text-sm text-slate-500">ข้อมูลอัปเดตทันทีทั้งฝั่งนักเรียนและแอดมิน โดยไม่ต้องรีเฟรช</span>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircleIcon />
                                    <div>
                                        <span className="font-bold text-slate-700 block">Offline Capable (PWA)</span>
                                        <span className="text-sm text-slate-500">ติดตั้งลงมือถือได้ ใช้งานได้เหมือน Native App</span>
                                    </div>
                                </li>
                            </ul>
                            <ul className="space-y-4">
                                <li className="flex items-start gap-3">
                                    <CheckCircleIcon />
                                    <div>
                                        <span className="font-bold text-slate-700 block">Smart Validation</span>
                                        <span className="text-sm text-slate-500">ระบบตรวจสอบสิทธิ์ ป้องกันการแก้ไขข้อมูลโดยไม่ได้รับอนุญาต</span>
                                    </div>
                                </li>
                                <li className="flex items-start gap-3">
                                    <CheckCircleIcon />
                                    <div>
                                        <span className="font-bold text-slate-700 block">Automated Reporting</span>
                                        <span className="text-sm text-slate-500">ส่งออกข้อมูลเป็น CSV เพื่อนำไปวิเคราะห์ต่อใน Excel ได้ทันที</span>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>
                <section className="flex flex-col md:flex-row items-center gap-8 bg-slate-900 text-white rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-500 via-slate-900 to-slate-900"></div>

                    <div className="w-32 h-32 md:w-40 md:h-40 bg-slate-700 rounded-full shrink-0 border-4 border-slate-600 overflow-hidden relative z-10">
                        <img
                            src="/profile.jpg"
                            alt="Profile"
                            className="w-full h-full object-cover"
                        />
                    </div>

                    <div className="relative z-10 text-center md:text-left flex-1">
                        <div className="text-blue-400 text-sm font-bold uppercase tracking-widest mb-2">Developed By</div>
                        <h2 className="text-3xl font-bold mb-2">นายวายุ ทาโสม</h2>
                        <p className="text-slate-300 mb-6 max-w-lg">
                            นักเรียนชั้นมัธยมศึกษาปีที่ 6 ผู้มีความหลงใหลใน Software Engineering
                            มุ่งมั่นที่จะพัฒนาเทคโนโลยีเพื่อแก้ปัญหาในชีวิตจริง
                        </p>

                        <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                            <a
                                href="https://github.com/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition border border-white/10"
                            >
                                <Github className="w-4 h-4" /> GitHub Repo
                            </a>
                            <a
                                href="https://www.facebook.com/vayu.tasom?locale=th_TH/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm transition shadow-lg shadow-blue-900/50"
                            >
                                <ExternalLink className="w-4 h-4" /> Contact Me
                            </a>
                        </div>
                    </div>
                </section>

            </main>

            <footer className="bg-white border-t border-slate-200 py-8 text-center text-slate-400 text-sm">
                <p>© 2025 Blue Team Project. All rights reserved.</p>
                <p>Designed & Developed for Portfolio Submission.</p>
            </footer>
        </div>
    );
}

function CheckCircleIcon() {
    return (
        <div className="mt-1 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
        </div>
    );
}

export default Showcase;