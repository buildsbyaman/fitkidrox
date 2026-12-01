import mongoose from 'mongoose'
import { connectDb } from '../db.js'
import { Participant } from '../models/Participant.js'

const RANK_HOLDERS = [
  // TINY ROX — BOYS
  { category: 'Tiny Rox', gender: 'Boy', position: '1st', childName: 'Krishav Sharma', school: '' },
  { category: 'Tiny Rox', gender: 'Boy', position: '2nd', childName: 'Ariv', school: 'Vivek High' },
  { category: 'Tiny Rox', gender: 'Boy', position: '3rd', childName: 'Hunarpreet Singh', school: 'Doon International School' },
  // TINY ROX — GIRLS
  { category: 'Tiny Rox', gender: 'Girl', position: '1st', childName: 'Janvika Meena', school: 'Doon International Public School, New Chandigarh' },
  { category: 'Tiny Rox', gender: 'Girl', position: '2nd', childName: 'Myra', school: '' },

  // MINI ROX — BOYS
  { category: 'Mini Rox', gender: 'Boy', position: '1st', childName: 'Aryavardhan', school: 'Doon International School' },
  { category: 'Mini Rox', gender: 'Boy', position: '2nd', childName: 'Ivaan Jain', school: 'The Little Gym' },
  { category: 'Mini Rox', gender: 'Boy', position: '3rd', childName: 'Adhiveer', school: 'Doon International School' },
  // MINI ROX — GIRLS
  { category: 'Mini Rox', gender: 'Girl', position: '1st', childName: 'Preksha Garg', school: 'Manav Rachna International School' },
  { category: 'Mini Rox', gender: 'Girl', position: '2nd', childName: 'Aarya Thakur', school: 'The Little Gym' },
  { category: 'Mini Rox', gender: 'Girl', position: '3rd', childName: 'Yuvika', school: 'Doon International School' },

  // JUNIOR ROX — BOYS
  { category: 'Junior Rox', gender: 'Boy', position: '1st', childName: 'Ekaksh Gupta', school: 'The Little Gym' },
  { category: 'Junior Rox', gender: 'Boy', position: '2nd', childName: 'Rudransh', school: 'The Little Gym' },
  { category: 'Junior Rox', gender: 'Boy', position: '3rd', childName: 'Anmol Singh', school: 'Doon International School' },
  // JUNIOR ROX — GIRLS
  { category: 'Junior Rox', gender: 'Girl', position: '1st', childName: 'Dhanishta', school: 'The Little Gym' },
  { category: 'Junior Rox', gender: 'Girl', position: '2nd', childName: 'Yashvi Dagar', school: 'Doon International School' },
  { category: 'Junior Rox', gender: 'Girl', position: '3rd', childName: 'Kashvi Sharma', school: 'Doon International School' },

  // RISING ROX — BOYS
  { category: 'Rising Rox', gender: 'Boy', position: '1st', childName: 'Zorawar Singh', school: 'Shishu Niketan Model Sr. Sec. School' },
  { category: 'Rising Rox', gender: 'Boy', position: '2nd', childName: 'Manmeet Singh Randhawa', school: 'DWPS' },
  { category: 'Rising Rox', gender: 'Boy', position: '3rd', childName: 'Ridhaan Rana', school: 'Manav Mangal Smart World, Zirakpur' },
  // RISING ROX — GIRLS
  { category: 'Rising Rox', gender: 'Girl', position: '1st', childName: 'Paavni Bakshi', school: 'Dikshant International School, Zirakpur' },
  { category: 'Rising Rox', gender: 'Girl', position: '2nd', childName: 'Aliya', school: 'Delhi World Public School, Zirakpur' },
  { category: 'Rising Rox', gender: 'Girl', position: '3rd', childName: 'Eva Bothra', school: 'DWPS' },

  // SENIOR ROX — GIRLS
  { category: 'Senior Rox', gender: 'Girl', position: '1st', childName: 'Anha Raj', school: 'Delhi Public School' },
]

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeText(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

async function run() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('MONGODB_URI is not set.')
    process.exit(1)
  }

  const dryRun = process.argv.includes('--dry-run')
  await connectDb(uri)

  const allDocs = await Participant.find({})
    .select('_id childName school category gender bibNumber position')
    .lean()

  console.log(`Loaded ${allDocs.length} participants from DB.`)

  let updated = 0
  let missing = 0
  let ambiguous = 0

  for (const holder of RANK_HOLDERS) {
    const nameRegex = new RegExp(`^\\s*${escapeRegex(holder.childName)}\\s*$`, 'i')
    let candidates = allDocs.filter((d) => nameRegex.test(d.childName || ''))

    // Fallback: startsWith match (e.g. "Ariv" matching "Ariv Sharma" if only first name on poster)
    if (candidates.length === 0) {
      const prefixRegex = new RegExp(`^\\s*${escapeRegex(holder.childName)}(\\s|$)`, 'i')
      candidates = allDocs.filter((d) => prefixRegex.test(d.childName || ''))
    }

    if (candidates.length > 1 && holder.school) {
      const targetSchool = normalizeText(holder.school)
      const bySchool = candidates.filter((d) => {
        const docSchool = normalizeText(d.school)
        return (
          docSchool &&
          (docSchool.includes(targetSchool) || targetSchool.includes(docSchool))
        )
      })
      if (bySchool.length > 0) candidates = bySchool
    }

    if (candidates.length > 1 && holder.category) {
      const targetCat = holder.category.split(' ')[0].toLowerCase()
      const byCat = candidates.filter((d) =>
        (d.category || '').toLowerCase().includes(targetCat),
      )
      if (byCat.length > 0) candidates = byCat
    }

    if (candidates.length > 1 && holder.gender) {
      const byGender = candidates.filter(
        (d) =>
          !d.gender ||
          d.gender.toLowerCase().startsWith(holder.gender.toLowerCase()),
      )
      if (byGender.length > 0) candidates = byGender
    }

    if (candidates.length === 0) {
      missing++
      console.log(
        `[MISSING] ${holder.category} ${holder.gender} ${holder.position}: ${holder.childName} (${holder.school || 'no school'})`,
      )
      continue
    }

    if (candidates.length > 1) {
      ambiguous++
      console.log(
        `[AMBIGUOUS (${candidates.length})] ${holder.category} ${holder.gender} ${holder.position}: ${holder.childName}`,
        candidates.map((c) => ({
          id: String(c._id),
          name: c.childName,
          bib: c.bibNumber,
          school: c.school,
          category: c.category,
          gender: c.gender,
        })),
      )
      continue
    }

    const match = candidates[0]
    console.log(
      `[MATCH] ${holder.category} ${holder.gender} ${holder.position} -> ${match.childName} (BIB #${match.bibNumber ?? 'N/A'}, school: "${match.school || ''}", cat: "${match.category || ''}")`,
    )

    if (!dryRun) {
      await Participant.updateOne(
        { _id: match._id },
        { $set: { position: holder.position } },
      )
    }
    updated++
  }

  console.log(
    `\nSummary (${dryRun ? 'DRY RUN' : 'APPLIED'}): matched/updated=${updated}, missing=${missing}, ambiguous=${ambiguous}`,
  )
  await mongoose.disconnect()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
