import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { AutoForm, Avatar, Badge, Button, Heading, Icon, Panel, Search, Stats, Tabs, field, initials } from './App'
import type { FieldSpec, Go, Project, Run, Values } from './App'
import { certificateQr, csv, downloadFile, pdf, xlsx, zipFiles } from './admin-exports'

const userRoles = ['Mahasiswa','Dosen'] as const
type UserRole = typeof userRoles[number] | 'Admin'
export type AdminUser = { id:string; name:string; identifier:string; email:string; role:UserRole; unit:string; status:'Aktif'|'Nonaktif'; reset?:boolean }
export type Policy = { registration:boolean; verification:boolean; emails:boolean; maintenance:boolean }
export type Audit = { id:string; at:number; name:string; role:string; action:string; ip:string; status:string }
export type RegistryCategory = { name:string; description:string }
export type Program = { name:string; code:string; cpl:string; active:boolean }
export type WorkState = 'Disetujui'|'Menunggu'|'Perlu Revisi'|'Diarsipkan'|'Draft'
export type AdminWork = { project:Project; category:string; status:WorkState; visible:boolean }
export const adminIdentity:AdminUser = {id:'admin',name:'Admin FTI UNSAP',identifier:'ADM-FTI-001',email:'admin@unsap.ac.id',role:'Admin',unit:'FTI UNSAP',status:'Aktif'}
export const originalPolicy:Policy = {registration:true,verification:true,emails:true,maintenance:false}
export const initialPrograms:Program[] = [
  {name:'S1 Informatika',code:'IF',cpl:'CPL-02 · CPL-04 · CPL-06 · CPL-09',active:true},
  {name:'S1 Sistem Informasi',code:'SI',cpl:'CPL-02 · CPL-05 · CPL-08',active:true},
  {name:'D3 Manajemen Informatika',code:'MI',cpl:'CPL-01 · CPL-03 · CPL-06',active:true},
]
export const initialCategories:RegistryCategory[] = [
  {name:'UI/UX Design',description:'Riset pengguna, desain antarmuka, dan prototipe.'},
  {name:'IoT & Hardware',description:'Sistem tertanam, sensor, dan otomasi.'},
  {name:'Web & Mobile App',description:'Produk web, aplikasi seluler, dan layanan digital.'},
  {name:'AI & Data Science',description:'Analisis data dan pembelajaran mesin.'},
  {name:'Cyber Security',description:'Audit defensif dan pengamanan sistem.'},
  {name:'Game & Multimedia',description:'Gim, animasi, dan pengalaman interaktif.'},
]
const makeUser=(name:string,identifier:string,role:UserRole,unit:string,status:AdminUser['status']='Aktif'):AdminUser=>({id:identifier,name,identifier,role,unit,status,email:`${name.toLowerCase().replace(/[^a-z ]/g,'').trim().replace(/\s+/g,'.')}@${role==='Mahasiswa'?'student.':''}unsap.ac.id`})
export const initialUsers:AdminUser[]=[
  {...makeUser('Prof. Dr. Ir. Ahmad Sudirman, M.T.','197804122003121002','Dosen','S1 Informatika'),email:'ahmad.sudirman@unsap.ac.id'},
  makeUser('Dr. Ir. Hendra Gunawan, M.T.','198003162006041001','Dosen','S1 Sistem Informasi'),
  {...makeUser('Maitsa Maulida A.','211102045','Mahasiswa','S1 Informatika'),email:'maitsa@student.unsap.ac.id'},
  makeUser('Kireina Naira R.','211102018','Mahasiswa','S1 Informatika'),
  makeUser('Sonnya Galibah S.','211102031','Mahasiswa','S1 Informatika'),
  makeUser('M. Fazril Budiman','211102024','Mahasiswa','S1 Sistem Informasi'),
  makeUser('Wildan Aldiansyah','211102049','Mahasiswa','S1 Informatika'),
]
export function initialAudit():Audit[] {
  const now=Date.now()
  return [
    {id:'seed-1',at:now-28*60000,name:'Prof. Ahmad Sudirman',role:'Dosen',action:'Prof. Ahmad Sudirman menyetujui PuskesmasKu',ip:'192.0.2.24',status:'Berhasil'},
    {id:'seed-2',at:now-96*60000,name:'Maitsa Maulida A.',role:'Mahasiswa',action:'Maitsa Maulida A. mengunggah revisi',ip:'192.0.2.67',status:'Berhasil'},
    {id:'seed-3',at:now-4*3600000,name:'Sistem',role:'Otomatis',action:'Backup otomatis selesai',ip:'—',status:'Berhasil'},
  ]
}
const time=(at:number)=>new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short'}).format(at)
const lower=(s:string)=>s.trim().toLowerCase()
const workNames:Record<string,string>={puskesmas:'PuskesmasKu',fertigasi:'IoT Smart Fertigasi',event:'Event UMKM',buku:'Rekomendasi Buku',keamanan:'Automated Pentest',hidroponik:'Hidroponik Perkotaan'}
const periodNow='2026/2027', periodPrevious='2025/2026'
const section='ADMINISTRASI · FTI UNSAP'
const userTone=(role:UserRole)=>role==='Admin'?'violet':role==='Dosen'?'blue':'green'
const workTone=(status:WorkState)=>status==='Disetujui'?'green':status==='Perlu Revisi'?'amber':status==='Menunggu'?'blue':'gray'
const asUserValues=(user:AdminUser):Values=>({name:user.name,identifier:user.identifier,email:user.email,role:user.role,unit:user.unit,status:user.status})

