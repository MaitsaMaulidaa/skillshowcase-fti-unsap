const encoder = new TextEncoder()
const bytes = (text: string) => encoder.encode(text)

export function downloadFile(name: string, payload: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([payload], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 5000)
}

// Stored ZIP entries, with CRC-32 and a central directory. Also used by XLSX.
export function zipFiles(files: Record<string, string>) {
  const directory: Uint8Array<ArrayBuffer>[] = [], local: Uint8Array<ArrayBuffer>[] = []
  let offset = 0, directorySize = 0
  for (const [name, text] of Object.entries(files)) {
    const path = bytes(name), data = bytes(text)
    let crc = -1
    for (const byte of data) {
      crc ^= byte
      for (let i=0;i<8;i++) crc=(crc>>>1)^((crc&1)?0xedb88320:0)
    }
    const header = new Uint8Array(30+path.length), h = new DataView(header.buffer)
    h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(6,0x800,true); h.setUint16(12,33,true)
    h.setUint32(14,~crc,true); h.setUint32(18,data.length,true); h.setUint32(22,data.length,true); h.setUint16(26,path.length,true)
    header.set(path,30)
    const entry = new Uint8Array(46+path.length), e = new DataView(entry.buffer)
    e.setUint32(0,0x02014b50,true); e.setUint16(4,20,true); entry.set(header.subarray(4,30),6)
    e.setUint32(42,offset,true); entry.set(path,46)
    local.push(header,data); directory.push(entry)
    offset+=header.length+data.length; directorySize+=entry.length
  }
  const end=new Uint8Array(22), v=new DataView(end.buffer)
  v.setUint32(0,0x06054b50,true); v.setUint16(8,directory.length,true); v.setUint16(10,directory.length,true)
  v.setUint32(12,directorySize,true); v.setUint32(16,offset,true)
  return new Blob([...local,...directory,end])
}
const xml=(x:string)=>x.replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]!))
export function xlsx(rows:string[][]) {
  const sheet=rows.map((row,i)=>`<row r="${i+1}">${row.map((v,col)=>`<c r="${String.fromCharCode(65+col)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`).join('')}</row>`).join('')
  return zipFiles({
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Rekap Karya" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml':`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="70" customWidth="1"/><col min="2" max="6" width="25" customWidth="1"/></cols><sheetData>${sheet}</sheetData></worksheet>`,
  })
}
export function csv(rows:string[][]) {
  return '\ufeff'+rows.map(row=>row.map(value=>`"${(/^\s*[=+\-@\t\r]/.test(value)?"'"+value:value).replaceAll('"','""')}"`).join(',')).join('\r\n')
}
export function pdf(title:string, lines:string[], qr?:number[][]) {
  const escape=(str:string)=>str.normalize('NFKD').replace(/[^\x20-\x7e]/g,'').replace(/[\\()]/g,c=>`\\${c}`)
  const text=lines.flatMap(line=>line.match(/.{1,88}(?:\s|$)|.{1,88}/g)||[''])
  const streams:string[]=[]
  for(let i=0;i<Math.max(1,text.length);i+=36){
    const body=text.slice(i,i+36).map(x=>`0 -17 Td (${escape(x.trim())}) Tj`).join('\n')
    const rectangles=i===0&&qr?qr.flatMap((row,y)=>row.flatMap((on,x)=>on?[`${46+x*4} ${610-y*4} 4 4 re`]:[])).join('\n'):''
    streams.push(`BT /F1 16 Tf 46 784 Td (${escape(title)}) Tj /F1 10 Tf 0 -24 Td (SkillShowcase - contoh demo, bukan dokumen resmi) Tj\n${body}\nET${rectangles?`\n0 g\n${rectangles}\nf`:''}`)
  }
  const objs=['<< /Type /Catalog /Pages 2 0 R >>',`<< /Type /Pages /Kids [${streams.map((_,i)=>`${4+i*2} 0 R`).join(' ')}] /Count ${streams.length} >>`,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
  streams.forEach((stream,i)=>objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5+i*2} 0 R >>`,`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`))
  let out='%PDF-1.4\n'; const offsets=[0]
  objs.forEach((obj,i)=>{offsets.push(out.length);out+=`${i+1} 0 obj\n${obj}\nendobj\n`})
  return out+`xref\n0 ${offsets.length}\n0000000000 65535 f \n${offsets.slice(1).map(x=>`${String(x).padStart(10,'0')} 00000 n \n`).join('')}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${out.length}\n%%EOF`
}

// Version 1-L, byte mode and fixed mask 0. Registration codes are ASCII, at most 17 bytes.
export function certificateQr(code:string) {
  const payload=bytes(code.slice(0,17)), bits:number[]=[]
  const append=(v:number,n:number)=>{while(n--)bits.push((v>>>n)&1)}
  append(4,4); append(payload.length,8); payload.forEach(v=>append(v,8)); append(0,Math.min(4,152-bits.length))
  while(bits.length%8)bits.push(0)
  const data:number[]=[]
  for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0))
  for(let i=0;data.length<19;i++)data.push(i%2?17:236)
  const mult=(a:number,b:number)=>{let r=0;for(let i=7;i>=0;i--){r=(r<<1)^((r>>>7)*0x11d);r^=((b>>>i)&1)*a}return r}
  const parity=Array<number>(7).fill(0)
  for(const value of data){const factor=value^parity.shift()!;parity.push(0);[127,122,154,164,11,68,117].forEach((g,i)=>parity[i]^=mult(factor,g))}
  bits.length=0;[...data,...parity].forEach(x=>append(x,8))
  const grid=Array.from({length:21},()=>Array<number>(21).fill(-1))
  for(let i=0;i<21;i++){grid[6][i]=1-i%2;grid[i][6]=1-i%2}
  for(const [cx,cy] of [[3,3],[17,3],[3,17]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){
    if(cx+x<0||cx+x>20||cy+y<0||cy+y>20)continue
    const d=Math.max(Math.abs(x),Math.abs(y));grid[cy+y][cx+x]=Number(d!==4&&d!==2)
  }
  const fmt=(i:number)=>(0x77c4>>>i)&1
  for(let i=0;i<6;i++)grid[i][8]=fmt(i)
  grid[7][8]=fmt(6);grid[8][8]=fmt(7);grid[8][7]=fmt(8)
  for(let i=9;i<15;i++)grid[8][14-i]=fmt(i)
  for(let i=0;i<8;i++)grid[8][20-i]=fmt(i)
  for(let i=8;i<15;i++)grid[6+i][8]=fmt(i)
  grid[13][8]=1
  let index=0, upward=true
  for(let right=20;right>=1;right-=2){
    if(right===6)right--
    for(let i=0;i<21;i++)for(let x=right;x>=right-1;x--){
      const y=upward?20-i:i
      if(grid[y][x]<0)grid[y][x]=(bits[index++]||0)^Number((x+y)%2===0)
    }
    upward=!upward
  }
  return grid
}
