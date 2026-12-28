import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import Admin, { adminIdentity, initialAudit, initialCategories, initialPrograms, initialUsers, originalPolicy } from './Admin'
import type { AdminUser, AdminWork, Audit } from './Admin'

const icons: Record<string, ReactNode> = {
  cap: <><path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3 3 9 3 12 0v-5m4-2v6"/></>,
  home: <><path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  login: <><path d="M13 4h7v16h-7M3 12h12m-4-4 4 4-4 4"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/></>,
  addUser: <><circle cx="9" cy="8" r="4"/><path d="M2 20v-2a7 5 0 0 1 14 0v2m3-13v6m-3-3h6"/></>,
  menu: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m4-11 3 3-3 3"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  back: <path d="M20 12H5m6-6-6 6 6 6"/>,
  external: <path d="M7 17 17 7M7 7h10v10"/>,
  star: <path d="m12 2 2.8 6.1 6.7 1-4.8 4.7 1.1 6.7-5.8-3.2-5.8 3.2 1.1-6.7-4.8-4.7 6.7-1Z"/>,
  folder: <path d="M3 6h7l2 2h9v11H3z"/>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 5 0 0 1 14 0v2m1-15a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 4v1"/></>,
  layers: <path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/>,
  shield: <><path d="m12 2 8 4v6c0 5-5 8-8 10-3-2-8-5-8-10V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  chart: <><path d="M4 3v17h17M8 15v-3m5 3V8m5 7V5"/></>,
  message: <path d="M3 4h18v13H9l-6 4zm4 5h10m-10 4h7"/>,
  bell: <><path d="M4 17c2-2 3-4 3-8a5 5 0 0 1 10 0c0 4 1 6 3 8zM10 21h4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 6v6l3 2"/></>,
  file: <><path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h6"/></>,
  upload: <path d="M12 17V3m-5 5 5-5 5 5M4 16v5h16v-5"/>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
  send: <path d="m3 4 18 8-18 8 3-8-3-8zm3 8h15"/>,
  code: <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>,
  x: <path d="m6 6 12 12M18 6 6 18"/>,
  pin: <><path d="M19 9c0 5-7 12-7 12S5 14 5 9a7 7 0 1 1 14 0Z"/><circle cx="12" cy="9" r="2"/></>,
  edit: <><path d="m15 5 4 4m-14 10 4-.8L21 6l-3-3L6 15zM4 21h16"/></>,
  key: <path d="M14 6a4.5 4.5 0 1 1 0 8l-7 7H3v-4l7-7a4.5 4.5 0 0 1 4-4Z"/>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13m-8 4v5m4-5v5"/></>,
  download: <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>,
  settings: <path d="M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-5 2v4"/>,
}
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">{icons[name] || icons.file}</svg>
}

