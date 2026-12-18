'use strict'
// Run from college_launcher_backend. No HTTP endpoint or startup hook.
const fs = require('node:fs')
const mongoose = require('mongoose')
const College = require('../../src/database/models/College')
const { parseArgs } = require('node:util')
const fields = new Set(('name slug email phone website logo brochureUrl bannerImage description category type establishedYear affiliatedUniversity accreditation approvedBy genderAccepted campusSize totalFaculty totalStudents hostelAvailable entranceExamsAccepted location ranking nirfRanking nirfYear rankings courses facilities placementPercentage averagePackage medianPackage highestPackage topRecruiters placementStats internshipStats avgFeePerYear specialties cutoffs applicationProcess events schedules gallery reviews overallRating infraRating facultyRating placementRating hostelRating faqs newsUpdates scholarships notableAlumni').split(' '))
const lists = new Set('accreditation approvedBy entranceExamsAccepted facilities topRecruiters applicationProcess notableAlumni entranceExams specializations highlights'.split(' '))
const nested = new Set('rankings courses placementStats internshipStats specialties cutoffs events schedules gallery reviews faqs newsUpdates scholarships'.split(' '))
const address = new Set(['city','state','street','country','pincode'])
function check(ok, message) { if (!ok) throw new Error(message) }
const clean = s => s.trim().replace(/\s+/g, ' ')
const slugify = s => clean(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
function guard(value) {
  if (Array.isArray(value)) return value.forEach(guard)
  if (!value || typeof value !== 'object') return
  for (const [k,v] of Object.entries(value)) {
    check(/^[a-zA-Z][a-zA-Z0-9]*$/.test(k) && !['constructor','prototype','isVerified'].includes(k),'Disallowed field: '+k)
    if (['logo','website','bannerImage','brochureUrl','url'].includes(k) && v) {
      check(typeof v==='string' && /^https?:\/\//i.test(v) && URL.canParse(v),'Invalid web address in '+k)
    }
    guard(v)
  }
}
function sheetRows(sheet) {
  const keys = sheet.getRow(1).values.slice(1).map(k=>String(k).trim())
  check(keys.includes('name') && new Set(keys).size===keys.length,'Check headers on '+sheet.name)
  const rows=[]
  sheet.eachRow((row,n)=>{
    if (n===1) return
    const item=Object.create(null)
    row.eachCell((cell,i)=>{
      const k=keys[i-1]
      let v=cell.value
      if (v?.hyperlink) v=v.hyperlink
      check(k && ['string','number','boolean'].includes(typeof v),sheet.name+' '+cell.address+': use plain values and a header')
      if(typeof v==='string') v=v.trim()
      if(v==='') return
      if(lists.has(k)) v=String(v).split('|').map(x=>x.trim()).filter(Boolean)
      if(nested.has(k)) v=JSON.parse(v)
      if(sheet.name==='Colleges' && address.has(k)) (item.location ||= {})[k]=String(v)
      else item[k]=v
    })
    if(Object.keys(item).length) rows.push(item)
  })
  return rows
}
async function read(file) {
  check(fs.statSync(file).size<=10*1024*1024,'Use files of at most 10 MB')
  if(/\.json$/i.test(file)) return JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))
  check(/\.xlsx$/i.test(file),'Use .xlsx or .json')
  const book=new (require('exceljs').Workbook)()
  await book.xlsx.readFile(file)
  check(book.getWorksheet('Colleges'),'Missing Colleges sheet')
  const rows=sheetRows(book.getWorksheet('Colleges'))
  const courses=book.getWorksheet('Courses')
  if(courses) for(const {collegeSlug,...course} of sheetRows(courses)) {
    const matches=rows.filter(r=>collegeSlug && r.slug===collegeSlug)
    check(matches.length===1,'Each Courses.collegeSlug must match one explicit Colleges.slug: '+collegeSlug)
    ;(matches[0].courses ||= []).push(course)
  }
  return rows
}
async function validate(rows,actor) {
  check(Array.isArray(rows) && rows.length && rows.length<=1000,'Supply 1–1000 colleges')
  const docs=[], errors=[]
  for(const [i,row] of rows.entries()) {
    try {
      guard(row)
      for(const key of Object.keys(row)) check(fields.has(key),'Unknown or protected field '+key)
      for(const key of [...lists,...nested]) if(key in row && key!=='internshipStats') check(Array.isArray(row[key]),key+' must be an array')
      for(const v of [row.name,row.location?.city,row.location?.state]) check(typeof v==='string' && v.trim(),'Supply name, location.city and location.state')
      const name=clean(row.name), city=clean(row.location.city), state=clean(row.location.state)
      const slug=row.slug || slugify(name+' '+city)
      check(typeof slug==='string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) && !/^[a-f0-9]{24}$/.test(slug),'Supply a lowercase URL slug')
      const doc=new College({...row,name,slug,location:{...row.location,city,state},
        createdBy:actor,approvedByUser:actor,approvedAt:new Date(),status:'approved',isDeleted:false,isVerified:false},null,{strict:'throw'})
      await doc.validate()
      for(const val of [doc.avgFeePerYear,doc.totalStudents,doc.totalFaculty,...doc.courses.flatMap(c=>[c.fees,c.minFees,c.maxFees,c.seats])])
        check(val==null || (Number.isFinite(val) && val>=0),'Negative or invalid fee/count')
      docs.push(doc)
    } catch(e) { errors.push('Record '+(i+1)+': '+e.message) }
  }
  check(!errors.length,errors.join('\n'))
  return docs
}
function plan(docs,existing) {
  const slugs=new Set(), names=new Set()
  const key=d=>JSON.stringify([d.name,d.location?.city,d.location?.state].map(v=>clean(String(v||'')).toLowerCase()))
  function remember(d){ slugs.add(String(d.slug||'').trim().toLowerCase()); names.add(key(d)) }
  existing.forEach(remember)
  return docs.map(doc=>{
    const skip=slugs.has(doc.slug)||names.has(key(doc))
    if(!skip) remember(doc)
    return {doc,skip}
  })
}
async function run(args) {
  const {positionals,values}=parseArgs({args,allowPositionals:true,options:{publish:{type:'boolean'},offline:{type:'boolean'},admin:{type:'string'}}})
  check(positionals.length===1 && !(values.publish && values.offline),'Usage: node scripts/college-import FILE [--offline | --admin EMAIL [--publish]]')
  const rows=await read(positionals[0])
  const docs=await validate(rows,new mongoose.Types.ObjectId())
  if(values.offline) { console.log('Offline validation passed. No database checks or writes.'); return plan(docs,[]).forEach(({skip,doc})=>console.log(skip?'SKIP':'VALID',doc.slug)) }
  require('dotenv').config()
  const uri=process.env.MONGODB_URI
  const admin=(values.admin||process.env.IMPORT_ADMIN_EMAIL||'').trim().toLowerCase()
  check(admin,'Specify an active admin email with --admin')
  check(uri && /^mongodb\+srv:\/\/(?:[^/@]+@)?cluster0\.wzpnrvf\.mongodb\.net\/college_launcher(?:\?|$)/i.test(uri),'Expected production cluster and college_launcher database. Check MONGODB_URI privately.')
  await mongoose.connect(uri,{autoIndex:false,autoCreate:false,serverSelectionTimeoutMS:10000})
  const db=mongoose.connection.db
  check(db.databaseName==='college_launcher','Unexpected database')
  const user=await db.collection('users').findOne({email:admin,role:{$in:['super_admin','admin']},isActive:true,isDeleted:false,isBlocked:{$ne:true}},{projection:{_id:1}})
  check(user,'Active administrator not found')
  check(await College.exists({status:'approved',isDeleted:false}),'No public colleges found. Check target.')
  const current=await College.find({}).select('name slug location.city location.state').lean()
  const batch=plan(docs,current)
  let added=0
  for(const {doc,skip} of batch) {
    console.log(skip?'SKIP':values.publish?'INSERT':'PREVIEW',doc.slug)
    if(!values.publish || skip) continue
    doc.createdBy=user._id
    doc.approvedByUser=user._id
    if(await College.exists({slug:doc.slug})) {console.log('SKIP concurrent match',doc.slug);continue}
    await doc.save()
    check(await College.exists({_id:doc._id,status:'approved',isDeleted:false}),'Recheck '+doc.slug)
    added++
    console.log('SAVED',doc.id,doc.slug)
  }
  console.log({total:docs.length,duplicates:batch.filter(r=>r.skip).length,added})
}
module.exports={read,validate,plan,run}
if(require.main===module) run(process.argv.slice(2)).catch(e=>{
  console.error(String(e.message).replace(/mongodb(?:\+srv)?:\/\/\S+/gi,'[redacted]'))
  process.exitCode=1
}).finally(()=>mongoose.disconnect())