type AdminProps = {
  page:string; go:Go; run:Run; notify:(message:string)=>void; logout:()=>void;
  admin:AdminUser; users:AdminUser[]; activation:AdminUser[]; works:AdminWork[]; audit:Audit[]; categories:RegistryCategory[]; programs:Program[]; policy:Policy;
  pending:number; workTotal:number;
  updateUser:(user:AdminUser)=>void; removeUser:(user:AdminUser)=>void; activate:(user:AdminUser)=>void;
  visibility:(works:AdminWork[],visible:boolean)=>void; removeWorks:(works:AdminWork[])=>void;
  addCategory:(category:RegistryCategory)=>void; toggleProgram:(program:Program)=>void; savePolicy:(policy:Policy)=>void;
  log:(action:string,status?:string)=>void;
}

function Dialog({title,desc,close,children}:{title:string;desc?:string;close:()=>void;children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{
    const dialog=ref.current, before=document.activeElement
    dialog?.showModal()
    return ()=>{
      dialog?.close()
      if(before instanceof HTMLElement&&before.isConnected)before.focus()
    }
  },[])
  return <dialog ref={ref} aria-labelledby="admin-dialog-title" onCancel={e=>{e.preventDefault();close()}} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-line bg-white p-5 text-ink shadow-xl backdrop:bg-[#09291b80] sm:p-6">
    <div className="mb-4 flex items-start justify-between gap-2"><div><h2 id="admin-dialog-title" className="pt-1 text-xl font-extrabold">{title}</h2>{desc&&<p className="mt-1 text-muted">{desc}</p>}</div><IconAction icon="x" label="Tutup dialog" action={close}/></div>
    {children}
  </dialog>
}
function IconAction({icon,label,action,disabled=false}:{icon:string;label:string;action:()=>void;disabled?:boolean}) {
  return <button title={label} aria-label={label} type="button" onClick={action} disabled={disabled} className="grid size-11 shrink-0 place-items-center rounded-xl text-forest hover:bg-mint disabled:cursor-not-allowed disabled:text-muted disabled:opacity-65"><Icon name={icon} size={17}/></button>
}
function Confirm({title,desc,label,close,accept}:{title:string;desc:string;label:string;close:()=>void;accept:()=>void}) {
  return <Dialog title={title} desc={desc} close={close}><div className="mt-5 flex flex-wrap justify-end gap-2"><Button tone="white" onClick={close}>Batal</Button><Button onClick={accept}>{label}</Button></div></Dialog>
}
function Table({headers,children,empty,min='min-w-[700px]'}:{headers:ReactNode[];children:ReactNode;empty?:boolean;min?:string}) {
  return <><div tabIndex={0} role="region" aria-label={typeof headers[0]==='string'?`Tabel ${headers[0]}`:'Tabel data karya'} className="overflow-x-auto rounded-xl border border-line"><table className={`w-full ${min} text-left`}><thead className="bg-canvas text-muted"><tr>{headers.map((h,i)=><th key={i} scope="col" className="px-3 py-3 font-bold">{h}</th>)}</tr></thead><tbody className="divide-y divide-line">{children}</tbody></table></div>{empty&&<p className="p-4 text-muted">Tidak ada data yang cocok.</p>}</>
}
function Switch({checked,label,toggle}:{checked:boolean;label:string;toggle:()=>void}) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={toggle} className="grid size-11 shrink-0 place-items-center rounded-lg"><span className={`relative h-6 w-10 rounded-full border transition ${checked?'border-forest bg-forest':'border-muted bg-[#e4ece7]'}`}><span className={`absolute top-[3px] size-4 rounded-full border border-line bg-white transition-all ${checked?'left-[19px]':'left-[3px]'}`}/></span></button>
}
function MetricBar({label,value,max,color='bg-forest'}:{label:string;value:number;max:number;color?:string}) {
  return <div><div className="mb-1 flex justify-between gap-2"><span>{label}</span><strong>{value}</strong></div><div className="h-2 rounded-full bg-[#e3efe8]"><div className={`h-2 rounded-full ${color}`} style={{width:`${Math.min(100,value/max*100)}%`}}/></div></div>
}
function AdminHome({data}:{data:AdminProps}) {
  const counts=userRoles.map(r=>data.users.filter(u=>u.role===r).length)
  const admin=data.admin
  const periods=[
    {name:'2024',count:data.works.filter(w=>w.project.year===2024).length},
    {name:'2025',count:data.works.filter(w=>w.project.year===2025).length},
    {name:'2026',count:data.works.filter(w=>w.project.year===2026).length},
  ]
  return <>
    <section className="relative isolate mb-5 overflow-hidden rounded-[24px] bg-[#073e2d] p-5 text-white sm:p-8 lg:p-9">
      <svg aria-hidden="true" viewBox="0 0 490 260" className="absolute -top-4 right-0 -z-10 hidden h-[calc(100%+32px)] w-auto text-[#9af0bc] sm:block"><defs><pattern id="admin-dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" opacity=".27"/></pattern></defs><rect width="490" height="260" fill="url(#admin-dots)"/><g fill="none" stroke="currentColor" opacity=".27"><circle cx="370" cy="145" r="78"/><circle cx="370" cy="145" r="101"/><circle cx="370" cy="145" r="126"/><path d="M250 145h239M370 20v238"/></g><path d="m370 86 42 19v31c0 27-17 47-42 61-25-14-42-34-42-61v-31z" fill="#146448" stroke="#94dfb4" strokeWidth="1.5"/><path d="m352 140 12 12 24-25" fill="none" stroke="#c9f5d9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#89d4ac70] bg-[#16523d] px-3 py-1.5 text-xs font-bold tracking-widest text-[#ddf7ea]"><span className="size-2 rounded-full bg-[#9af0bc]"/> SISTEM {data.policy.maintenance?'PEMELIHARAAN':'AKTIF'} · TA 2026/2027</div>
      <h1 className="max-w-2xl text-[clamp(1.7rem,4vw,3rem)] leading-tight font-extrabold tracking-tight">Halo, {admin.name}!</h1>
      <p className="mt-2 max-w-lg text-[#ddf7ea]">Kelola akun, kurasi publikasi, dan pantau operasional portal akademik.</p>
      <div className="mt-4 flex flex-wrap gap-2"><Badge><Icon name="check" size={13}/> Server: Online</Badge><Badge><Icon name="layers" size={13}/> Sinkronisasi PDDIKTI: Aktif</Badge><span className="self-center text-xs font-semibold text-[#ddf7ea]">Indikator demo</span></div>
    </section>
    <Stats items={[[ 'users',data.users.length,'Total Pengguna',`${counts[0]} Mahasiswa • ${counts[1]} Dosen`],['folder',data.workTotal,'Total Karya'],['clock',data.pending,'Menunggu Verifikasi'],['layers',data.categories.length,'Kategori Aktif']]}/>
    <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
      <div className="min-w-0 space-y-5">
        <Panel title="Statistik Pengguna & Karya">
          <div className="space-y-3"><MetricBar label="Pengguna terdaftar" value={data.users.length} max={Math.max(1,data.users.length,data.workTotal)}/>{periods.map(({name,count})=><div key={name}><MetricBar label={`Karya · ${name}`} value={count} max={Math.max(1,data.users.length,data.workTotal)} color="bg-[#68a98a]"/></div>)}</div>
        </Panel>
        <Panel title="Antrean Akun Baru Perlu Aktivasi">{data.activation.length?<ul className="divide-y divide-line">{data.activation.map(user=><li key={user.id} className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"><Avatar name={initials(user.name)}/><div className="min-w-24 flex-1"><strong>{user.name}</strong><p className="text-muted">{user.identifier} · {user.unit}</p></div><Button tone="mint" icon="check" onClick={()=>data.run(500,'Akun demo berhasil diaktifkan.',()=>data.activate(user))}>Aktifkan</Button></li>)}</ul>:<p className="text-muted">Tidak ada akun yang menunggu aktivasi.</p>}</Panel>
      </div>
      <div className="min-w-0 space-y-5"><Panel title="Aktivitas Sistem Terbaru"><ul className="space-y-4">{data.audit.slice(0,4).map(item=><li key={item.id} className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint text-forest"><Icon name="clock" size={16}/></span><div><strong>{item.action}</strong><p className="mt-1 text-muted">{time(item.at)}</p></div></li>)}</ul><Button className="mt-3" tone="quiet" after="arrow" onClick={()=>data.go('admin-log')}>Buka Log Aktivitas</Button></Panel>
        <Panel title="Status Penyimpanan & Backup"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><span>Penyimpanan demo</span><strong>28,6 / 50 GB</strong></div><progress aria-label="Pemakaian penyimpanan demo" className="mb-3 h-2.5 w-full accent-forest" max={50} value={28.6}/><div className="flex items-center justify-between gap-2 border-t border-line pt-3"><span className="text-muted">Cadangan terakhir</span><Badge>Berhasil</Badge></div></Panel>
      </div>
    </div>
  </>
}

function UserEditor({data,user,close,profile=false}:{data:AdminProps;user?:AdminUser;close:()=>void;profile?:boolean}) {
  const [error,setError]=useState('')
  const units=[...data.programs.filter(p=>p.active||p.name===user?.unit).map(p=>p.name),'FTI UNSAP']
  const fields:FieldSpec[]=[
    {key:'name',label:'Nama lengkap',sample:'Rania Aulia Rahman'},
    {key:'identifier',label:'NIM / NIP / ID staf',sample:'261102108'},
    {key:'email',label:'Email kampus',sample:'rania.aulia@student.unsap.ac.id',type:'email'},
    {key:'unit',label:'Prodi / Unit',sample:units[0],type:'select',options:units},
    ...(!profile?[{key:'role',label:'Peran',sample:'Mahasiswa',type:'select' as const,options:[...userRoles]},{key:'status',label:'Status',sample:'Aktif',type:'select' as const,options:['Aktif','Nonaktif']}]:[]),
  ]
  return <Dialog close={close} title={profile?'Edit Profil':user?'Edit Pengguna':'Tambah Pengguna'} desc={user?'Perbarui data pengguna di sesi demo.':'Klik setiap kolom kosong untuk mengisi data contoh. Semua kolom wajib diisi.'}><AutoForm initial={user?asUserValues(user):{}} fields={fields} onSubmit={values=>{
    if(!fields.every(f=>values[f.key]?.trim()))return setError('Lengkapi semua kolom pengguna.')
    if(data.users.some(u=>u.id!==user?.id&&(lower(u.identifier)===lower(values.identifier)||lower(u.email)===lower(values.email)))||data.activation.some(u=>lower(u.identifier)===lower(values.identifier)||lower(u.email)===lower(values.email)))return setError('NIM, NIP, ID staf, atau email sudah digunakan.')
    const next:AdminUser={id:user?.id||`user-${Date.now()}`,name:values.name.trim(),email:values.email.trim(),identifier:values.identifier.trim(),unit:values.unit,role:user?.id==='admin'?'Admin':values.role as UserRole,status:user?.id==='admin'?'Aktif':values.status as AdminUser['status'],reset:user?.reset}
    close()
    data.run(600,user?'Data pengguna diperbarui.':'Pengguna baru berhasil ditambahkan.',()=>data.updateUser(next))
  }}>{()=> <>{error&&<p role="alert" className="rounded-xl bg-[#fff1d6] p-3 text-[#80520b]">{error}</p>}<div className="flex flex-wrap justify-end gap-2"><Button tone="white" onClick={close}>Batal</Button><Button type="submit" icon="check">{profile?'Simpan Profil':'Simpan Pengguna'}</Button></div></>}</AutoForm></Dialog>
}
function AdminUsers({data}:{data:AdminProps}) {
  const [search,setSearch]=useState(''),[tab,setTab]=useState('Semua')
  const [target,setTarget]=useState<{mode:'add'|'edit'|'reset'|'remove';user?:AdminUser}>()
  const count=(key:string)=>key==='Semua'?data.users.length:data.users.filter(u=>u.role===key).length
  const format=(key:string)=>`${key} (${count(key)})`
  const filtered=data.users.filter(u=>(tab==='Semua'||tab===u.role)&&lower(`${u.name} ${u.identifier} ${u.email}`).includes(lower(search)))
  const close=()=>setTarget(undefined)
  return <><Heading tag={section} title="Kelola Pengguna" desc="Kelola akun mahasiswa dan dosen dalam direktori FTI UNSAP." action={<Button icon="plus" onClick={()=>setTarget({mode:'add'})}>Tambah Pengguna</Button>}/>
    <Panel><div className="mb-4 space-y-3"><Search label="Cari pengguna" value={search} change={setSearch} placeholder="Cari nama, NIM, atau NIP…"/><Tabs items={['Semua',...userRoles].map(format)} value={format(tab)} change={v=>setTab(v.split(' (')[0])}/></div>
    <Table headers={['Nama & Identitas','Peran','Prodi / Unit','Status','Aksi']} empty={!filtered.length}>
      {filtered.map(user=><tr key={user.id} className="hover:bg-canvas"><td className="px-3 py-2"><div className="flex items-center gap-2.5"><Avatar name={initials(user.name)}/><div><strong>{user.name}</strong><p className="text-muted">{user.identifier}</p></div></div></td><td className="px-3 py-2"><Badge color={userTone(user.role)}>{user.role}</Badge></td><td className="px-3 py-2">{user.unit}</td><td className="px-3 py-2"><Badge color={user.status==='Aktif'?'green':'gray'}>{user.status}</Badge>{user.reset&&<p className="mt-1 text-muted">Reset tercatat</p>}</td><td className="px-3 py-2"><div className="flex"><IconAction icon="edit" label={`Edit ${user.name}`} action={()=>setTarget({mode:'edit',user})}/><IconAction icon="key" label={`Reset sandi ${user.name}`} action={()=>setTarget({mode:'reset',user})}/><IconAction icon="trash" label={`Hapus ${user.name}`} action={()=>setTarget({mode:'remove',user})}/></div></td></tr>)}
    </Table><p aria-live="polite" className="mt-4 font-semibold text-muted">{filtered.length} hasil • Halaman 1 dari 1</p></Panel>
    {target&&(target.mode==='add'||target.mode==='edit'?<UserEditor data={data} user={target.user} close={close}/>:target.user&&<Confirm close={close} title={target.mode==='remove'?'Hapus Pengguna?':'Reset Sandi?'} desc={target.mode==='remove'?`${target.user.name} akan dihapus dari direktori sesi ini.`:`Tandai permintaan reset untuk ${target.user.name}. Tidak ada email atau kata sandi sungguhan yang dikirim.`} label={target.mode==='remove'?'Hapus Pengguna':'Reset Sandi'} accept={()=>{const user=target.user!, remove=target.mode==='remove';close();data.run(500,remove?'Pengguna dihapus.':'Permintaan reset sandi dicatat.',()=>remove?data.removeUser(user):data.updateUser({...user,reset:true}))}}/>)}
  </>
}

function AdminWorks({data}:{data:AdminProps}) {
  const [query,setQuery]=useState(''),[category,setCategory]=useState(''),[tab,setTab]=useState('Semua'),[picked,setPicked]=useState<string[]>([])
  const [bulk,setBulk]=useState(false),[remove,setRemove]=useState<AdminWork[]>()
  const tabs=[`Semua (${data.workTotal})`,'Disetujui','Menunggu','Perlu Revisi','Diarsipkan','Draft']
  const rows=data.works.filter(w=>(tab==='Semua'||w.status===tab)&&(!category||w.category===category)&&lower(`${w.project.title} ${workNames[w.project.id]||w.project.name} ${w.project.author}`).includes(lower(query)))
  const selected=rows.filter(w=>picked.includes(w.project.id))
  const toggle=(id:string)=>setPicked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])
  function changeVisibility(items:AdminWork[],visible:boolean){
    const allowed=items.filter(w=>w.visible!==visible&&(!visible||(!data.policy.verification||w.status==='Disetujui'||w.status==='Diarsipkan')))
    setBulk(false)
    if(!allowed.length)return data.notify(visible?'Tidak ada karya yang dapat ditayangkan. Periksa status verifikasi dosen.':'Karya terpilih sudah disembunyikan.')
    data.run(500,`${allowed.length} karya ${visible?'ditayangkan':'disembunyikan'}.${allowed.length<items.length?' Karya lain tidak diubah.':''}`,()=>{data.visibility(allowed,visible);setPicked([])})
  }
  return <><Heading tag={section} title="Kelola Karya" desc="Kelola status tayang dan arsip karya. Tabel menampilkan sampel master data yang dapat diubah di sesi demo."/>
    <Panel><div className="mb-4 flex flex-wrap items-center gap-3"><div className="min-w-32 flex-1"><Search value={query} change={s=>{setQuery(s);setPicked([])}} placeholder="Cari karya atau kreator…"/></div><select aria-label="Kategori karya" value={category} onChange={e=>{setCategory(e.target.value);setPicked([])}} className={`${field} w-auto max-w-full`}><option value="">Semua kategori</option>{data.categories.map(c=><option key={c.name}>{c.name}</option>)}</select></div>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><Tabs items={tabs} value={tab==='Semua'?tabs[0]:tab} change={v=>{setTab(v.startsWith('Semua (')?'Semua':v);setPicked([])}}/><Button tone="white" icon="layers" disabled={!selected.length} onClick={()=>setBulk(true)}>Aksi Massal{selected.length?` (${selected.length})`:''}</Button></div>
    <Table headers={[<label className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-mint"><input type="checkbox" aria-label="Pilih semua karya yang ditampilkan" className="size-5 accent-forest" disabled={!rows.length} checked={!!rows.length&&selected.length===rows.length} onChange={e=>setPicked(e.target.checked?rows.map(w=>w.project.id):[])}/></label>,'Karya','Kategori','Status','Tayangan','Aksi']} empty={!rows.length} min="min-w-[840px]">
      {rows.map(w=><tr key={w.project.id} className={picked.includes(w.project.id)?'bg-canvas':undefined}><td className="px-3"><label className="grid size-11 cursor-pointer place-items-center rounded-lg hover:bg-mint"><input type="checkbox" aria-label={`Pilih ${w.project.name}`} className="size-5 accent-forest" checked={picked.includes(w.project.id)} onChange={()=>toggle(w.project.id)}/></label></td><td className="max-w-65 px-3 py-2.5"><strong>{workNames[w.project.id]||w.project.name}</strong><p className="mt-1 text-muted">{w.project.author} · {w.project.year}</p></td><td className="px-3">{w.category}</td><td className="px-3"><Badge color={workTone(w.status)}>{w.status}</Badge></td><td className="px-3"><Badge color={w.visible?'green':'gray'}>{w.visible?'Tayang':'Disembunyikan'}</Badge></td><td className="px-3"><div className="flex items-center"><Button tone="quiet" className="px-2" onClick={()=>data.go('detail',w.project.id)}>Lihat Detail</Button><Button tone="quiet" className="px-2" onClick={()=>changeVisibility([w],!w.visible)}>{w.visible?'Sembunyikan':'Tayangkan'}</Button><IconAction icon="trash" label={`Hapus ${w.project.name}`} action={()=>setRemove([w])}/></div></td></tr>)}
    </Table></Panel>
    {bulk&&<Dialog title="Aksi Massal" desc={`${selected.length} karya dipilih. Pilih tindakan untuk karya terpilih.`} close={()=>setBulk(false)}><div className="flex flex-wrap gap-2"><Button tone="mint" icon="eye" onClick={()=>changeVisibility(selected,true)}>Tayangkan</Button><Button tone="white" onClick={()=>changeVisibility(selected,false)}>Sembunyikan</Button><Button tone="white" icon="trash" onClick={()=>{setBulk(false);setRemove(selected)}}>Hapus</Button></div></Dialog>}
    {remove&&<Confirm title="Hapus Karya?" desc={`${remove.length} karya akan dihapus dari master data, portofolio, antrean, dan galeri demo.`} label="Hapus Karya" close={()=>setRemove(undefined)} accept={()=>{const items=remove;setRemove(undefined);data.run(500,'Karya terpilih dihapus.',()=>{data.removeWorks(items);setPicked([])})}}/>}
  </>
}
function Catalog({data}:{data:AdminProps}) {
  const [open,setOpen]=useState(false),[error,setError]=useState('')
  const fields:FieldSpec[]=[{key:'name',label:'Nama kategori',sample:'Komputasi Awan & DevOps'},{key:'description',label:'Deskripsi kategori',type:'textarea',sample:'Infrastruktur awan, kontainer, dan otomasi penyebaran aplikasi.'}]
  return <><Heading tag={section} title="Kategori & Program Studi" desc="Atur bidang portofolio dan program studi yang tersedia untuk pendaftaran."/><div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
    <Panel title="Daftar Kategori Karya"><ul className="divide-y divide-line">{data.categories.map((c,i)=><li key={c.name} className="flex items-start gap-2.5 py-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint text-forest"><Icon name={['grid','layers','code','chart','shield','star'][i%6]} size={18}/></span><div className="min-w-0 flex-1"><h3 className="font-extrabold break-words">{c.name}</h3><p className="mt-1 text-muted">{c.description}</p></div><Badge>{data.works.filter(w=>w.category===c.name).length} karya</Badge></li>)}</ul><Button icon="plus" className="mt-3" onClick={()=>{setError('');setOpen(true)}}>Tambah Kategori</Button></Panel>
    <Panel title="Daftar Program Studi & CPL"><ul className="space-y-3">{data.programs.map(p=><li key={p.code} className="flex items-center gap-2.5 rounded-xl border border-line bg-canvas p-3"><Avatar name={p.code}/><div className="min-w-0 flex-1"><h3 className="font-extrabold">{p.name}</h3><p className="my-1 text-muted">{p.cpl}</p><Badge color={p.active?'green':'gray'}>{p.active?'Aktif':'Nonaktif'}</Badge></div><Switch label={`Status aktif ${p.name}`} checked={p.active} toggle={()=>data.run(500,`Program studi ${p.active?'dinonaktifkan':'diaktifkan'}.`,()=>data.toggleProgram(p))}/></li>)}</ul></Panel></div>
    {open&&<Dialog close={()=>setOpen(false)} title="Tambah Kategori" desc="Klik kolom kosong untuk mengisi data contoh."><AutoForm fields={fields} onSubmit={v=>{
      if(!v.name?.trim()||!v.description?.trim())return setError('Isi nama dan deskripsi kategori.')
      if(data.categories.some(c=>lower(c.name)===lower(v.name)))return setError('Nama kategori sudah digunakan.')
      setOpen(false);data.run(600,'Kategori baru ditambahkan.',()=>data.addCategory({name:v.name.trim(),description:v.description.trim()}))
    }}>{()=> <>{error&&<p role="alert" className="text-[#80520b]">{error}</p>}<Button type="submit" icon="check">Simpan Kategori</Button></>}</AutoForm></Dialog>}
  </>
}
function Reports({data}:{data:AdminProps}) {
  const [period,setPeriod]=useState(periodNow)
  const latest=period===periodNow
  const works=data.works.filter(w=>w.visible&&(latest||w.project.year<=2025))
  const users=data.users.filter(u=>latest||!u.identifier.startsWith('26'))
  const students=users.filter(u=>u.role==='Mahasiswa'&&u.status==='Aktif').length
  const total=works.length
  const rows=[['Karya','Kategori','Kreator','Skor','Tahun','Status'],...works.map(w=>[w.project.title,w.category,w.project.author,String(w.project.score),String(w.project.year),w.status])]
  const suffix=period.replace('/','-')
  function exportFile(kind:'xlsx'|'pdf'|'csv'|'zip'){
    data.run(600,`Berkas ${kind.toUpperCase()} siap diunduh.`,()=>{
      if(kind==='xlsx')downloadFile(`Rekap_Karya_${suffix}.xlsx`,xlsx(rows),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      if(kind==='pdf')downloadFile(`Rekap_Karya_${suffix}.pdf`,pdf('Rekap Karya Akreditasi',[`Tahun Akademik ${period} | ${total} karya (rekap) | ${works.length} karya dalam sampel`,'',...rows.slice(1).map(row=>row.join(' | '))]),'application/pdf')
      if(kind==='csv')downloadFile(`Data_Pengguna_${suffix}.csv`,csv([['Nama','NIM / NIP / ID staf','Email','Peran','Prodi / Unit','Status'],...users.map(u=>[u.name,u.identifier,u.email,u.role,u.unit,u.status])]),'text/csv;charset=utf-8')
      if(kind==='zip'){
        const files:Record<string,string>={'README.txt':`SkillShowcase - Arsip Sertifikat Demo\nTahun akademik: ${period}\nBerkas ini bukan bukti validasi LPPM resmi.\n`}
        works.filter(w=>w.status==='Disetujui').forEach((w,i)=>{
          const code=`LPPM-${w.project.year}-${['IOT','UIX','WEB','AID','SEC'][w.project.category]||'FTI'}-${String(i+1).padStart(3,'0')}`
          files[`Sertifikat_${w.project.id}.pdf`]=pdf('Sertifikat Publikasi LPPM',[w.project.title,w.project.author,`Kode demo: ${code}`],certificateQr(code))
        })
        downloadFile(`Arsip_Sertifikat_LPPM_${suffix}.zip`,zipFiles(files),'application/zip')
      }
      data.log(`Mengekspor laporan ${kind.toUpperCase()} TA ${period}`)
    })
  }
  return <><Heading tag={section} title="Laporan & Ekspor" desc="Unduh rekap luaran, direktori pengguna, dan arsip sertifikat contoh." action={<label className="font-bold text-muted">Tahun Akademik<select value={period} onChange={e=>setPeriod(e.target.value)} className={`${field} mt-1`}><option value={periodNow}>TA {periodNow}</option><option value={periodPrevious}>TA {periodPrevious}</option></select></label>}/><Stats items={[['shield',total,'Karya Sah'],['users',students,'Mahasiswa Aktif'],['chart',latest?'92.4%':'88.6%','Ketercapaian CPL']]}/>
    <div className="mt-5 grid gap-4 xl:grid-cols-3">{([
      ['chart','Rekap Karya Akreditasi','Ringkasan skor, kategori, dan status karya dalam sampel yang dipublikasikan.',['xlsx','pdf']],
      ['users','Data Pengguna & Kurator','Direktori akun dan peran untuk periode yang dipilih.',['csv']],
      ['shield','Arsip Sertifikat QR LPPM','Arsip PDF dengan QR demo untuk karya tayang yang telah disetujui.',['zip']],
    ] as const).map(([icon,title,desc,kinds])=><Panel key={title} className="flex flex-col"><span className="mb-3 grid size-11 place-items-center rounded-xl bg-mint text-forest"><Icon name={icon}/></span><h2 className="text-lg font-extrabold">{title}</h2><p className="mt-2 mb-4 flex-1 text-muted">{desc}</p><div className="flex flex-wrap gap-2">{kinds.map(k=><Button key={k} tone="mint" icon="download" onClick={()=>exportFile(k)}>Unduh {k==='xlsx'?'Excel':k.toUpperCase()}</Button>)}</div></Panel>)}</div>
  </>
}
function Logs({data}:{data:AdminProps}) {
  const [query,setQuery]=useState('')
  const visible=data.audit.filter(a=>lower(`${a.name} ${a.role} ${a.action} ${a.status} ${a.ip}`).includes(lower(query)))
  return <><Heading tag={section} title="Log Aktivitas" desc="Jejak perubahan dan tindakan administratif, dari yang terbaru." action={<Button tone="white" icon="settings" onClick={()=>data.go('admin-settings')}>Pengaturan Sistem</Button>}/><Panel><div className="mb-4"><Search label="Cari aktivitas" value={query} change={setQuery} placeholder="Cari nama, peran, atau tindakan…"/></div><Table headers={['Waktu','Pengguna','Peran','Tindakan','IP','Status']} empty={!visible.length}>{visible.map(a=><tr key={a.id}><td className="px-3 py-3 text-muted">{time(a.at)}</td><td className="px-3 py-3 font-bold">{a.name}</td><td className="px-3 py-3">{a.role}</td><td className="px-3 py-3">{a.action}</td><td className="px-3 py-3 text-muted">{a.ip}</td><td className="px-3 py-3"><Badge color={a.status==='Berhasil'?'green':'blue'}>{a.status}</Badge></td></tr>)}</Table></Panel></>
}
function Settings({data}:{data:AdminProps}) {
  const [draft,setDraft]=useState(data.policy)
  const items:[keyof Policy,string,string][]=[
    ['registration','Izinkan Registrasi Mahasiswa Baru','Buka formulir daftar untuk mahasiswa dan masukkan pendaftar ke antrean aktivasi.'],
    ['verification','Wajib Verifikasi Dosen Sebelum Tayang','Blokir penayangan karya yang belum mendapat persetujuan dosen.'],
    ['emails','Notifikasi Email Otomatis','Catat notifikasi email simulasi saat akun diaktifkan. Tidak ada email yang dikirim.'],
    ['maintenance','Mode Pemeliharaan (Maintenance)','Jeda akses halaman publik; administrator tetap dapat mengakses ruang kerja melalui halaman Masuk.'],
  ]
  return <><Heading tag={section} title="Pengaturan Sistem" desc="Kelola kebijakan akses, publikasi, dan pemberitahuan untuk sesi demo." action={<Button tone="white" icon="clock" onClick={()=>data.go('admin-log')}>Lihat Log Aktivitas</Button>}/><Panel title="Kebijakan Portal" className="max-w-4xl"><ul className="divide-y divide-line">{items.map(([key,title,desc])=><li key={key} className="flex items-center gap-3 py-4 first:pt-0"><div className="min-w-0 flex-1"><h3 className="font-extrabold">{title}</h3><p className="mt-1 text-muted">{desc}</p></div><Switch label={title} checked={draft[key]} toggle={()=>setDraft(o=>({...o,[key]:!o[key]}))}/></li>)}</ul><Button className="mt-3" icon="check" onClick={()=>data.run(500,'Pengaturan sistem tersimpan.',()=>data.savePolicy(draft))}>Simpan Pengaturan</Button></Panel></>
}
function AdminProfile({data}:{data:AdminProps}) {
  const [open,setOpen]=useState(false)
  const user=data.admin
  return <><Heading tag={section} title="Profil Saya" desc="Identitas dan hak akses administrator demo."/><div className="grid gap-4 lg:grid-cols-[1fr_1.6fr]"><Panel><Avatar name="AD" large/><h2 className="mt-3 text-xl font-extrabold">{user.name}</h2><p className="mt-1 text-muted">Super Administrator</p><div className="mt-3"><Badge>Admin Aktif</Badge></div><div className="mt-4 flex flex-wrap gap-2"><Button icon="edit" onClick={()=>setOpen(true)}>Edit Profil</Button><Button tone="white" icon="login" onClick={data.logout}>Keluar</Button></div></Panel><Panel title="Informasi Akun"><dl className="divide-y divide-line">{[['ID Administrator',user.identifier],['Email',user.email],['Unit',user.unit],['Hak akses','Kelola pengguna, karya, dan kebijakan portal demo']].map(([k,v])=><div className="py-3 first:pt-0" key={k}><dt className="font-bold">{k}</dt><dd className="mt-1 break-words text-muted">{v}</dd></div>)}</dl></Panel></div>{open&&<UserEditor data={data} user={user} profile close={()=>setOpen(false)}/>}</>
}
export default function Admin(data:AdminProps) {
  switch(data.page){
    case 'home':return <AdminHome data={data}/>
    case 'admin-users':return <AdminUsers data={data}/>
    case 'admin-works':return <AdminWorks data={data}/>
    case 'admin-catalog':return <Catalog data={data}/>
    case 'admin-reports':return <Reports data={data}/>
    case 'admin-log':return <Logs data={data}/>
    case 'admin-settings':return <Settings data={data}/>
    case 'profile':return <AdminProfile data={data}/>
    default:return <><Heading tag={section} title="Halaman tidak ditemukan"/><Button icon="back" onClick={()=>data.go('home')}>Kembali ke Beranda</Button></>
  }
}