const categories = ['IoT & Hardware', 'UI/UX Design', 'Web & Mobile App', 'AI & Data Science', 'Cyber Security']
const team = ['Maitsa Maulida A.', 'Kireina Naira R.', 'Sonnya Galibah S.', 'M. Fazril Budiman', 'Wildan Aldiansyah']
const teamIds = ['211102045', '211102018', '211102031', '211102024', '211102049']
const fertigation = 'Sistem Pemantauan Fertigasi Cerdas Berbasis LoRaWAN & TinyML'
const fertDescription = 'Sistem ini memantau kelembapan media tanam, suhu, dan konduktivitas larutan nutrisi dengan sensor yang terhubung ke ESP32-S3. Paket telemetri dikirim melalui LoRaWAN ke dasbor greenhouse, sementara tugas pembacaan sensor dan pencatatan data dijalankan secara terpisah melalui FreeRTOS.\n\nModel TinyML berjalan di perangkat untuk mengidentifikasi pola kebutuhan air berdasarkan data lingkungan. Operator dapat meninjau rekomendasi interval fertigasi, melihat riwayat pengukuran, dan menggunakan kendali manual ketika koneksi ke gateway terputus.'
export type Project = { id: string; title: string; name: string; category: number; categoryName?:string; author: string; members: string[]; score: number; tech: string[]; desc: string; file: string; previewUrl?: string; year: number; visual: string; link?: string; contribution?: string }
const categoryOf=(p:Project)=>p.categoryName||categories[p.category]
const projectsData: Project[] = [
  { id:'puskesmas', title:'Desain Sistem & Rekam Medis Puskesmas Digital (PuskesmasKu)', name:'PuskesmasKu', category:1, author:'Kelompok 4 (Vireon)', members:team, score:92, tech:['Figma','Design System','SATUSEHAT'], desc:'Rancangan sistem rekam medis digital untuk menyederhanakan pendaftaran, antrean, dan pencatatan pasien di Puskesmas. Solusi dirancang bersama petugas layanan primer dengan perhatian pada aksesibilitas dan interoperabilitas SATUSEHAT.', file:'Studi_Kasus_PuskesmasKu.pdf', year:2026, visual:'medical' },
  { id:'fertigasi', title:fertigation, name:'Fertigasi Cerdas', category:0, author:'Kelompok 4 (Vireon)', members:team, score:94, tech:['ESP32-S3','TinyML','LoRaWAN'], desc:fertDescription, file:'Laporan_Fertigasi_Vireon.pdf', year:2026, visual:'photo' },
  { id:'event', title:'Platform Manajemen Event & Reservasi UMKM Terpadu', name:'RuangTemu', category:2, author:'M. Fazril Budiman (+2 Anggota)', members:[team[3],team[0],team[4]], score:89, tech:['Next.js','Tailwind','PostgreSQL'], desc:'RuangTemu membantu pelaku UMKM mengatur agenda, kapasitas, dan reservasi acara. Peserta dapat menemukan kegiatan lokal dan meninjau informasi pemesanan dalam satu antarmuka.', file:'Dokumentasi_RuangTemu.pdf', year:2026, visual:'event' },
  { id:'buku', title:'Aplikasi Rekomendasi Buku Berbasis Collaborative Filtering', name:'Ruang Baca', category:3, author:'Maitsa Maulida A. (+3 Anggota)', members:team.slice(0,4), score:91, tech:['Python','Scikit-Learn','React'], desc:'Aplikasi yang menyarankan bacaan berdasarkan kemiripan preferensi pembaca. Evaluasi membandingkan ketepatan rekomendasi dengan tolok ukur popularitas dan mengamati pengalaman pembaca baru.', file:'Evaluasi_Rekomendasi_Buku.pdf', year:2025, visual:'book' },
  { id:'keamanan', title:'Analisis Kerentanan Web Menggunakan Automated Pentest Framework', name:'Web Assurance', category:4, author:'Wildan Aldiansyah', members:[team[4]], score:88, tech:['OWASP','Python','Docker'], desc:'Kajian defensif untuk merangkum temuan keamanan aplikasi, memprioritaskan perbaikan, dan mendokumentasikan verifikasi kontrol. Portofolio ini hanya menampilkan ringkasan mitigasi dan tidak memuat langkah eksploitasi.', file:'Ringkasan_Mitigasi_Web.pdf', year:2025, visual:'security' },
  { id:'hidroponik', title:'Sistem IoT Cerdas untuk Monitoring Hidroponik Perkotaan', name:'UrbanGrow', category:0, author:'Sonnya Galibah S. (+3 Anggota)', members:[team[2],team[1],team[3],team[4]], score:94, tech:['Arduino','MQTT','Flutter'], desc:'UrbanGrow menampilkan pH, suhu, dan tinggi air dari kebun hidroponik perkotaan. Sistem memberi peringatan ketika pengukuran melewati rentang yang ditetapkan pengelola.', file:'Laporan_UrbanGrow.pdf', year:2025, visual:'garden' },
  { id:'transport', title:'Redesain Pengalaman Pengguna Aplikasi Transportasi Kampus', name:'KampusGo', category:1, author:'Kireina Naira R. (+2 Anggota)', members:[team[1],team[0],team[2]], score:90, tech:['Figma','Prototyping','Maze'], desc:'Redesain layanan antar-jemput kampus dengan fokus pada pencarian halte, pelacakan jadwal, dan informasi aksesibilitas untuk mahasiswa.', file:'Studi_Kasus_KampusGo.pdf', year:2024, visual:'transit' },
  { id:'energi', title:'Visualisasi Konsumsi Energi Gedung Fakultas', name:'Energi Kita', category:3, author:'Sonnya Galibah S.', members:[team[2]], score:87, tech:['Python','Pandas','React'], desc:'Dasbor yang membandingkan tren konsumsi listrik mingguan dan membantu pengelola mengenali periode dengan penggunaan tertinggi.', file:'Analisis_Energi.pdf', year:2025, visual:'energy' },
  { id:'mobile', title:'Aplikasi Mobile Informasi Layanan Kampus', name:'Sapaku', category:2, author:'Kelompok 4 (Vireon)', members:team, score:86, tech:['Flutter','Figma','Dart'], desc:'Aplikasi seluler yang menyatukan informasi jadwal, kontak layanan, dan pengumuman fakultas untuk mahasiswa baru.', file:'Dokumentasi_Sapaku.pdf', year:2024, visual:'mobile' },
]
const card = 'rounded-2xl border border-line bg-white shadow-card'
export const field = 'min-h-11 w-full rounded-xl border border-[#cbdcd2] bg-white px-3.5 py-2.5 text-ink placeholder:text-muted transition focus:border-forest'
const focus = 'focus-visible:outline-forest'
const wait = (time: number) => new Promise<void>(res => window.setTimeout(res, time))
export const initials = (name: string) => name.split(' ').slice(0,2).map(x => x[0]).join('')
const short = (text: string, length: number) => text.length > length ? `${text.slice(0,length).trimEnd()}…` : text
const lecturer = 'Prof. Dr. Ir. Ahmad Sudirman, M.T.'
const nip = '197804122003121002'
export function Button({ children, onClick, icon, after, tone = 'green', type = 'button', disabled = false, className = '' }: { children: ReactNode; onClick?: () => void; icon?: string; after?: string; tone?: 'green'|'white'|'quiet'|'mint'; type?: 'button'|'submit'; disabled?: boolean; className?: string }) {
  const tones = { green:'bg-forest text-white hover:bg-[#03542c]', white:'bg-white border border-line text-ink hover:bg-canvas', quiet:'text-forest hover:bg-mint', mint:'bg-mint text-forest hover:bg-[#ccefdc]' }
  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-65 ${focus} ${tones[tone]} ${className}`}>{icon && <Icon name={icon} size={16}/>} {children} {after && <Icon name={after} size={17}/>}</button>
}
export function Badge({ children, color = 'green' }: { children: ReactNode; color?: 'green'|'amber'|'violet'|'blue'|'gray' }) {
  const tones = { green:'bg-mint text-forest', amber:'bg-[#fff1d6] text-[#80520b]', violet:'bg-[#eee8ff] text-[#573599]', blue:'bg-[#e2efff] text-[#23548a]', gray:'bg-[#edf3ef] text-[#43584d]' }
  return <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${tones[color]}`}>{children}</span>
}
export function Avatar({ name, large = false }: { name: string; large?: boolean }) {
  return <span className={`inline-grid shrink-0 place-items-center rounded-full bg-mint font-bold text-forest ${large ? 'size-16 text-xl' : 'size-9 text-sm'}`}>{name}</span>
}
export function Panel({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return <section className={`${card} p-5 sm:p-6 ${className}`}>{title && <h2 className="mb-4 text-lg font-extrabold">{title}</h2>}{children}</section>
}
export function Heading({ tag, title, desc, action }: { tag: string; title: string; desc?: string; action?: ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-forest"><span className="size-2 rounded-full bg-forest"/>{tag}</div><h1 className="text-[clamp(1.65rem,3.4vw,2.45rem)] leading-tight font-extrabold tracking-tight">{title}</h1>{desc && <p className="mt-2 max-w-2xl leading-relaxed text-muted">{desc}</p>}</div>{action}</div>
}
type Stat = [string, string | number, string, string?]
export function Stats({ items }: { items: Stat[] }) {
  return <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 ${items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>{items.map(([icon,value,label,caption]) => <div key={label} className={`${card} flex min-h-22 items-center gap-3.5 px-4 py-3 md:px-5`}><span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e6f6ed] text-forest"><Icon name={icon} size={21}/></span><div><div className="font-display text-[1.45rem] leading-tight font-extrabold tracking-tight">{value}</div><p className="mt-0.5 font-medium text-muted">{label}</p>{caption && <p className="text-sm text-muted">{caption}</p>}</div></div>)}</div>
}
export function Tabs({ items, value, change }: { items: string[]; value: string; change: (value:string)=>void }) {
  return <div className="flex flex-wrap items-center gap-2">{items.map(item => <button key={item} type="button" aria-pressed={item===value} onClick={()=>change(item)} className={`min-h-11 rounded-full border px-3.5 font-semibold transition ${item===value ? 'border-forest bg-forest text-white' : 'border-line bg-white text-muted hover:bg-mint hover:text-forest'}`}>{item}</button>)}</div>
}
export function Search({ value, change, placeholder = 'Cari judul, kategori, atau teknologi…', label='Cari karya', submit, hero = false }: { value:string; change:(x:string)=>void; placeholder?:string; label?:string; submit?:()=>void; hero?:boolean }) {
  return <form role="search" onSubmit={e=>{e.preventDefault(); submit?.()}} className={`flex min-h-12 min-w-0 items-center gap-2 rounded-xl border border-line bg-white p-1 pl-3 text-muted ${hero ? 'max-w-[500px]' : 'w-full'}`}><Icon name="search" size={19}/><input aria-label={label} className="min-h-11 min-w-0 flex-1 rounded-md px-1 text-ink placeholder:text-muted" placeholder={placeholder} value={value} onChange={e=>change(e.target.value)}/>{submit && <Button type="submit" className="px-3 sm:px-4">Cari Karya</Button>}</form>
}
function Preview({ project, compact = false }: { project: Project; compact?: boolean }) {
  const [failed,setFailed] = useState(false)
  const themes: Record<string,[string,string,string,string]> = {
    event:['#e6e5fe','#493c94','#8e74ed','EVENT OPERATIONS'], book:['#e7efff','#21497f','#5f8df0','DISCOVERY STUDIO'], security:['#dceae6','#153e38','#39ad87','SECURITY OVERVIEW'], garden:['#e0f2dc','#245c44','#73aa58','GROWING STATION'], transit:['#ffead9','#7a431f','#ef9959','CAMPUS MOBILITY'], energy:['#fbefd4','#644712','#d6a544','ENERGY MONITOR'], mobile:['#e7eaff','#354277','#8399fa','UNIVERSITY SERVICES']
  }
  const [bg,dark,accent,label] = themes[project.visual] || ['#dcefe7','#105740','#27aa7e','CLINICAL WORKSPACE']
  if(project.previewUrl && !failed) return <div className="relative h-full min-h-0 bg-canvas"><img className="size-full object-cover" src={project.previewUrl} alt={`Pratinjau ${project.name}`} onError={()=>setFailed(true)}/></div>
  if(project.visual==='photo'&&!failed) return <div className="relative h-full min-h-0 bg-[#25483c]"><img className="size-full object-cover" src="/fertigasi.png" alt="Perangkat sensor fertigasi di rumah tanam" onError={()=>setFailed(true)}/></div>
  return <svg role="img" aria-label={`Pratinjau ${project.name}${failed ? ' (ilustrasi pengganti)' : ''}`} viewBox={`0 0 560 ${compact ? 280 : 320}`} preserveAspectRatio="xMidYMid slice" className="size-full" style={{background:bg}}>
    <rect width="560" height="320" fill={bg}/><circle cx="515" cy="27" r="112" fill={accent} opacity=".08"/><circle cx="60" cy="300" r="120" fill={accent} opacity=".12"/><path d="M0 256 560 68M0 270 560 82M0 284 560 96M0 298 560 110" stroke={accent} strokeOpacity=".13"/>
    <rect x="76" y="33" width="408" height="245" rx="13" fill={dark} opacity=".15" transform="translate(4 8)"/><rect x="76" y="33" width="408" height="245" rx="13" fill="#fff"/>
    <path d="M89 33h79v245H89a13 13 0 0 1-13-13V46a13 13 0 0 1 13-13" fill={dark}/>
    <rect x="87" y="48" width="12" height="12" rx="3" fill={accent}/><text x="104" y="58" fill="white" fontSize="8" fontWeight="700">{project.name}</text>
    {['Overview','Aktivitas','Laporan','Pengaturan'].map((x,i)=><g key={x} transform={`translate(87 ${81+i*21})`}><rect x="-3" y="-10" width="73" height="17" rx="4" fill={i===0 ? '#ffffff24':'none'}/><rect width="6" height="5" y="-3" rx="1" fill="#ffffffb0"/><text x="11" y="2" fill="white" fontSize="7">{x}</text></g>)}
    <text x="183" y="54" fontSize="7" letterSpacing="1.1" fill={dark} fontWeight="700">{label}</text>
    <text x="183" y="76" fontSize="15" fill={dark} fontWeight="800">{project.visual==='medical' ? 'Welcome back, Dr. Adinda!' : `${project.name} Dashboard`}</text>
    {(project.visual==='medical' ? [['148','Total Pasien'],['12','Antrean'],['34','Kunjungan'],['78%','Kapasitas']] : [['128','Aktivitas'],['24','Hari ini'],['86%','Performa'],['12','Laporan']]).map(([v,k],i)=><g key={k} transform={`translate(${183+i*73} 91)`}><rect width="66" height="45" rx="5" fill={bg}/><text x="7" y="21" fontSize="14" fontWeight="800" fill={dark}>{v}</text><text x="7" y="34" fontSize="7" fill={dark}>{k}</text></g>)}
    <rect x="183" y="149" width="187" height="107" rx="6" fill="#fff" stroke={bg}/><text x="193" y="166" fontSize="8" fontWeight="700" fill={dark}>Ringkasan Aktivitas</text><path d="M195 186h160m-160 14h160m-160 14h160m-160 14h160" stroke={bg}/>
    <path d="m195 222 23-11 24 6 23-25 26 6 24-15 22 5 18-15" stroke={accent} strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round"/>
    <rect x="380" y="149" width="88" height="107" rx="6" fill={bg}/><text x="390" y="166" fontSize="8" fontWeight="700" fill={dark}>Statistik</text><circle cx="424" cy="204" r="20" fill="none" stroke="white" strokeWidth="7"/><circle cx="424" cy="204" r="20" fill="none" stroke={accent} strokeWidth="7" strokeDasharray="85 130" transform="rotate(-90 424 204)"/><text x="414" y="207" fill={dark} fontSize="9" fontWeight="700">{project.visual==='medical' ? '78%' : '86%'}</text>
  </svg>
}
function ProjectCard({ p, open, note, review }: { p: Project; open:()=>void; note?:()=>void; review?:boolean }) {
  return <article className={`${card} group flex h-full min-w-0 flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg`}>
    <button onClick={open} aria-label={`Lihat ${p.title}`} className="relative aspect-[2.15] w-full overflow-hidden text-left"><Preview project={p} compact/><span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-forest shadow"><Icon name="shield" size={13}/>{p.score}/100</span></button>
    <div className="flex flex-1 flex-col px-4 pt-4 pb-2 sm:px-5"><div className="mb-2 flex flex-wrap items-center gap-2"><Badge color={(['green','green','violet','blue','gray'] as const)[p.category]}>{categoryOf(p)}</Badge><span className="text-xs font-semibold text-muted">{p.year}</span></div><h3 className="text-[1rem] leading-snug font-extrabold"><button onClick={open} className="min-h-11 w-full rounded text-left hover:text-forest">{p.title}</button></h3><p className="mt-1 flex items-start gap-2 text-muted"><Icon name="users" size={16}/>{p.author}</p><div className="mt-3 mb-2 flex flex-wrap gap-1.5">{p.tech.slice(0,3).map(t=><Badge key={t} color="gray">{t}</Badge>)}</div><div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 border-t border-line"><button onClick={open} className="inline-flex min-h-11 items-center gap-2 rounded font-bold text-forest hover:underline">{review ? 'Periksa & Kurasi' : 'Lihat Detail Karya'} <Icon name="arrow" size={16}/></button>{note && <button onClick={note} className="min-h-11 rounded font-semibold text-muted hover:text-forest hover:underline">Catatan</button>}</div></div>
  </article>
}

type Role = 'Umum'|'Dosen'|'Mahasiswa'|'Admin'
type PortalRole = Exclude<Role,'Umum'>
type Route = {role:Role; page:string; id?:string}
const navItems: Record<Role, [string,string,string][]> = {
  Umum:[['home','Beranda','home'],['gallery','Galeri Karya','grid'],['about','Tentang Platform','info'],['login','Masuk','login'],['register','Daftar','addUser']],
  Dosen:[['home','Beranda','home'],['verification','Verifikasi','shield'],['archive','Arsip Karya','folder'],['accreditation','Akreditasi','chart'],['messages','Pesan','message'],['notifications','Notifikasi','bell'],['profile','Profil Saya','user']],
  Mahasiswa:[['home','Beranda','home'],['portfolio','Portofolio Saya','folder'],['add','Tambah Karya','plus'],['status','Status Verifikasi','shield'],['messages','Pesan','message'],['notifications','Notifikasi','bell'],['profile','Profil Saya','user']],
  Admin:[['home','Beranda','home'],['admin-users','Kelola Pengguna','users'],['admin-works','Kelola Karya','folder'],['admin-catalog','Kategori & Prodi','layers'],['admin-reports','Laporan & Ekspor','chart'],['admin-log','Log Aktivitas','clock'],['admin-settings','Pengaturan Sistem','settings'],['profile','Profil Saya','user']],
}
const extraPages:Record<Role,string[]>={Umum:['forgot','detail'],Dosen:['detail','review','approved','notes','edit-profile'],Mahasiswa:['detail','edit-profile'],Admin:['detail']}
const loginRoute:Route={role:'Umum',page:'login'}
const routeHash=({role,page,id}:Route)=>`#/${role.toLowerCase()}/${page}${id?`/${id}`:''}`
function allowedRoute(route:Route, session:PortalRole|null):Route {
  if(route.role!=='Umum'&&route.role!==session)return session?{role:session,page:'home'}:loginRoute
  return navItems[route.role].some(([page])=>page===route.page)||extraPages[route.role].includes(route.page)?route:{role:route.role,page:'home'}
}
function getRoute(): Route {
  const [role,page,id] = window.location.hash.replace(/^#\/?/,'').split('/')
  const r = (Object.keys(navItems) as Role[]).find(x=>x.toLowerCase()===role) || 'Umum'
  return {role:r,page:page||'home',id:id||undefined}
}
function Sidebar({ route, expanded, toggle, navigate, logout, pending, archives, unread, users, works, adminName, userName }: {route:Route; expanded:boolean; toggle:()=>void; navigate:(r:Route)=>void;logout:()=>void; pending:number; archives:number; unread:number;users:number;works:number;adminName:string;userName:string}) {
  const displayName = route.role==='Admin'?adminName:route.role==='Umum'?'Pengunjung':userName
  const avatarText = route.role==='Admin'?'AD':route.role==='Umum'?'U':initials(userName)
  return <aside aria-label="Bilah navigasi" className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-line bg-white transition-all duration-500 ease-in-out ${expanded ? 'w-[260px] delay-75 shadow-xl md:shadow-none' : 'w-[68px]'}`}>
    <div className="flex min-h-[82px] items-center px-3">
      <button type="button" title={expanded ? 'Tutup navigasi' : 'Buka navigasi'} aria-label={expanded ? 'Tutup navigasi' : 'Buka navigasi'} aria-expanded={expanded} aria-controls="role-nav" onClick={toggle} className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-forest text-white hover:bg-[#03542c]"><Icon name="cap" size={25}/></button>
      {expanded && <div className="ml-2.5 min-w-0 animate-appear [animation-delay:150ms]"><div className="font-display text-base font-extrabold">SkillShowcase</div><div className="text-xs font-bold tracking-wider text-forest">FTI UNSAP</div></div>}
    </div>
    <div id="role-nav" className="min-h-0 flex-1 overflow-x-visible overflow-y-auto px-2 sm:px-2.5">
      <nav aria-label={`Menu ${route.role}`} className="space-y-1.5">
        {navItems[route.role].map(([page,label,icon])=>{
          const active=route.page===page||(route.role==='Admin'&&route.page==='detail'&&page==='admin-works')
          const count=page==='admin-users'?users:page==='admin-works'?works:page==='verification'?pending:page==='archive'?archives:page==='messages'?unread:undefined
          return <button key={page} title={!expanded?label:undefined} aria-label={count===undefined?label:`${label} (${count})`} aria-current={active?'page':undefined} onClick={()=>navigate({role:route.role,page})} className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-semibold ${active?'bg-mint text-forest':'text-muted hover:bg-canvas hover:text-forest'}`}><Icon name={icon}/>{expanded&&<span className="flex min-w-0 flex-1 animate-appear items-center justify-between gap-1 [animation-delay:150ms]">{label}{count!==undefined&&(count>0||page.startsWith('admin-'))&&<Badge>{count}</Badge>}</span>}</button>
        })}
      </nav>
      <div className="my-4 border-t border-line"/>
      <button title={expanded ? 'Ciutkan sidebar' : 'Perluas sidebar'} aria-label={expanded ? 'Ciutkan sidebar' : 'Perluas sidebar'} aria-expanded={expanded} onClick={toggle} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-semibold text-muted hover:bg-canvas"><Icon name="menu"/>{expanded && <span className="animate-appear [animation-delay:150ms]">Ciutkan sidebar</span>}</button>
    </div>
    <div className="border-t border-line p-3"><button aria-label={route.role==='Umum'?'Masuk ke portal':'Profil saya'} title={route.role==='Umum'?'Masuk ke portal':'Profil saya'} onClick={()=>navigate({role:route.role,page:route.role==='Umum'?'login':'profile'})} className="flex min-h-11 w-full items-center gap-3 rounded-xl pl-1 text-left hover:bg-canvas"><Avatar name={avatarText}/>{expanded && <span className="min-w-0 animate-appear break-words [animation-delay:150ms]"><strong className="block">{displayName}</strong><span className="text-sm text-muted">{route.role==='Admin'?'Super Administrator':route.role}</span></span>}</button>{route.role!=='Umum'&&<button type="button" aria-label="Keluar" title="Keluar" onClick={logout} className="mt-1 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left font-semibold text-muted hover:bg-canvas hover:text-forest"><Icon name="login" size={19}/>{expanded&&'Keluar'}</button>}</div>
  </aside>
}

export type Go = (page:string,id?:string)=>void
function PublicHome({ projects, go, search, searchSet, filter, filterSet, students, validators, catalog }: {projects:Project[];go:Go;search:string;searchSet:(s:string)=>void;filter:string;filterSet:(s:string)=>void;students:number;validators:number;catalog:string[]}) {
  const featured = projects.find(p=>p.id==='fertigasi')||projects[0]
  const shown = projects.filter(p=>matches(p,search,filter)).slice(0,6)
  return <>
    <div className="mb-4 flex min-h-9 items-center gap-2.5 font-semibold tracking-tight text-ink"><span className="grid size-8 place-items-center rounded-lg bg-mint text-forest"><Icon name="cap" size={19}/></span><span>SkillShowcase</span><span className="mx-0.5 h-4 w-px bg-[#cbdcd2]"/><span className="text-muted">FTI UNSAP</span></div>
    <section className="relative isolate grid overflow-hidden rounded-[24px] bg-[#073c2b] p-5 text-white sm:p-8 lg:grid-cols-[1.16fr_1fr] lg:items-center lg:gap-8 lg:px-9 lg:py-8 xl:gap-14 xl:px-10">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_88%_10%,#15734e_0%,transparent_65%),radial-gradient(circle,#8bdfb450_1px,transparent_1px)] [background-size:auto,22px_22px]"/>
      <div className="relative">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#91e5ba60] bg-[#144d39] px-3 py-1.5 text-xs font-bold tracking-[.12em] text-[#ccffe4]"><span className="size-1.5 rounded-full bg-[#83e7ad]"/> PORTAL AKADEMIK & PORTOFOLIO</span>
        <h1 className="max-w-[620px] text-[clamp(1.65rem,3.55vw,3.3rem)] leading-[1.12] font-extrabold tracking-[-.042em]">Etalase Inovasi Digital &amp; Karya Akademik <span className="text-[#9af0bc]">Mahasiswa FTI.</span></h1>
        <p className="mt-3 mb-5 max-w-md leading-relaxed text-[#e0f1e8]">Jelajahi karya terbaik mahasiswa Fakultas Teknologi Informasi Universitas Sebelas April, terkurasi dan tervalidasi.</p>
        <Search value={search} change={searchSet} submit={()=>go('gallery')} hero placeholder="Cari karya, teknologi, atau tim…"/>
        <div className="mt-2 flex flex-wrap items-center gap-x-2"><span className="font-medium text-[#e0f1e8]">Populer:</span>{['IoT','UI/UX','TinyML','Web App'].map(t=><button key={t} onClick={()=>{searchSet(t==='Web App'?'Web & Mobile App':t);filterSet('Semua');go('gallery')}} className="min-h-11 rounded-lg text-sm font-semibold text-[#dcf9e8]"><span className="rounded-full border border-[#a3e5c252] bg-[#164f3a] px-2.5 py-1 hover:bg-forest">{t}</span></button>)}</div>
      </div>
      {featured&&<button onClick={()=>go('detail',featured.id)} className="group relative mt-4 block min-h-[244px] w-full overflow-hidden rounded-2xl border border-white/30 bg-[#194533] text-left focus-visible:outline-white lg:mt-0 lg:h-full lg:max-h-[285px]">
        <div className="absolute inset-0"><Preview project={featured}/></div><div className="absolute inset-0 bg-linear-to-t from-[#042619] via-[#04261970] to-transparent"/>
        <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#e4f8ec] px-3 py-1.5 text-xs font-extrabold text-forest"><Icon name="star" size={14}/> KARYA UNGGULAN</span>
        <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 sm:right-5 sm:bottom-5 sm:left-5"><div><div className="mb-1 text-xs font-bold tracking-wider text-[#b1f4cd]">{categoryOf(featured).toUpperCase()} · {featured.year}</div><h2 className="max-w-sm text-lg leading-snug font-extrabold sm:text-[1.35rem]">{featured.id==='fertigasi'?'Sistem Pemantauan Fertigasi Cerdas':featured.title}</h2><p className="mt-1 text-[#e3f5eb]">{featured.author}</p></div><span className="grid size-10 shrink-0 place-items-center rounded-full border border-white/55 bg-[#164431] transition group-hover:bg-forest"><Icon name="external" size={19}/></span></div>
      </button>}
    </section>
    <div className="mt-5"><Stats items={[[ 'folder',projects.length,'Karya Terpublikasi'],['users',students,'Mahasiswa Kontributor'],['layers',catalog.length,'Kategori Karya'],['shield',validators,'Dosen Validator']]}/></div>
    <section className="mt-8"><div className="mb-4 flex flex-wrap items-end justify-between gap-2"><div><div className="mb-1 flex items-center gap-2 text-xs font-bold tracking-[.15em] text-forest"><span className="h-px w-5 bg-forest"/> PORTOFOLIO MAHASISWA</div><h2 className="text-2xl font-extrabold tracking-tight sm:text-[1.85rem]">Jelajahi Karya Mahasiswa</h2><p className="mt-1 text-muted">Temukan karya terkurasi lintas bidang dari mahasiswa FTI UNSAP.</p></div><Button tone="white" after="arrow" onClick={()=>go('gallery')}>Lihat Semua Karya</Button></div>
      <div className="mb-4"><Tabs items={['Semua',...catalog]} value={filter} change={filterSet}/></div><ProjectGrid projects={shown} open={p=>go('detail',p.id)}/>
    </section>
  </>
}
function matches(p:Project,search:string,filter:string) {
  return (filter==='Semua'||categoryOf(p)===filter) && `${p.title} ${p.author} ${categoryOf(p)} ${p.tech.join(' ')} ${p.name}`.toLowerCase().includes(search.trim().toLowerCase())
}
function ProjectGrid({ projects, open, note }: { projects:Project[]; open:(p:Project)=>void; note?:(p:Project)=>void }) {
  return projects.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{projects.map(p=><ProjectCard key={p.id} p={p} open={()=>open(p)} note={note?()=>note(p):undefined}/>)}</div> : <Panel><p className="text-muted">Tidak ada karya yang cocok. Ubah kata kunci atau pilih kategori lain.</p></Panel>
}
function Gallery({ projects, go, search, searchSet, filter, filterSet, archive, catalog }: {projects:Project[];go:Go;search:string;searchSet:(s:string)=>void;filter:string;filterSet:(s:string)=>void;archive:boolean;catalog:string[]}) {
  const [year,setYear]=useState('Semua tahun')
  const [page,setPage]=useState(1)
  const title = archive?'Arsip Karya':'Galeri Karya'
  const labels = ['Semua',...catalog]
  const label = (s:string)=>archive?s:`${s} (${s==='Semua'?projects.length:projects.filter(p=>categoryOf(p)===s).length})`
  const shown=projects.filter(p=>matches(p,search,filter)&&(year==='Semua tahun'||p.year===Number(year)))
  const size=archive?6:9
  const pages=Math.max(1,Math.ceil(shown.length/size))
  const current=Math.min(page,pages)
  return <><Heading tag={archive?'RUANG KERJA DOSEN':'KOLEKSI FTI UNSAP'} title={title} desc={archive?`${projects.length} karya dalam arsip. Buka detail dan catatan kurasi masing-masing karya.`:'Temukan karya akademik dari mahasiswa FTI Universitas Sebelas April.'}/>
    <Panel className="mb-5"><div className="mb-4 flex flex-wrap gap-3"><div className="min-w-36 flex-1"><Search value={search} change={s=>{searchSet(s);setPage(1)}}/></div><select aria-label="Filter tahun" className={`${field} w-auto`} value={year} onChange={e=>{setYear(e.target.value);setPage(1)}}>{['Semua tahun',...Array.from(new Set(projects.map(p=>String(p.year))))].map(y=><option key={y}>{y}</option>)}</select></div><Tabs items={labels.map(label)} value={label(filter)} change={v=>{filterSet(labels.find(x=>label(x)===v)||'Semua');setPage(1)}}/></Panel>
    <p className="mb-3 font-semibold text-muted">{shown.length} karya {archive?'dalam arsip':'terpublikasi'}</p><ProjectGrid projects={shown.slice((current-1)*size,current*size)} open={p=>go('detail',p.id)} note={archive ? p=>go('notes',p.id) : undefined}/>
    {pages>1&&<div className="mt-5 flex flex-wrap items-center justify-center gap-3"><Button tone="white" disabled={current<=1} onClick={()=>setPage(current-1)} icon="back">Sebelumnya</Button><span className="font-semibold text-forest">Halaman {current} dari {pages}</span><Button tone="white" disabled={current>=pages} onClick={()=>setPage(current+1)} after="arrow">Berikutnya</Button></div>}
  </>
}
const process = [['upload','Unggah','Mahasiswa mengirim karya beserta bukti pendukung.'],['search','Tinjauan','Dosen meninjau kontribusi dan hasil karya.'],['shield','Validasi & Penerbitan Bukti','Luaran yang lolos menerima kode registrasi LPPM.'],['external','Publikasi','Karya terpilih ditampilkan untuk publik.']]
function About({go}:{go:Go}) {
  return <><Heading tag="SKILLSHOWCASE · FTI UNSAP" title="Tentang Platform" desc="Ruang temu untuk inovasi mahasiswa, kurasi dosen, dan dokumentasi bukti akademik."/><section className="mb-6 rounded-2xl bg-[#073e2d] p-6 text-white sm:p-9"><Badge>ETALASE AKADEMIK</Badge><h2 className="mt-3 max-w-2xl text-3xl font-extrabold">Dari ruang kelas, menjadi karya yang bisa dibanggakan.</h2><p className="mt-3 max-w-xl text-[#ddf7ea]">SkillShowcase mendokumentasikan perjalanan proyek akademik dari pengajuan awal hingga siap dipamerkan dan dijadikan bukti capaian pembelajaran.</p></section><Panel title="Alur Publikasi Karya"><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{process.map(([icon,title,desc],i)=><div key={title} className="rounded-xl bg-canvas p-4"><span className="mb-3 flex items-center gap-2 font-bold text-forest"><Icon name={icon}/> {String(i+1).padStart(2,'0')}</span><h3 className="font-extrabold">{title}</h3><p className="mt-1 text-muted">{desc}</p></div>)}</div></Panel><div className="my-6 grid gap-4 lg:grid-cols-3">{[['users','Mahasiswa','Bangun portofolio dan dapatkan masukan terarah.'],['shield','Dosen','Kurasi karya dan dokumentasikan pencapaian CPL.'],['grid','Publik','Temukan karya, tim, dan ide dari kampus.']].map(([icon,title,desc])=><Panel key={title}><div className="mb-2 text-forest"><Icon name={icon}/></div><h3 className="font-extrabold">{title}</h3><p className="mt-1 text-muted">{desc}</p></Panel>)}</div><section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-forest p-6 text-white"><h2 className="text-xl font-extrabold">Kenali karya mahasiswa FTI UNSAP.</h2><Button tone="white" onClick={()=>go('gallery')} after="arrow">Jelajahi Galeri</Button></section></>
}

export type Values = Record<string,string>
export type FieldSpec = { key:string; label:string; sample:string; type?:'password'|'email'|'textarea'|'select'|'check'|'upload'; options?:string[]; placeholder?:string }
export type Run = (time:number,message:string,action?:()=>void)=>void
export function AutoForm({ fields, initial = {}, quickFill, children, onSubmit }: { fields:FieldSpec[]; initial?:Values; quickFill?:(values:Values,fill:(values:Values)=>void)=>ReactNode; children:(values:Values)=>ReactNode; onSubmit:(values:Values,submitter?:string)=>void }) {
  const [values,setValues]=useState<Values>(initial)
  const [eyes,setEyes]=useState<Record<string,boolean>>({})
  const [previews,setPreviews]=useState<Record<string,string>>({})
  const set=(k:string,v:string)=>setValues(old=>({...old,[k]:v}))
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const button=(e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null
    onSubmit(values,button?.value)
  }
  return <form onSubmit={submit} className="space-y-4">{quickFill?.(values,next=>{
    setValues(o=>({...o,...next}))
  })}{fields.map(f=>{
    const props={ id:`form-${f.key}`, value:values[f.key]||'', onChange:(e:{target:{value:string}})=>set(f.key,e.target.value), placeholder:f.placeholder||`Masukkan ${f.label.toLowerCase()}` }
    if(f.type==='check') return <label key={f.key} className="flex min-h-11 cursor-pointer items-center gap-3 font-medium"><input type="checkbox" className="size-5 accent-forest" checked={!!values[f.key]} onChange={e=>set(f.key,e.target.checked?'yes':'')}/>{f.label}</label>
    return <div key={f.key}><label htmlFor={props.id} className="mb-1.5 block font-semibold">{f.label}</label>
      {f.type==='textarea' ? <textarea {...props} rows={f.key==='desc'?5:3} className={field}/>
      :f.type==='select' ? <select {...props} className={field}><option value="">{f.placeholder||`Pilih ${f.label.toLowerCase()}`}</option>{f.options?.map(o=><option key={o}>{o}</option>)}</select>
      :f.type==='upload' ? <label htmlFor={props.id} className={`${field} flex min-h-23 cursor-pointer items-center justify-center gap-3 border-dashed bg-canvas p-4 text-left text-forest`}><input id={props.id} type="file" accept="image/*,.pdf" className="hidden" onChange={e=>{const file=e.target.files?.[0];if(file){const url=file.type.startsWith('image/')?URL.createObjectURL(file):'';set(f.key,file.name);set(`${f.key}Preview`,url);setPreviews(o=>({...o,[f.key]:url}))}}}/>{values[f.key]?(previews[f.key]||values[`${f.key}Preview`] ? <span className="h-12 w-16 overflow-hidden rounded-lg"><img src={previews[f.key]||values[`${f.key}Preview`]} alt={values[f.key]} className="size-full object-cover"/></span>:<Icon name="file"/>):<Icon name="upload"/>}<span>{values[f.key]||'Klik untuk memilih berkas gambar / PDF'}<span className="block text-muted">{values[f.key]?'Berkas dipilih':'Format Gambar / PDF'}</span></span></label>
      :<div className="relative"><input {...props} className={`${field} ${f.type==='password'?'pr-12':''}`} type={f.type==='password'&&!eyes[f.key]?'password':f.type==='email'?'email':'text'} autoComplete="off"/>{f.type==='password'&&<button type="button" aria-label={eyes[f.key]?'Sembunyikan kata sandi':'Tampilkan kata sandi'} aria-pressed={!!eyes[f.key]} onClick={()=>setEyes(o=>({...o,[f.key]:!o[f.key]}))} className="absolute top-0 right-0 grid size-11 place-items-center rounded-xl text-muted"><Icon name="eye" size={19}/></button>}</div>}
    </div>
  })}{children(values)}</form>
}
const email:FieldSpec={key:'email',label:'Email',sample:'ahmad.sudirman@unsap.ac.id',type:'email',placeholder:'nama@email.com'}
const pass:FieldSpec={key:'password',label:'Kata sandi',sample:'UnsapDemo26!',type:'password',placeholder:'Masukkan kata sandi'}
const quickAccounts:Record<PortalRole,string>={Mahasiswa:'maitsa@student.unsap.ac.id',Dosen:email.sample,Admin:adminIdentity.email}
const registerFields:FieldSpec[]=[
  {key:'name',label:'Nama lengkap',sample:team[0]},
  {...email,sample:'maitsa.maulida@student.unsap.ac.id',placeholder:'nama@email.com'},
  {key:'nim',label:'NIM (12 digit)',sample:'260660121001',placeholder:'Contoh: 260660121001'},
  {key:'program',label:'Program studi',sample:'S1 Informatika',type:'select',options:['S1 Informatika','S1 Sistem Informasi']},
  pass,{...pass,key:'confirm',label:'Konfirmasi kata sandi'},
  {key:'agree',label:'Saya menyetujui Syarat & Ketentuan.',sample:'yes',type:'check'}
]
function Auth({page,go,run,login,notify,programs,registerUser,loginRole}:{page:string;go:Go;run:Run;login:(role:PortalRole,userEmail:string)=>void;notify:(s:string)=>void;programs:string[];registerUser:(v:Values)=>string;loginRole:(email:string,password:string)=>PortalRole|null}) {
  const [done,setDone]=useState('')
  const register=page==='register', forgot=page==='forgot'
  const fields=register?registerFields.map(f=>f.key==='program'?{...f,options:programs,sample:programs[0]||''}:f):forgot?[email]:[email,pass,{key:'remember',label:'Ingat saya',sample:'yes',type:'check' as const}]
  const title=register?'Buat Akun Baru':forgot?'Lupa Kata Sandi?':'Selamat Datang Kembali'
  return <div className="grid min-h-[calc(100dvh-48px)] place-items-center py-5"><div className={`${card} w-full p-5 sm:p-8 ${register?'max-w-[460px]':'max-w-[440px]'}`}>
    <div className="mb-5 text-center"><div className="mx-auto mb-2 grid size-12 place-items-center rounded-xl bg-forest text-white"><Icon name="cap" size={27}/></div><p className="font-display text-base font-extrabold text-forest">SkillShowcase</p>{register && <div className="mt-3"><Badge>✓ Pendaftaran Akun Mahasiswa</Badge></div>}<h1 className="mt-3 text-2xl font-extrabold">{title}</h1><p className="mt-2 leading-relaxed text-muted">{register?'Lengkapi data Anda untuk mendaftar sebagai mahasiswa.':forgot?'Masukkan alamat email aktif Anda untuk pemulihan kata sandi.':'Masukkan email dan kata sandi akun Anda untuk masuk.'}</p></div>
    {done ? <div role="status" className="rounded-xl bg-mint p-4 text-forest"><strong>Simulasi pemulihan berhasil.</strong><p className="mt-1">Pada layanan aktif, petunjuk pemulihan akan dikirim ke {done}. Tidak ada email yang dikirim dari demo ini.</p></div>
    :<AutoForm fields={fields} quickFill={page==='login'?(values,fill)=><fieldset className="rounded-xl border border-line bg-canvas p-2.5"><legend className="px-1 font-semibold text-forest">Masuk sebagai</legend><div className="flex flex-wrap gap-1.5">{(Object.keys(quickAccounts) as PortalRole[]).map(role=><button key={role} type="button" aria-pressed={values.email===quickAccounts[role]&&values.password===pass.sample} onClick={()=>fill({email:quickAccounts[role],password:pass.sample})} className={`min-h-11 flex-1 rounded-lg border px-2 font-semibold text-forest ${values.email===quickAccounts[role]&&values.password===pass.sample?'border-forest bg-mint':'border-line bg-white hover:bg-mint'}`}>{role}</button>)}</div></fieldset>:undefined} onSubmit={v=>{
      if(!fields.filter(f=>f.key!=='remember').every(f=>v[f.key]?.trim())) return notify('Lengkapi kolom yang wajib diisi.')
      if(register&&v.password!==v.confirm)return notify('Konfirmasi kata sandi belum cocok.')
      if(register){const error=registerUser(v);if(error)notify(error)}
      else if(forgot)run(600,'Simulasi pemulihan berhasil.',()=>setDone(v.email))
      else {const role=loginRole(v.email,v.password);if(role)run(700,'Berhasil masuk ke portal.',()=>login(role,v.email));else notify('Email atau kata sandi tidak cocok, atau akun belum aktif.')}
    }}>{()=> <><Button type="submit" after="arrow" className="w-full">{register?'Buat Akun':forgot?'Kirim Tautan Pemulihan':'Masuk'}</Button>{!register&&!forgot&&<Button tone="quiet" onClick={()=>go('forgot')} className="w-full">Lupa kata sandi?</Button>}</>}</AutoForm>}
    <div className="mt-3 flex flex-col items-center border-t border-line pt-2">{register||forgot?<Button tone="quiet" onClick={()=>go('login')}>Kembali ke Masuk</Button>:<div className="flex flex-wrap items-center justify-center text-muted">Belum punya akun? <Button tone="quiet" onClick={()=>go('register')}>Daftar sekarang</Button></div>}<Button tone="quiet" icon="back" onClick={()=>go('home')}>Kembali ke Beranda</Button></div>
  </div></div>
}

type Status = 'Menunggu Verifikasi'|'Perlu Revisi'|'Disetujui'|'Draft'
type Note = {strength:string; suggestion:string; decision?:string}
type Entry = { id:string; code:string; status:Status }
const initialPortfolio:Entry[]=[
  {id:'fertigasi',code:'PRJ-2024-IOT-091',status:'Menunggu Verifikasi'},
  {id:'puskesmas',code:'PRJ-2024-UIX-052',status:'Perlu Revisi'},
  {id:'buku',code:'PRJ-2024-AID-037',status:'Disetujui'},
  {id:'event',code:'PRJ-2024-WEB-026',status:'Menunggu Verifikasi'},
  {id:'mobile',code:'PRJ-2024-MOB-019',status:'Disetujui'}
]
const initialQueue:Entry[]=[
  {id:'puskesmas',code:'PRJ-2024-UIX-052',status:'Menunggu Verifikasi'},
  {id:'fertigasi',code:'PRJ-2024-IOT-091',status:'Menunggu Verifikasi'},
  {id:'event',code:'PRJ-2024-WEB-026',status:'Menunggu Verifikasi'},
  {id:'hidroponik',code:'PRJ-2025-IOT-087',status:'Perlu Revisi'},
  {id:'buku',code:'PRJ-2024-AID-037',status:'Disetujui'}
]
const rubric = ['Kesesuaian dengan CPL','Kualitas dan penerapan solusi','Dokumentasi serta keterulangan','Dampak dan kebermanfaatan']
const revision = ['Tambahkan alasan pemilihan metode dan rujukan yang mendukung keputusan tim.', 'Lengkapi bukti pengujian dengan skenario, jumlah partisipan, dan tabel hasil.', 'Perjelas kontribusi setiap anggota pada dokumentasi akhir.']
const statusColor = (s:Status)=>s==='Disetujui'?'green':s==='Perlu Revisi'?'amber':s==='Draft'?'gray':'blue'
const strengthSample='Alur kerja disusun dengan jelas. Dokumentasi menunjukkan keterkaitan antara kebutuhan pengguna, keputusan desain, dan hasil pengujian.'
const suggestionSample='Tambahkan pengujian dengan partisipan yang lebih beragam dan sertakan matriks keterlacakan kebutuhan pada lampiran.'
function Members({p}:{p:Project}) {
  return <Panel title={p.members.length===5?'Tim Kreator · Vireon':'Anggota Tim'}><ul className="space-y-3">{p.members.map((m,i)=><li key={m} className="flex items-center gap-2.5"><Avatar name={initials(m)}/><div><strong>{m}</strong><p className="text-muted">{teamIds[team.indexOf(m)]||'Anggota tim'}{i===0?' · Koordinator':''}</p></div></li>)}</ul></Panel>
}
function downloadDemo(title:string, filename:string) {
  const clean=title.replace(/[^\x20-\x7E]/g,'-').replace(/[()\\]/g,' ')
  const stream=`BT /F1 14 Tf 45 780 Td (SkillShowcase - Dokumen Demo) Tj 0 -28 Td /F1 10 Tf (${clean.slice(0,85)}) Tj 0 -20 Td (Berkas contoh. Bukan dokumen resmi Universitas Sebelas April.) Tj ET`
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`]
  let doc='%PDF-1.4\n'; const offsets=[0]
  objects.forEach((o,i)=>{offsets.push(doc.length);doc+=`${i+1} 0 obj\n${o}\nendobj\n`})
  const xref=doc.length
  doc+=`xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map(o=>`${String(o).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
  const url=URL.createObjectURL(new Blob([doc],{type:'application/pdf'})); const a=document.createElement('a');a.href=url;a.download=filename;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function Files({p,archive=false}:{p:Project;archive?:boolean}) {
  return <Panel title={archive?'Berkas Terarsip':'Berkas Terlampir'}><button type="button" onClick={()=>downloadDemo(p.title,p.file)} className="flex min-h-11 w-full items-center gap-2.5 rounded-xl border border-line p-2.5 text-left text-forest hover:bg-canvas"><Icon name="file"/><span className="min-w-0 flex-1 break-all font-semibold">{p.file}<span className="block font-normal text-muted">Unduh PDF contoh</span></span><Icon name="arrow" size={16}/></button></Panel>
}
function Qr({code}:{code:string}) {
  const [failed,setFailed]=useState(false)
  return <div className="flex flex-wrap items-center gap-3">{!failed&&<img width="86" height="86" className="rounded-lg border border-line bg-white p-1" src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(`SkillShowcase - DEMO - ${code}`)}`} alt={`Kode QR demo ${code}`} onError={()=>setFailed(true)}/>}<div className="break-all"><strong className="text-forest">{code}</strong><p className="mt-1 text-muted">{failed?'QR tidak tersedia. ':'Simulasi QR · '}Bukan bukti resmi.</p></div></div>
}
function Rubric({p}:{p:Project}) {
  const points=[Math.floor(p.score/4),Math.ceil(p.score/4),Math.floor(p.score/4)]
  return <Panel title="Rubrik Penilaian"><div className="mb-3 flex flex-wrap gap-2"><Badge>4/4 Terpenuhi</Badge><Badge color="blue">{p.score}/100</Badge></div><ul className="divide-y divide-line">{rubric.map((x,i)=><li key={x} className="flex items-center justify-between gap-2 py-2.5"><span className="flex items-center gap-2"><span className="text-forest"><Icon name="check" size={16}/></span>{x}</span><strong>{points[i]??p.score-points.reduce((a,b)=>a+b,0)}/25</strong></li>)}</ul></Panel>
}
function Detail({p,role,mode,go,run,note,approve,revise,save,notify,approved,work}:{p:Project;role:Role;mode:string;go:Go;run:Run;note?:Note;approve:(v:string)=>void;revise:(v:string)=>void;save:(v:Note)=>void;notify:(s:string)=>void;approved:boolean;work?:AdminWork}) {
  const review=mode==='review', success=mode==='approved', notes=mode==='notes'
  const clinical=p.id==='puskesmas'
  const code=approved ? (clinical?'REG-2026-UIX-089':`REG-2026-${['IOT','UIX','WEB','AID','SEC'][p.category]}-${String(p.score).padStart(3,'0')}`) : clinical?'REG-2024-UIX-052':`REG-${p.year}-${['IOT','UIX','WEB','AID','SEC'][p.category]}-${p.score}`
  const returnPage=role==='Admin'?'admin-works':role==='Dosen'?(review||success?'verification':'archive'):role==='Mahasiswa'?'portfolio':'gallery'
  return <><Button icon="back" tone="quiet" onClick={()=>go(returnPage)} className="mb-3">Kembali</Button>
    <Heading tag={role==='Admin'?'MASTER DATA KARYA':notes?'EDITOR KURASI':review?'RUANG KERJA VALIDATOR':role==='Umum'?'PORTOFOLIO PUBLIK':'DETAIL PORTOFOLIO'} title={notes?'Catatan Kurasi':success?'Berhasil Disetujui':p.title} desc={notes||success?p.title:`${categoryOf(p)} · ${p.author} · ${p.year}`}/>
    {success&&<div className="mb-5 flex flex-wrap items-center gap-4 rounded-2xl bg-[#073e2d] p-6 text-white"><span className="grid size-12 place-items-center rounded-full bg-mint text-forest"><Icon name="check" size={24}/></span><div className="flex-1"><h2 className="text-xl font-extrabold">Karya disetujui dan dipublikasikan</h2><p className="mt-1 text-[#ddf7ea]">Bukti validasi demo dan catatan kurasi dapat ditinjau di bawah.</p></div><Button tone="white" onClick={()=>go('archive')} after="arrow">Buka Arsip</Button></div>}
    <div className="grid gap-5 lg:grid-cols-[2fr_1fr]">
      <div className="min-w-0 space-y-5">
        {notes?<><Panel title="Catatan yang Dapat Diedit"><AutoForm fields={[{key:'strength',label:'Ringkasan Kekuatan Karya',sample:strengthSample,type:'textarea'},{key:'suggestion',label:'Saran Pengembangan Lanjutan',sample:suggestionSample,type:'textarea'}]} initial={note?{strength:note.strength,suggestion:note.suggestion}:{}} onSubmit={v=>v.strength&&v.suggestion?run(500,'Catatan kurasi diperbarui.',()=>save({strength:v.strength,suggestion:v.suggestion,decision:note?.decision})):notify('Isi kedua catatan terlebih dahulu.')}>{()=> <Button icon="check" type="submit">Simpan &amp; Perbarui Catatan</Button>}</AutoForm></Panel><Panel title="Riwayat Proses Kurasi & Revisi"><ol className="space-y-2">{['Karya diterima untuk peninjauan',`Rubrik dinilai: ${p.score}/100`,note?.strength?'Catatan kurasi diperbarui':'Catatan kurasi siap ditambahkan'].map(x=><li key={x} className="flex gap-2"><Icon name="clock" size={16}/>{x}</li>)}</ol></Panel></>:success?<><Panel title="Validasi Digital LPPM"><Qr code={code}/></Panel><Panel title="Catatan Kurasi Anda"><p className="whitespace-pre-line text-muted">{note?.decision||note?.strength||'Karya memenuhi rubrik penilaian untuk diterbitkan.'}</p></Panel></>:<>
          <Panel title="Pratinjau Proyek"><div className="aspect-video overflow-hidden rounded-xl bg-mint"><Preview project={p}/></div><p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{p.desc}</p></Panel>
          <Panel title="Challenges & Solutions"><div className="grid gap-3 md:grid-cols-2"><div className="rounded-xl bg-canvas p-4"><strong>Tantangan</strong><p className="mt-1 text-muted">{clinical?'Pendaftaran dan pencatatan pasien masih tersebar di beberapa perangkat.':'Tim harus memadukan kebutuhan pengguna dengan keterbatasan data dan sumber daya.'}</p></div><div className="rounded-xl bg-mint p-4"><strong>Solusi</strong><p className="mt-1 text-forest">{clinical?'Satukan antrean, layanan, dan catatan medis dalam satu dasbor dengan alur yang konsisten.':`${p.name} menguji pendekatan bertahap dengan ${p.tech.slice(0,2).join(' dan ')} serta evaluasi berbasis skenario.`}</p></div></div></Panel>
          <Panel title="5 Langkah Design Thinking"><div className="grid grid-cols-2 gap-2 sm:grid-cols-5">{['Empathize','Define','Ideate','Prototype','Test'].map((x,i)=><div key={x} className="rounded-xl bg-canvas p-2.5"><div className="mb-1 text-xs font-bold text-forest">0{i+1}</div><strong className="break-words">{x}</strong></div>)}</div></Panel>
          <Panel title={clinical?'Usability Test':'Hasil Evaluasi'}><div className="grid gap-3 sm:grid-cols-3">{(clinical?[['86.5','Skor SUS'],['96%','Tugas Selesai'],['12','Partisipan']]:[[`${p.score}/100`,'Skor Rubrik'],[`${p.tech.length}`,'Teknologi'],[`${p.members.length}`,'Kontributor']]).map(([value,label])=><div key={label} className="rounded-xl bg-canvas p-4"><p className="text-2xl font-extrabold text-forest">{value}</p><p className="text-muted">{label}</p></div>)}</div></Panel>
        </>}
      </div>
      <div className="min-w-0 space-y-4">
        {(review||notes)&&<Rubric p={p}/>}
        {review&&<Panel title="Keputusan Validator"><AutoForm fields={[{key:'decision',label:'Catatan untuk tim',type:'textarea',sample:`${p.name} telah memenuhi rubrik. Dokumentasi jelas, pengujian relevan, dan kontribusi anggota dapat ditelusuri.`}]} onSubmit={(v,action)=>{if(!v.decision)return notify('Tambahkan catatan untuk tim terlebih dahulu.');if(action==='revise')run(600,'Permintaan revisi disimpan.',()=>revise(v.decision));else run(600,'Karya berhasil disetujui.',()=>approve(v.decision))}}>{()=> <div className="grid gap-2"><button type="submit" name="action" value="approve" className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-forest p-2.5 font-bold text-white hover:bg-[#03542c]"><Icon name="check" size={17}/>Setujui &amp; Publikasikan Karya</button><button type="submit" name="action" value="revise" className="min-h-11 rounded-xl border border-line px-3 font-bold text-forest hover:bg-canvas">Minta Revisi</button></div>}</AutoForm></Panel>}
        {!review&&!notes&&!success&&<><Panel title={role==='Admin'?'Status Master Data':role==='Dosen'?'Status Kurasi':'Status Portofolio'}>{role==='Admin'&&work?<div className="flex flex-wrap gap-2"><Badge>{work.status}</Badge><Badge color="gray">{work.visible?'Tayang':'Disembunyikan'}</Badge></div>:<Badge><Icon name="shield" size={13}/> {work&&work.status!=='Disetujui'?work.status:role==='Dosen'?`Terkurasi · ${p.score}/100`:'Terverifikasi'}</Badge>}</Panel>{(!work||work.status==='Disetujui'||work.status==='Diarsipkan')&&<Panel title="Validasi Digital LPPM"><Qr code={code}/></Panel>}</>}
        {!notes&&<><Files p={p} archive={role==='Dosen'}/><Members p={p}/><Panel title="Spesifikasi & Tools"><div className="flex flex-wrap gap-2">{p.tech.map(t=><Badge key={t}>{t}</Badge>)}</div>{p.contribution&&<p className="mt-3 text-muted">Peran: {p.contribution}</p>}{p.link&&/^https?:\/\//i.test(p.link)&&<a href={p.link} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-forest">Buka repositori <Icon name="external" size={16}/></a>}</Panel></>}
      </div>
    </div>
  </>
}

function Rows({ entries, find, go, review }: {entries:Entry[];find:(id:string)=>Project;go:Go;review?:boolean}) {
  return entries.length?<ul className="divide-y divide-line">{entries.map(item=>{const p=find(item.id);return <li key={item.id} className="flex flex-wrap items-center gap-3 py-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-forest"><Icon name={p.category===0?'layers':'folder'} size={18}/></span><div className="min-w-24 flex-1"><h3 className="font-extrabold">{p.title}</h3><p className="mt-1 text-muted">{item.code} · {p.author}</p><div className="mt-1"><Badge color={statusColor(item.status)}>{item.status}</Badge></div></div><Button tone="quiet" after="arrow" onClick={()=>go(review?(item.status==='Disetujui'?'detail':'review'):'status',item.id)}>{review&&item.status!=='Disetujui'?'Periksa & Kurasi':'Lihat Detail Karya'}</Button></li>})}</ul>:<p className="py-3 text-muted">Tidak ada karya dengan status ini.</p>
}
const progressSteps=['Diajukan','Pemeriksaan','Kurasi','Publikasi']
function Dashboard({ role, go, portfolio, queue, find, archiveTotal, name }: { role:Role;go:Go;portfolio:Entry[];queue:Entry[];find:(id:string)=>Project;archiveTotal:number;name:string }) {
  const dosen=role==='Dosen'
  const [tab,setTab]=useState('Semua')
  const total=(s:Status)=>portfolio.filter(x=>x.status===s).length
  const pending=queue.filter(e=>e.status==='Menunggu Verifikasi').length
  const revisions=queue.filter(e=>e.status==='Perlu Revisi').length
  return <>
    <Heading tag={dosen?'RUANG KERJA VALIDATOR':'RUANG KERJA MAHASISWA'} title={dosen?'Beranda Dosen':'Beranda Mahasiswa'} desc="Portal akademik & portofolio mahasiswa FTI UNSAP."/>
    <section className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#073e2d] bg-[radial-gradient(ellipse_at_95%_5%,#238659,transparent_70%)] p-6 text-white sm:p-8"><div><Badge>{dosen?'VALIDATOR AKADEMIK':'MAHASISWA FTI UNSAP'}</Badge><h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">{dosen?`Selamat datang, ${name || lecturer}`:`Halo, ${name || 'Vireon'}!`}</h2><p className="mt-2 text-[#ddf7ea]">{dosen?`NIP: ${nip} · Fakultas Teknologi Informasi`:'Kelola karya, pantau proses verifikasi, dan siapkan portofolio terbaikmu.'}</p></div><Button tone="white" icon={dosen?'shield':'plus'} onClick={()=>go(dosen?'verification':'add')}>{dosen?'Buka Antrean':'Tambah Karya'}</Button></section>
    <Stats items={dosen?[['clock',pending,'Menunggu Verifikasi'],['file',revisions,'Perlu Revisi'],['folder',archiveTotal,'Arsip Karya'],['chart','86%','Rekap Akreditasi']]:[['folder',portfolio.length,'Total Karya'],['clock',total('Menunggu Verifikasi'),'Menunggu Verifikasi'],['file',total('Perlu Revisi'),'Perlu Revisi'],['shield',total('Disetujui'),'Disetujui']]}/>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.8fr_1fr]"><Panel title={dosen?'Antrean Verifikasi Karya':'Karya Terbaru Mahasiswa'}>{dosen&&<Tabs items={['Semua','Menunggu Verifikasi','Perlu Revisi','Disetujui']} value={tab} change={setTab}/>}<Rows entries={(dosen?queue:portfolio).filter(e=>tab==='Semua'||e.status===tab).slice(0,5)} find={find} go={go} review={dosen}/><Button tone="quiet" after="arrow" onClick={()=>go(dosen?'verification':'portfolio')}>Lihat {dosen?'antrean':'portofolio'}</Button></Panel>
      <div className="space-y-4"><Panel title={dosen?'Aktivitas Kurasi Terbaru':'Aktivitas Terbaru'}><div className="space-y-3">{(dosen?queue:portfolio).slice(0,3).map(e=><div key={e.id} className="flex gap-2 border-b border-line pb-2 last:border-none"><span className="text-forest"><Icon name="clock" size={17}/></span><span><strong>{find(e.id).name}</strong><span className="block text-muted">{e.status}</span></span></div>)}</div></Panel>
      <Panel title={dosen?'Rekap Luaran & QR LPPM':'Bimbingan Akademik'}>{dosen?<><p className="mb-2 text-muted">Lihat sebaran karya dan bukti capaian pembelajaran.</p><Button tone="mint" onClick={()=>go('accreditation')} after="arrow">Buka Rekap</Button></>:<><div className="mb-2 flex items-center gap-2"><Avatar name="AS"/><strong>{lecturer}</strong></div><Button tone="mint" icon="message" onClick={()=>go('messages')}>Hubungi Dosen</Button></>}</Panel>
      <section className="rounded-2xl bg-[#073e2d] p-5 text-white"><Icon name="layers"/><h2 className="mt-2 text-lg font-extrabold">{dosen?'Rubrik':'Panduan'} CPL 2025</h2><p className="mt-1 text-[#ddf7ea]">Pahami indikator capaian dan bukti yang perlu disiapkan.</p><Button tone="white" className="mt-3" onClick={()=>downloadDemo('Panduan CPL 2025','Panduan_CPL_2025.pdf')} icon="file">Unduh Panduan</Button></section></div>
    </div>
  </>
}
function Verification({queue,find,go}:{queue:Entry[];find:(id:string)=>Project;go:Go}) {
  const [filter,set]=useState('Semua')
  return <><Heading tag="RUANG KERJA DOSEN" title="Verifikasi Karya" desc="Tinjau proyek, periksa rubrik, lalu terbitkan karya atau kirim catatan revisi."/><Panel title="Antrean Verifikasi"><Tabs items={['Semua','Menunggu Verifikasi','Perlu Revisi','Disetujui']} value={filter} change={set}/><Rows review entries={queue.filter(e=>filter==='Semua'||e.status===filter)} find={find} go={go}/></Panel></>
}
function Portfolio({ entries,find,go }:{entries:Entry[];find:(id:string)=>Project;go:Go}) {
  const [search,setSearch]=useState(''), [filter,setFilter]=useState('Semua')
  const count=(s:Status)=>entries.filter(e=>e.status===s).length
  const filtered=entries.filter(e=>(filter==='Semua'||e.status===filter)&&`${find(e.id).title} ${e.code}`.toLowerCase().includes(search.toLowerCase().trim()))
  return <><Heading tag="PORTOFOLIO VIREON" title="Portofolio Saya" desc="Kelola draf, pantau tinjauan, dan bagikan karya yang telah disetujui." action={<Button icon="plus" onClick={()=>go('add')}>Tambah Karya</Button>}/><Stats items={ [['folder',entries.length,'Total Karya'],['clock',count('Menunggu Verifikasi'),'Menunggu Verifikasi'],['file',count('Perlu Revisi'),'Perlu Revisi'],['shield',count('Disetujui'),'Disetujui']] }/><Panel className="mt-5"><div className="mb-4 space-y-3"><Search value={search} change={setSearch} placeholder="Cari judul atau kode proyek…"/><Tabs items={['Semua','Menunggu Verifikasi','Perlu Revisi','Disetujui','Draft']} value={filter} change={setFilter}/></div><div className="overflow-x-auto"><table className="w-full min-w-[590px] text-left"><thead className="bg-canvas text-muted"><tr>{['Karya & ID','Kategori','Status','Aksi'].map(x=><th key={x} className="px-3 py-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-line">{filtered.map(e=>{const p=find(e.id);return <tr key={e.id}><td className="px-3 py-3"><strong>{p.title}</strong><p className="text-muted">{e.code}</p></td><td className="px-3 py-3">{categories[p.category]}</td><td className="px-3 py-3"><Badge color={statusColor(e.status)}>{e.status}</Badge></td><td className="px-3 py-3"><Button tone="quiet" after="arrow" onClick={()=>go(e.status==='Draft'?'add':e.status==='Disetujui'?'detail':'status',e.id)}>{e.status==='Draft'?'Edit Draft':'Lihat Detail'}</Button></td></tr>})}</tbody></table>{!filtered.length&&<p className="mt-3 text-muted">Tidak ada karya yang cocok.</p>}</div></Panel></>
}
const baseSubmissionFields:FieldSpec[]=[
  {key:'title',label:'Judul karya',sample:fertigation},
  {key:'category',label:'Kategori',sample:categories[0],type:'select',options:categories},
  {key:'year',label:'Tahun',sample:'2026',type:'select',options:['2026','2025','2024']},
  {key:'desc',label:'Deskripsi karya',sample:fertDescription,type:'textarea'},
  {key:'file',label:'Berkas pendukung',sample:'Laporan_Fertigasi_Vireon.pdf',type:'upload'},
  {key:'link',label:'Tautan proyek',sample:'https://github.com/vireon/fertigasi-iot',placeholder:'https://…'},
  {key:'tools',label:'Spesifikasi & tools',sample:'ESP32-S3, LoRaWAN, TinyML, FreeRTOS'},
  {key:'contribution',label:'Peran',sample:'Hardware Design & Firmware Engineer'},
  {key:'members',label:'Anggota tim',sample:team.map((m,i)=>`${teamIds[i]} - ${m}`).join(', '),type:'textarea'},
]
function AddProject({go,run,save,notify,draft,catalog}:{go:Go;run:Run;save:(v:Values,s:Status)=>void;notify:(s:string)=>void;draft?:Values;catalog:string[]}) {
  const submissionFields=baseSubmissionFields.map(f=>f.key==='category'?{...f,options:catalog}:f)
  const [values,setValues]=useState<Values>(draft||{})
  const sections=[['Informasi Karya',0,4],['Berkas & Teknologi',4,7],['Peran & Anggota',7,9]] as const
  const complete=sections.filter(([,a,b])=>submissionFields.slice(a,b).every(f=>values[f.key]?.trim())).length
  return <><Heading tag="PORTOFOLIO MAHASISWA" title={draft?'Edit Karya':'Tambah Karya Baru'} desc="Lengkapi informasi karya Anda sebelum diajukan." action={<Button tone="white" icon="back" onClick={()=>go('portfolio')}>Kembali</Button>}/><div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]"><div className="space-y-4">{sections.map(([title,a,b],i)=><Panel key={title} title={`0${i+1} · ${title}`}><AutoForm fields={submissionFields.slice(a,b)} initial={Object.fromEntries(submissionFields.slice(a,b).map(f=>[f.key,draft?.[f.key]||'']))} onSubmit={()=>{}}>{v=><SyncValues value={v} update={setValues}/>}</AutoForm></Panel>)}</div><Panel title="Kelengkapan Pengajuan" className="lg:sticky lg:top-6"><div aria-live="polite" className="mb-4"><div className="flex justify-between gap-2 font-bold text-forest"><span>Bagian lengkap</span><span>{complete}/3</span></div><progress aria-label="Bagian lengkap" max={3} value={complete} className="mt-2 h-2 w-full accent-forest"/></div><div className="mb-5 space-y-2">{sections.map(([label,a,b])=><div key={label} className="flex items-center gap-2"><Icon name={submissionFields.slice(a,b).every(f=>values[f.key]?.trim())?'check':'clock'} size={16}/>{label}</div>)}</div><div className="grid gap-2"><Button tone="white" onClick={()=>values.title?.trim()?run(600,'Draft karya disimpan.',()=>save(values,'Draft')):notify('Isi judul sebelum menyimpan draft.')}>Simpan Draft</Button><Button after="arrow" onClick={()=>complete===3?run(600,'Karya diajukan untuk verifikasi.',()=>save(values,'Menunggu Verifikasi')):notify('Lengkapi ketiga bagian sebelum mengajukan.')}>Ajukan Verifikasi</Button></div></Panel></div></>
}
function SyncValues({value,update}:{value:Values;update:React.Dispatch<React.SetStateAction<Values>>}) {
  useEffect(()=>{update(old=>({...old,...value}))},[value,update])
  return null
}
function StatusPage({entries,find,go,selected,notes}:{entries:Entry[];find:(id:string)=>Project;go:Go;selected?:string;notes:Record<string,Note>}) {
  const approved=entries.filter(e=>e.status==='Disetujui').length
  const active=entries.find(e=>e.id===selected)||entries.find(e=>e.status==='Perlu Revisi')||entries[0]
  const progress=active?.status==='Disetujui'?4:active?.status==='Perlu Revisi'?3:active?.status==='Draft'?0:2
  return <><Heading tag="PORTOFOLIO MAHASISWA" title="Status Verifikasi Portofolio" desc="Pantau status karya dan tindak lanjuti catatan validator."/><Stats items={[['folder',Math.max(0,entries.filter(e=>e.status!=='Draft').length-1),'Karya dalam pemantauan'],['clock','1.8 Hari','Rata-rata respons demo'],['shield',approved,'Disetujui']]}/><div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.75fr]"><Panel title="Daftar Pengajuan"><div className="space-y-2">{entries.map(e=><button key={e.id} aria-pressed={e.id===active?.id} onClick={()=>go('status',e.id)} className={`block min-h-11 w-full rounded-xl border p-3 text-left ${e.id===active?.id?'border-forest bg-mint':'border-line hover:bg-canvas'}`}><strong>{find(e.id).title}</strong><p className="mt-1 text-muted">{e.code}</p><div className="mt-1"><Badge color={statusColor(e.status)}>{e.status}</Badge></div></button>)}</div></Panel>{active&&<div className="space-y-4"><Panel title={find(active.id).title}><div className="mb-4 flex items-center gap-2"><Avatar name="AS"/><div><strong>{lecturer}</strong><p className="text-muted">Validator FTI UNSAP</p></div></div><h3 className="mb-2 font-extrabold">Catatan Reviewer</h3>{active.status==='Perlu Revisi'?<><p className="mb-2 text-muted">{notes[active.id]?.decision||'Mohon tinjau tiga poin revisi berikut.'}</p><ol className="space-y-2">{revision.map((r,i)=><li key={r} className="flex gap-2 rounded-lg bg-canvas p-3"><span className="font-extrabold text-forest">{i+1}.</span>{r}</li>)}</ol></>:<p className="text-muted">{notes[active.id]?.decision||(progress===4?'Karya telah lolos penilaian dan siap ditampilkan.':progress===0?'Selesaikan draft untuk mengajukan karya.':'Catatan akan tampil setelah validator meninjau karya.')}</p>}</Panel><Panel title="Progres Verifikasi"><ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">{progressSteps.map((s,i)=><li key={s} className={`rounded-xl p-3 font-bold ${i<progress?'bg-mint text-forest':'bg-canvas text-muted'}`}><span className="mb-1 block">{i<progress?'✓':i+1}</span>{s}</li>)}</ol><div className="mt-4 flex flex-wrap gap-2"><Button tone="white" icon="message" onClick={()=>go('messages')}>Hubungi Validator</Button>{(progress===3||progress===0)&&<Button onClick={()=>go('add',active.id)} after="arrow">{progress===0?'Lanjutkan Draft':'Perbarui Karya'}</Button>}{progress===4&&<Button onClick={()=>go('detail',active.id)} after="arrow">Lihat Detail Karya</Button>}</div></Panel></div>}</div></>
}

function Accreditation({projects,catalog,students}:{projects:Project[];catalog:string[];students:number}) {
  const [period,setPeriod]=useState('2026/2027')
  const recent=period==='2026/2027'
  const records=projects.filter(p=>recent||p.year<=2025)
  const bars=catalog.map(c=>records.filter(p=>categoryOf(p)===c).length)
  const cpl=recent?[94,89,91,84]:[88,83,84,79]
  const average=records.length?(records.reduce((n,p)=>n+p.score,0)/records.length).toFixed(1):'—'
  const charts=[{title:'Sebaran Karya Berdasarkan Bidang',labels:catalog,values:bars,max:Math.max(1,...bars),unit:''},{title:'Ketercapaian CPL',labels:['CPL-02','CPL-04','CPL-06','CPL-09'],values:cpl,max:100,unit:'%'}]
  return <><Heading tag="BUKTI AKADEMIK FTI UNSAP" title="Rekap Akreditasi" desc="Pantau luaran portofolio dan ketercapaian capaian pembelajaran." action={<label className="font-bold text-muted">Tahun Akademik<select value={period} onChange={e=>setPeriod(e.target.value)} className={`${field} mt-1`}><option>2026/2027</option><option>2025/2026</option></select></label>}/><Stats items={[['folder',records.length,'Karya'],['chart',`${average} / 100`,'Rata-rata Skor'],['users',students,'Mahasiswa'],['shield','4','Indikator CPL']]}/><div className="my-5 grid gap-5 lg:grid-cols-2">{charts.map(({title,labels,values,max,unit})=><Panel title={title} key={title}><div className="space-y-3">{labels.map((x,i)=><div key={x}><div className="mb-1 flex justify-between gap-2"><span>{x}</span><strong>{values[i]}{unit}</strong></div><div className="h-2.5 rounded-full bg-mint"><div className="h-full rounded-full bg-forest" style={{width:`${values[i]/max*100}%`}}/></div></div>)}</div></Panel>)}</div><Panel title="Matriks Bukti Akreditasi"><div className="overflow-x-auto"><table className="w-full min-w-[530px] text-left"><thead className="bg-canvas"><tr>{['Luaran Karya','CPL','Skor','Bukti'].map(x=><th key={x} className="p-3">{x}</th>)}</tr></thead><tbody className="divide-y divide-line">{records.map((p,i)=><tr key={p.id}><td className="p-3">{p.title}</td><td className="p-3">CPL-{['02','04','06','09'][i%4]}</td><td className="p-3">{p.score}/100</td><td className="p-3"><Button tone="quiet" icon="file" onClick={()=>downloadDemo(p.title,p.file)}>Unduh</Button></td></tr>)}</tbody></table></div>{!records.length&&<p className="mt-3 text-muted">Belum ada karya untuk periode ini.</p>}</Panel></>
}

type Message={id:number; thread:string; sender:Role; text:string; at:string; file?:string}
type Alert={id:number; role:Role; kind:'Verifikasi'|'Pesan'; title:string; text:string; at:string; read:boolean; target:string; project?:string}
const inbox=[['vireon','Kelompok 4 (Vireon)',lecturer,'Konsultasi PuskesmasKu'],['event','Tim RuangTemu','Sekretariat FTI','Dokumentasi dan reservasi'],['garden','Tim UrbanGrow','Laboratorium IoT','Pengujian perangkat']]
const messageTime=()=>new Intl.DateTimeFormat('id-ID',{hour:'2-digit',minute:'2-digit'}).format(new Date())
const timelineDate=(days=0)=>new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(new Date(Date.now()-days*86_400_000))
const baseMessages:Message[]=[
  {id:1,thread:'vireon',sender:'Mahasiswa',text:'Selamat pagi, Pak. Kami telah menyelesaikan prototipe PuskesmasKu dan melampirkan ringkasan hasil uji kegunaan.',at:'09.12',file:projectsData[0].file},
  {id:2,thread:'vireon',sender:'Dosen',text:'Terima kasih, tim Vireon. Alur utamanya sudah jelas. Mohon lengkapi skenario pengujian dan dokumentasikan perubahan sebelum kurasi akhir.',at:'09.24'},
  {id:3,thread:'event',sender:'Dosen',text:'Mohon sertakan alur reservasi dan bukti pengujian pada dokumentasi proyek.',at:'10.18'},
  {id:4,thread:'garden',sender:'Dosen',text:'Jadwal konsultasi pengujian perangkat dapat dibahas melalui percakapan ini.',at:'13.30'},
]
function Messages({role,messages,send,mark}:{role:Role;messages:Message[];send:(thread:string,text:string,file?:string)=>void;mark:(thread:string)=>void}) {
  const [thread,setThread]=useState('vireon')
  const [text,setText]=useState('')
  const [attachment,setAttachment]=useState('')
  const dosen=role==='Dosen'
  const selected=inbox.find(t=>t[0]===thread)||inbox[0]
  const title=selected[dosen?1:2]
  useEffect(()=>{mark(thread)},[thread,mark])
  function sendNow(e:FormEvent) {
    e.preventDefault()
    if(!text.trim()&&!attachment)return
    send(thread,text.trim(),attachment||undefined)
    setText('');setAttachment('')
  }
  return <><Heading tag="KOMUNIKASI AKADEMIK" title={dosen?'Pesan & Diskusi Kurasi':'Pesan & Konsultasi UI/UX'} desc="Lanjutkan diskusi terkait pekerjaan dan catatan akademik."/><div className="grid gap-4 lg:grid-cols-[1fr_2fr]"><Panel title="Kotak Masuk"><div className="space-y-2">{inbox.map(([id,group,teacher,subject])=><button key={id} aria-pressed={id===thread} onClick={()=>{setThread(id);setText('');setAttachment('')}} className={`flex min-h-11 w-full items-center gap-3 rounded-xl border p-3 text-left ${id===thread?'border-forest bg-mint':'border-line hover:bg-canvas'}`}><Avatar name={initials(dosen?group:teacher)}/><span><strong>{dosen?group:teacher}</strong><span className="block text-muted">{subject}</span></span></button>)}</div></Panel><Panel><div className="mb-4 flex items-center gap-3 border-b border-line pb-4"><Avatar name={initials(title)}/><div><h2 className="font-extrabold">{title}</h2><p className="text-muted">{selected[3]}</p></div></div><div className="max-h-100 min-h-48 space-y-3 overflow-y-auto rounded-xl bg-canvas p-3" aria-live="polite">{messages.filter(m=>m.thread===thread).map(m=><div key={m.id} className={`w-fit max-w-[90%] rounded-xl border border-line p-3 ${m.sender===role?'ml-auto bg-mint':'bg-white'}`}><p>{m.text}</p>{m.file&&<Button tone="quiet" icon="file" onClick={()=>downloadDemo('Lampiran diskusi',m.file!)}>{m.file}</Button>}<p className="mt-1 text-xs font-semibold text-muted">{m.at}</p></div>)}</div><div className="mt-3 flex flex-wrap gap-1">{['Terima kasih!','Baik, akan ditindaklanjuti.','Kapan bisa konsultasi?'].map(x=><Button key={x} tone="white" onClick={()=>setText(x)}>{x}</Button>)}</div><form onSubmit={sendNow} className="mt-3 space-y-2"><label htmlFor="compose" className="block font-semibold">Tulis pesan</label><textarea id="compose" rows={2} value={text} onChange={e=>setText(e.target.value)} className={field} placeholder="Tulis pesan Anda…"/><div className="flex flex-wrap justify-between gap-2"><Button tone="white" icon={attachment?'x':'file'} onClick={()=>setAttachment(attachment?'':'Lampiran_Konsultasi.pdf')}>{attachment||'Lampirkan contoh'}</Button><Button type="submit" icon="send" disabled={!text.trim()&&!attachment}>Kirim Pesan</Button></div></form></Panel></div></>
}
function Notifications({alerts,markAll,open}:{alerts:Alert[];markAll:()=>void;open:(a:Alert)=>void}) {
  const [filter,setFilter]=useState('Semua')
  const visible=alerts.filter(a=>filter==='Semua'||(filter==='Belum Dibaca'?!a.read:a.kind===filter))
  return <><Heading tag="PUSAT AKTIVITAS" title="Notifikasi" desc="Lihat pembaruan verifikasi dan diskusi akademik." action={<Button tone="white" icon="check" onClick={markAll}>Tandai Semua Dibaca</Button>}/><Panel><Tabs items={['Semua','Belum Dibaca','Verifikasi','Pesan']} value={filter} change={setFilter}/><div className="mt-3 divide-y divide-line">{visible.length?visible.map(a=><button onClick={()=>open(a)} key={a.id} className={`flex min-h-11 w-full items-start gap-3 rounded-xl p-3 text-left hover:bg-canvas ${a.read?'':'bg-[#f0faf4]'}`}><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-forest"><Icon name={a.kind==='Pesan'?'message':'shield'} size={18}/></span><span className="min-w-0 flex-1"><strong>{a.title}</strong>{!a.read&&<span className="ml-2 inline-block size-2 rounded-full bg-forest" aria-label="Belum dibaca"/>}<span className="block text-muted">{a.text}</span><span className="block text-muted">{a.at}</span></span><Icon name="arrow" size={16}/></button>):<p className="p-3 text-muted">Tidak ada notifikasi pada filter ini.</p>}</div></Panel></>
}

function profileDefaults(role:Role):Values {
  return role==='Dosen'?{name:lecturer,email:email.sample,identifier:nip,program:'S1 Informatika',bio:'Dosen dan validator FTI UNSAP. Berfokus pada rekayasa perangkat lunak, desain interaksi, dan evaluasi capaian pembelajaran.'}:{name:team[0],email:'maitsa.maulida@student.unsap.ac.id',identifier:'12345678',program:'S1 Informatika',bio:'Mahasiswa FTI UNSAP dan anggota tim Vireon, dengan minat pada desain interaksi dan perangkat IoT.'}
}
function Profile({role,data,go,run,notify,save,publicEntries,find,logout,totals}:{role:Role;data:Values;go:Go;run:Run;notify:(x:string)=>void;save:(v:Values)=>void;publicEntries:Entry[];find:(id:string)=>Project;logout:()=>void;totals:Stat[]}) {
  const [confirm,setConfirm]=useState(false), [password,setPassword]=useState(false)
  const [notices,setNotices]=useState({email:true,curation:true})
  const dosen=role==='Dosen'
  return <><Heading tag={dosen?'AKUN VALIDATOR':'AKUN MAHASISWA'} title={dosen?'Profil Dosen':'Profil Mahasiswa'} desc="Kelola identitas dan preferensi di sesi demo ini."/><div className="grid gap-5 lg:grid-cols-[1fr_1.7fr]"><div className="space-y-4"><Panel><Avatar name={initials(data.name)} large/><h2 className="mt-3 text-xl font-extrabold">{data.name}</h2><p className="mt-2 text-muted">{dosen?'NIP':'NIM'}: {data.identifier}</p><p className="text-muted">{data.program} · FTI UNSAP</p><div className="mt-4 flex flex-wrap gap-2"><Button onClick={()=>go('edit-profile')}>Edit Profil</Button>{!dosen&&<Button tone="white" onClick={()=>setConfirm(!confirm)}>Hapus Akun</Button>}</div>{confirm&&<div className="mt-4 rounded-xl bg-canvas p-3"><p>Ini hanya mengatur ulang biodata demo dan keluar. Tidak ada akun sungguhan yang dihapus.</p><Button className="mt-2" onClick={()=>run(600,'Biodata demo diatur ulang.',()=>{save(profileDefaults(role));logout()})}>Konfirmasi Reset</Button><Button tone="quiet" onClick={()=>setConfirm(false)}>Batal</Button></div>}</Panel><Panel title={dosen?'Bidang Keahlian':'Ringkasan & Statistik Portofolio'}>{dosen?<div className="flex flex-wrap gap-2">{['UI/UX Design','Rekayasa Perangkat Lunak','CPL & Akreditasi'].map(x=><Badge key={x}>{x}</Badge>)}</div>:<p className="text-muted">{publicEntries.length} karya telah disetujui dan tersedia untuk ditampilkan.</p>}</Panel></div><div className="space-y-4"><Panel title="Biodata Diri"><dl className="space-y-3">{[['Nama',data.name],['Email',data.email],['Program Studi',data.program],['Tentang',data.bio]].map(([label,value])=><div key={label} className="border-b border-line pb-2 last:border-0"><dt className="font-bold">{label}</dt><dd className="break-words text-muted">{value}</dd></div>)}</dl></Panel>
    {dosen?<><Stats items={totals}/><Panel title="Keamanan & Notifikasi"><div className="space-y-1">{([['email','Notifikasi email'],['curation','Pembaruan kurasi']] as const).map(([k,l])=><label key={k} className="flex min-h-11 items-center justify-between gap-2">{l}<input type="checkbox" className="size-5 accent-forest" checked={notices[k]} onChange={e=>setNotices(o=>({...o,[k]:e.target.checked}))}/></label>)}</div><Button tone="white" onClick={()=>setPassword(!password)}>Ubah Kata Sandi</Button>{password&&<div className="mt-3"><AutoForm fields={[{...pass,label:'Kata sandi baru'},{...pass,key:'confirm',label:'Konfirmasi kata sandi'}]} onSubmit={v=>v.password&&v.password===v.confirm?run(500,'Simulasi perubahan kata sandi berhasil.',()=>setPassword(false)):notify('Lengkapi kata sandi dan konfirmasi yang sama.')}>{()=> <Button type="submit">Simpan Kata Sandi</Button>}</AutoForm></div>}</Panel></>:<><Panel title="Portofolio Publik Saya"><div className="divide-y divide-line">{publicEntries.map(e=><Button key={e.id} tone="quiet" className="w-full justify-between text-left" after="arrow" onClick={()=>go('detail',e.id)}>{find(e.id).title}</Button>)}</div></Panel><Panel title="Sertifikat & Penghargaan Resmi"><p className="mb-2 text-muted">Bukti publikasi dari karya yang telah lolos kurasi. Berkas di bawah adalah contoh demo.</p>{publicEntries.map(e=><Button key={e.id} tone="quiet" icon="file" onClick={()=>downloadDemo(find(e.id).title,`Sertifikat_${e.code}.pdf`)}>Sertifikat {find(e.id).name}</Button>)}</Panel></>}</div></div></>
}
function EditProfile({role,go,run,save,notify}:{role:Role;go:Go;run:Run;save:(v:Values)=>void;notify:(x:string)=>void}) {
  const data=profileDefaults(role)
  const fields:FieldSpec[]=[{key:'name',label:'Nama lengkap',sample:data.name},{...email,sample:data.email},{key:'identifier',label:role==='Dosen'?'NIP':'NIM',sample:data.identifier},{key:'program',label:'Program studi',sample:data.program,type:'select',options:['S1 Informatika','S1 Sistem Informasi']},{key:'bio',label:'Biodata singkat',sample:data.bio,type:'textarea'}]
  return <><Heading tag="PENGATURAN AKUN" title="Edit Profil" desc="Perbarui informasi profil Anda sesuai kebutuhan." action={<Button tone="white" icon="back" onClick={()=>go('profile')}>Kembali</Button>}/><Panel className="max-w-2xl"><AutoForm fields={fields} onSubmit={v=>{const entries=Object.entries(v).filter(([,x])=>x.trim());if(!entries.length)return notify('Isi setidaknya satu kolom untuk memperbarui profil.');run(500,'Profil berhasil diperbarui.',()=>{save(Object.fromEntries(entries));go('profile')})}}>{()=> <Button type="submit" icon="check">Simpan Profil</Button>}</AutoForm></Panel></>
}

const seededAlerts:Alert[]=(['Dosen','Mahasiswa'] as const).flatMap((role,i)=>[
  {id:i*10+1,role,kind:'Verifikasi',title:role==='Dosen'?'Karya baru menunggu kurasi':'Catatan revisi tersedia',text:role==='Dosen'?fertigation:'Periksa catatan reviewer untuk PuskesmasKu.',at:timelineDate(),read:false,target:role==='Dosen'?'review':'status',project:role==='Dosen'?'fertigasi':'puskesmas'},
  {id:i*10+2,role,kind:'Pesan',title:'Diskusi PuskesmasKu diperbarui',text:'Buka percakapan Kelompok 4 (Vireon).',at:timelineDate(1),read:false,target:'messages'},
  {id:i*10+3,role,kind:'Verifikasi',title:'Bukti portofolio tersedia',text:'Buka portofolio untuk melihat bukti luaran demo.',at:timelineDate(2),read:true,target:role==='Dosen'?'archive':'portfolio'},
])
function upsert(entries:Entry[],item:Entry) { return entries.some(e=>e.id===item.id)?entries.map(e=>e.id===item.id?item:e):[item,...entries] }
function draftFrom(p:Project):Values {
  return {title:p.title,category:categoryOf(p),year:String(p.year),desc:p.desc,file:p.file,filePreview:p.previewUrl||'',link:p.link||'',tools:p.tech.join(', '),contribution:p.contribution||'',members:p.members.map(m=>team.includes(m)?`${teamIds[team.indexOf(m)]} - ${m}`:m).join(', ')}
}
function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
export default function App() {
  const session=useRef<PortalRole|null>(null)
  const [route,setRoute]=useState(()=>allowedRoute(getRoute(),session.current))
  const [expanded,setExpanded]=useState(false)
  const [busy,setBusy]=useState('')
  const [toast,setToast]=useState('')
  const [search,setSearch]=useState('')
  const [filter,setFilter]=useState('Semua')
  const [archiveSearch,setArchiveSearch]=useState('')
  const [archiveFilter,setArchiveFilter]=useState('Semua')
  const [queue,setQueue]=useState(initialQueue)
  const [portfolio,setPortfolio]=useState(initialPortfolio)
  const [custom,setCustom]=useState<Project[]>([])
  const [approved,setApproved]=useState<string[]>([])
  const [notes,setNotes]=useState<Record<string,Note>>({})
  const [profiles,setProfiles]=useState({Dosen:profileDefaults('Dosen'),Mahasiswa:profileDefaults('Mahasiswa')})
  const [messages,setMessages]=useState(baseMessages)
  const [alerts,setAlerts]=useState(seededAlerts)
  const [unread,setUnread]=useState<Record<string,string[]>>({Dosen:inbox.map(t=>t[0]),Mahasiswa:inbox.map(t=>t[0])})
  const [adminUsers,setAdminUsers]=useState<AdminUser[]>(()=>loadStorage('skillshowcase_users',initialUsers))
  const [admin,setAdmin]=useState(adminIdentity)
  const [activation,setActivation]=useState<AdminUser[]>(()=>loadStorage('skillshowcase_activation',[]))
  const [audit,setAudit]=useState<Audit[]>(()=>loadStorage('skillshowcase_audit',initialAudit()))
  const [userPasswords,setUserPasswords]=useState<Record<string,string>>(()=>loadStorage('skillshowcase_passwords',{}))
  useEffect(()=>{try{window.localStorage.setItem('skillshowcase_users',JSON.stringify(adminUsers))}catch{}},[adminUsers])
  useEffect(()=>{try{window.localStorage.setItem('skillshowcase_activation',JSON.stringify(activation))}catch{}},[activation])
  useEffect(()=>{try{window.localStorage.setItem('skillshowcase_audit',JSON.stringify(audit))}catch{}},[audit])
  useEffect(()=>{try{window.localStorage.setItem('skillshowcase_passwords',JSON.stringify(userPasswords))}catch{}},[userPasswords])
  const [registry,setRegistry]=useState(initialCategories)
  const [programs,setPrograms]=useState(initialPrograms)
  const [policy,setPolicy]=useState(originalPolicy)
  const [visibility,setVisibility]=useState<Record<string,boolean>>({})
  const [deleted,setDeleted]=useState<string[]>([])
  const toastTimer=useRef<number|undefined>(undefined)
  const pending=useRef(false)
  const heading=useRef<HTMLElement>(null)
  const stateNav=useRef(0)
  const mounted=useRef(false)
  const {role,page,id}=route
  const publicRole=role==='Umum'
  const auth=publicRole&&['login','register','forgot'].includes(page)
  const all=[...custom,...projectsData.filter(p=>!custom.some(c=>c.id===p.id))].filter(p=>!deleted.includes(p.id))
  const works:AdminWork[]=all.map(project=>{
    const fromQueue=queue.find(e=>e.id===project.id)?.status
    const local=portfolio.find(e=>e.id===project.id)?.status
    const seed=projectsData.some(s=>s.id===project.id)
    const underlying=local==='Draft'?local:project.id==='puskesmas'&&!notes[project.id]?.decision?'Disetujui':fromQueue||local||(seed?'Disetujui':'Draft')
    const visible=visibility[project.id]??(seed||approved.includes(project.id))
    return {project,category:categoryOf(project),status:underlying==='Menunggu Verifikasi'?'Menunggu':underlying==='Disetujui'&&!visible?'Diarsipkan':underlying,visible}
  })
  const publicProjects=works.filter(w=>w.visible).map(w=>w.project)
  const workTotal=works.length
  const students=adminUsers.filter(u=>u.role==='Mahasiswa'&&u.status==='Aktif').length
  const validators=adminUsers.filter(u=>u.role==='Dosen'&&u.status==='Aktif').length
  const archiveProjects=works.filter(w=>w.visible||w.status==='Diarsipkan').map(w=>w.project).sort((a,b)=>Number(approved.includes(b.id))-Number(approved.includes(a.id)))
  const catalog=registry.map(c=>c.name)
  const activePrograms=programs.filter(p=>p.active).map(p=>p.name)
  const awaiting=queue.filter(e=>e.status==='Menunggu Verifikasi').length
  const archiveTotal=archiveProjects.length
  const find=(pid:string)=>all.find(p=>p.id===pid)||projectsData[0]
  const detailProject=find(id||'puskesmas')
  const notify=(message:string)=>{
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current=window.setTimeout(()=>setToast(''),3700)
  }
  function swap(next:Route) {
    setRoute(next)
    window.scrollTo({top:0,behavior:'instant'})
  }
  const navigate=(next:Route)=>{
    if(pending.current)return
    pending.current=true
    setBusy('Memuat halaman…')
    const token=++stateNav.current
    void wait(450).then(()=>{
      if(token!==stateNav.current)return
      const destination=allowedRoute(next,session.current)
      const hash=routeHash(destination)
      if(window.location.hash!==hash)window.history.pushState({},'',hash)
      swap(destination)
      setBusy('')
      pending.current=false
    })
  }
  useEffect(()=>{
    const normalizeLocation=()=>{
      const current=getRoute()
      const next=allowedRoute(current,session.current)
      if(next!==current)window.history.replaceState({},'',routeHash(next))
      return next
    }
    normalizeLocation()
    const onHistory=()=>{
      const next=normalizeLocation()
      const token=++stateNav.current
      pending.current=true;setBusy('Memuat halaman…')
      void wait(450).then(()=>{if(token!==stateNav.current)return;swap(next);setBusy('');pending.current=false})
    }
    window.addEventListener('popstate',onHistory)
    return ()=>window.removeEventListener('popstate',onHistory)
  },[])
  useEffect(()=>{
    if(!mounted.current){mounted.current=true;return}
    const frame=requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}))
    return ()=>cancelAnimationFrame(frame)
  },[route])
  const go:Go=(next,pid)=>navigate({role,page:next,id:pid})
  const run:Run=(time,message,action)=>{
    if(pending.current)return
    pending.current=true
    setBusy('Memproses permintaan…')
    const token=++stateNav.current
    void wait(time).then(()=>{
      if(token!==stateNav.current)return
      setBusy('');pending.current=false
      action?.()
      notify(message)
    })
  }
  const logAlert=(targetRole:Role,kind:Alert['kind'],title:string,text:string,target:string,project?:string)=>setAlerts(a=>[{id:Date.now(),role:targetRole,kind,title,text,target,project,at:timelineDate(),read:false},...a])
  const writeAudit=(action:string,status='Berhasil',actorName=admin.name,actorRole:Role='Admin')=>{
    const at=Date.now()
    setAudit(old=>[{id:`${at}-${old.length}`,name:actorName,role:actorRole,action,at,ip:'—',status},...old])
  }
  const logout=()=>{
    if(pending.current)return
    session.current=null
    setExpanded(false)
    navigate(loginRoute)
  }
  const registerUser=(v:Values)=>{
    const nimValue=v.nim.trim()
    const emailKey=v.email.trim().toLowerCase()
    const currentYear=new Date().getFullYear()%100
    if(!/^\d{12}$/.test(nimValue))return 'Format NIM tidak valid. NIM harus terdiri dari 12 digit angka.'
    const entryYear=Number(nimValue.slice(0,2))
    if(entryYear<15||entryYear>currentYear)return `Tahun masuk pada NIM (${nimValue.slice(0,2)}) tidak valid.`
    const same=(u:AdminUser)=>u.identifier===nimValue||u.email.toLowerCase()===emailKey
    if(activation.some(same))return 'Pendaftaran ini sudah ada dalam antrean aktivasi.'
    if(!activePrograms.includes(v.program))return 'Pilih program studi yang aktif.'
    const match=adminUsers.find(same)
    const sample=match?.identifier===teamIds[0]&&nimValue===teamIds[0]&&emailKey==='maitsa.maulida@student.unsap.ac.id'
    if(match&&!sample)return 'NIM atau email telah digunakan.'
    run(800,sample?'Simulasi berhasil. Akun contoh Maitsa sudah aktif.':'Pendaftaran masuk ke antrean aktivasi.',()=>{
      if(!sample){
        setActivation(old=>[...old,{id:`reg-${Date.now()}`,identifier:nimValue,email:v.email.trim(),name:v.name.trim(),role:'Mahasiswa',unit:v.program,status:'Nonaktif'}])
        setUserPasswords(old=>({...old,[emailKey]:v.password}))
        writeAudit(`Mendaftarkan akun ${v.name.trim()}`,'Menunggu',v.name.trim(),'Mahasiswa')
      }
      go('login')
    })
    return ''
  }
  const resolveLogin=(address:string,password:string):PortalRole|null=>{
    const value=address.trim().toLowerCase()
    const savedPassword=userPasswords[value]
    const validPass=savedPassword?password===savedPassword:password===pass.sample
    if(!validPass)return null
    if(value===quickAccounts.Admin||value===admin.email.toLowerCase())return 'Admin'
    if(activation.some(u=>u.email.toLowerCase()===value))return null
    const user=adminUsers.find(u=>u.email.toLowerCase()===value||(u.id===nip&&value===quickAccounts.Dosen)||(u.id===teamIds[0]&&[quickAccounts.Mahasiswa,'maitsa.maulida@student.unsap.ac.id'].includes(value)))
    return user?.status==='Aktif'?user.role:null
  }
  const setDecision=(p:Project,status:Status,text:string)=>{
    setNotes(o=>({...o,[p.id]:{strength:o[p.id]?.strength||'',suggestion:o[p.id]?.suggestion||'',decision:text}}))
    const entry=queue.find(e=>e.id===p.id)||{id:p.id,code:`PRJ-${p.year}-FTI-${p.score}`}
    setQueue(old=>upsert(old,{...entry,status}))
    setPortfolio(old=>old.map(e=>e.id===p.id?{...e,status}:e))
    if(status==='Disetujui'){
      setApproved(old=>old.includes(p.id)?old:[...old,p.id])
      setVisibility(old=>({...old,[p.id]:true}))
      writeAudit(`Menyetujui ${p.name}`,'Berhasil',lecturer,'Dosen')
      logAlert('Mahasiswa','Verifikasi','Karya berhasil disetujui',p.title,'status',p.id)
      go('approved',p.id)
    } else {
      writeAudit(`Meminta revisi ${p.name}`,'Berhasil',lecturer,'Dosen')
      logAlert('Mahasiswa','Verifikasi','Validator meminta revisi',p.title,'status',p.id)
      go('verification')
    }
  }
  const saveSubmission=(v:Values,status:Status)=>{
    const projectId=id||`karya-${Date.now()}`
    const existing=id?all.find(p=>p.id===id):undefined
    const members=(v.members||'').split(',').map(m=>m.trim().replace(/^\d+\s*-\s*/,'')).filter(Boolean)
    const p:Project={
      id:projectId,
      title:v.title.trim(),
      name:existing?.name||short(v.title,29),
      category:Math.max(0,categories.indexOf(v.category)),
      categoryName:v.category||existing?.categoryName,
      author:profiles.Mahasiswa.name||'Kelompok 4 (Vireon)',
      members:members.length?members:team,
      score:existing?.score||94,
      tech:(v.tools||'').split(',').map(t=>t.trim()).filter(Boolean),
      desc:v.desc||'',
      file:v.file||'Lampiran_Karya_Demo.pdf',
      previewUrl:v.filePreview||existing?.previewUrl,
      year:Number(v.year)||2026,
      visual:existing?.visual||(v.filePreview?'custom':'event'),
      link:v.link,
      contribution:v.contribution
    }
    const item:Entry={id:projectId,code:portfolio.find(e=>e.id===projectId)?.code||`PRJ-${p.year}-${['IOT','UIX','WEB','AID','SEC'][p.category]}-${String(92+custom.length).padStart(3,'0')}`,status}
    setCustom(old=>[p,...old.filter(x=>x.id!==projectId)])
    setPortfolio(old=>upsert(old,item))
    if(status!=='Draft'){
      setQueue(old=>upsert(old,item))
      writeAudit(`Mengajukan ${p.name}`,'Berhasil',profiles.Mahasiswa.name,'Mahasiswa')
      logAlert('Dosen','Verifikasi','Pengajuan karya masuk',p.title,'review',p.id)
    }
    go(status==='Draft'?'portfolio':'status',status==='Draft'?undefined:projectId)
  }
  const markThread=useCallback((thread:string)=>{
    setUnread(old=>old[role]?.includes(thread)?{...old,[role]:old[role].filter(x=>x!==thread)}:old)
  },[role])
  const send=(thread:string,text:string,file?:string)=>{
    setMessages(old=>[...old,{id:Date.now(),thread,sender:role,text,file,at:messageTime()}])
    const recipient=role==='Dosen'?'Mahasiswa':'Dosen'
    setUnread(old=>old[recipient].includes(thread)?old:{...old,[recipient]:[...old[recipient],thread]})
    logAlert(recipient,'Pesan','Pesan baru dari '+(role==='Dosen'?'validator':'mahasiswa'),short(text||file||'',100),'messages')
    notify('Pesan terkirim dalam sesi demo.')
  }
  const profileRole=role==='Dosen'?'Dosen':'Mahasiswa'
  const setProfile=(v:Values)=>setProfiles(o=>({...o,[profileRole]:{...o[profileRole],...v}}))
  let view:ReactNode
  if(publicRole&&policy.maintenance&&!auth)view=<><Heading tag="STATUS PORTAL" title="Portal sedang dalam pemeliharaan" desc="Halaman publik untuk sementara tidak tersedia dalam sesi demo ini."/><Button onClick={()=>go('login')} icon="login">Buka Halaman Masuk</Button></>
  else if(publicRole&&page==='register'&&(!policy.registration||!activePrograms.length))view=<><Heading tag="PENDAFTARAN" title="Pendaftaran sedang ditutup" desc="Hubungi pengelola portal untuk informasi pendaftaran mahasiswa."/><Button onClick={()=>go('login')} icon="back">Kembali ke Masuk</Button></>
  else if(auth)view=<Auth page={page} go={go} run={run} login={(r,userEmail)=>{
    const value=userEmail.trim().toLowerCase()
    const matched=adminUsers.find(u=>u.email.toLowerCase()===value)
    if(matched&&(r==='Mahasiswa'||r==='Dosen')){
      setProfiles(o=>({...o,[r]:{...o[r],name:matched.name,email:matched.email,identifier:matched.identifier,program:matched.unit}}))
    }
    session.current=r
    setExpanded(false)
    navigate({role:r,page:'home'})
  }} notify={notify} programs={activePrograms} registerUser={registerUser} loginRole={resolveLogin}/>
  else if(role==='Admin'&&page!=='detail')view=<Admin page={page} go={go} run={run} notify={notify} logout={logout} admin={admin} users={adminUsers} works={works} audit={audit} activation={activation} categories={registry} programs={programs} policy={policy} pending={awaiting} workTotal={workTotal}
    updateUser={u=>{if(u.id==='admin'){setAdmin(u);writeAudit('Memperbarui profil administrator');return}const previous=adminUsers.find(x=>x.id===u.id);setAdminUsers(old=>previous?old.map(x=>x.id===u.id?u:x):[u,...old]);writeAudit(!previous?`Menambah ${u.name}`:u.reset&&!previous.reset?`Mencatat reset sandi ${u.name}`:`Memperbarui ${u.name}`)}}
    removeUser={u=>{setAdminUsers(old=>old.filter(x=>x.id!==u.id));setUserPasswords(old=>{const next={...old};delete next[u.email.toLowerCase()];return next});writeAudit(`Menghapus ${u.name}`)}}
    activate={u=>{setActivation(old=>old.filter(x=>x.id!==u.id));setAdminUsers(old=>[{...u,status:'Aktif'},...old]);writeAudit(`Mengaktifkan ${u.name}${policy.emails?' · notifikasi email simulasi dicatat':''}`)}}
    visibility={(items,visible)=>{setVisibility(old=>({...old,...Object.fromEntries(items.map(w=>[w.project.id,visible]))}));writeAudit(`${visible?'Menayangkan':'Menyembunyikan'} ${items.map(w=>w.project.name).join(', ')}`)}}
    removeWorks={items=>{const ids=items.map(w=>w.project.id);setDeleted(old=>[...old,...ids]);setQueue(old=>old.filter(e=>!ids.includes(e.id)));setPortfolio(old=>old.filter(e=>!ids.includes(e.id)));setApproved(old=>old.filter(pid=>!ids.includes(pid)));setAlerts(old=>old.filter(a=>!a.project||!ids.includes(a.project)));writeAudit(`Menghapus ${items.map(w=>w.project.name).join(', ')}`)}}
    addCategory={c=>{setRegistry(old=>[...old,c]);writeAudit(`Menambah kategori ${c.name}`)}}
    toggleProgram={p=>{setPrograms(old=>old.map(x=>x.code===p.code?{...x,active:!x.active}:x));writeAudit(`${p.active?'Menonaktifkan':'Mengaktifkan'} ${p.name}`)}}
    savePolicy={p=>{setPolicy(p);writeAudit('Memperbarui pengaturan sistem')}} log={writeAudit}/>
  else if(page==='home')view=publicRole?<PublicHome projects={publicProjects} go={go} search={search} searchSet={setSearch} filter={filter} filterSet={setFilter} students={students} validators={validators} catalog={catalog}/>:<Dashboard role={role} go={go} portfolio={portfolio} queue={queue} find={find} archiveTotal={archiveTotal} name={profiles[profileRole].name}/>
  else if(page==='about')view=<About go={go}/>
  else if(page==='gallery'||page==='archive')view=<Gallery projects={page==='archive'?archiveProjects:publicProjects} go={go} search={page==='archive'?archiveSearch:search} searchSet={page==='archive'?setArchiveSearch:setSearch} filter={page==='archive'?archiveFilter:filter} filterSet={page==='archive'?setArchiveFilter:setFilter} archive={page==='archive'} catalog={catalog}/>
  else if(['detail','review','approved','notes'].includes(page)&&id&&(!all.some(p=>p.id===id)||(publicRole&&!publicProjects.some(p=>p.id===id))))view=<><Heading tag="SKILLSHOWCASE" title="Karya tidak tersedia"/><Button icon="back" onClick={()=>go(role==='Admin'?'admin-works':publicRole?'gallery':'home')}>Kembali</Button></>
  else if(['detail','review','approved','notes'].includes(page))view=<Detail p={detailProject} role={role} mode={page} go={go} run={run} note={notes[detailProject.id]} approve={v=>setDecision(detailProject,'Disetujui',v)} revise={v=>setDecision(detailProject,'Perlu Revisi',v)} save={v=>setNotes(o=>({...o,[detailProject.id]:v}))} notify={notify} approved={approved.includes(detailProject.id)} work={role==='Admin'?works.find(w=>w.project.id===detailProject.id):undefined}/>
  else if(page==='verification')view=<Verification queue={queue} find={find} go={go}/>
  else if(page==='portfolio')view=<Portfolio entries={portfolio} find={find} go={go}/>
  else if(page==='add')view=<AddProject go={go} run={run} save={saveSubmission} notify={notify} draft={id?draftFrom(detailProject):undefined} catalog={catalog}/>
  else if(page==='status')view=<StatusPage entries={portfolio} find={find} go={go} selected={id} notes={notes}/>
  else if(page==='accreditation')view=<Accreditation projects={publicProjects} catalog={catalog} students={students}/>
  else if(page==='messages')view=<Messages role={role} messages={messages} send={send} mark={markThread}/>
  else if(page==='notifications')view=<Notifications alerts={alerts.filter(a=>a.role===role)} markAll={()=>{setAlerts(old=>old.map(a=>a.role===role?{...a,read:true}:a));notify('Semua notifikasi ditandai sudah dibaca.')}} open={a=>{setAlerts(old=>old.map(x=>x.id===a.id?{...x,read:true}:x));go(a.target,a.project)}}/>
  else if(page==='profile')view=<Profile role={role} data={profiles[profileRole]} go={go} run={run} notify={notify} save={setProfile} publicEntries={portfolio.filter(e=>e.status==='Disetujui')} find={find} logout={logout} totals={[['folder',publicProjects.length,'Luaran'],['layers',catalog.length,'Bidang'],['users',students,'Mahasiswa']]}/>
  else if(page==='edit-profile')view=<EditProfile role={role} go={go} run={run} save={setProfile} notify={notify}/>
  else view=<><Heading tag="SKILLSHOWCASE" title="Halaman tidak ditemukan"/><Button icon="back" onClick={()=>go('home')}>Kembali ke Beranda</Button></>
  return <div className="min-h-dvh">
    <Sidebar route={route} expanded={expanded} toggle={()=>setExpanded(o=>!o)} navigate={navigate} logout={logout} pending={awaiting} archives={archiveTotal} unread={unread[role]?.length||0} users={adminUsers.length} works={workTotal} adminName={admin.name} userName={profiles[profileRole].name}/>
    {expanded&&<button type="button" aria-label="Tutup navigasi" onClick={()=>setExpanded(false)} className="fixed inset-0 z-30 bg-[#09291b65] md:hidden"/>}
    <main ref={heading} tabIndex={-1} aria-busy={!!busy} className={`ml-[68px] min-h-dvh px-4 py-6 transition-[margin] duration-500 ease-in-out focus:outline-none sm:px-6 md:px-10 ${expanded?'md:ml-[260px] md:delay-75':''} ${auth?'bg-[radial-gradient(ellipse_at_center,#ddf7ea,transparent_75%)]':''}`}>
      <div key={`${role}-${page}-${id||''}`} className="mx-auto max-w-[1480px] animate-appear">{view}{!auth&&<footer className="mt-8 border-t border-line py-4 text-muted">© 2026 SkillShowcase FTI UNSAP</footer>}</div>
    </main>
    {busy&&<div className="fixed inset-0 z-50 grid place-items-center bg-[#f4f9f6a8] px-4 backdrop-blur-[2px]" role="status"><div className={`${card} flex items-center gap-3 px-5 py-4 font-bold text-forest`}><span className="size-5 animate-spin rounded-full border-2 border-forest border-r-transparent"/>{busy}</div></div>}
    {toast&&<div role="status" className="fixed right-3 bottom-4 left-[80px] z-[60] ml-auto flex w-fit max-w-[calc(100%-96px)] animate-appear items-center gap-2 rounded-xl bg-forest px-4 py-3 font-semibold text-white shadow-lg sm:right-6"><Icon name="info" size={19}/>{toast}<button type="button" aria-label="Tutup notifikasi" onClick={()=>setToast('')} className="-my-2 grid size-11 shrink-0 place-items-center rounded"><Icon name="x" size={17}/></button></div>}
  </div>
}