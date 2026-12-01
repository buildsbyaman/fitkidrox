import mongoose from 'mongoose'
import { connectDb } from '../db.js'
import { assignBibToParticipant } from '../lib/bib.js'
import { createWithUniqueReference } from '../lib/reference.js'
import { Participant } from '../models/Participant.js'

const MISSING_WINNERS = [
  {
    childName: 'Ariv',
    dob: '2021-06-01',
    gender: 'Boy',
    tshirt: 'S',
    school: 'Vivek High',
    category: 'Mini Rox',
    position: '2nd',
  },
  {
    childName: 'Manmeet Singh Randhawa',
    dob: '2015-06-01',
    gender: 'Boy',
    tshirt: 'M',
    school: 'DWPS',
    category: 'Rising Rox',
    position: '2nd',
  },
  {
    childName: 'Eva Bothra',
    dob: '2015-06-01',
    gender: 'Girl',
    tshirt: 'M',
    school: 'DWPS',
    category: 'Rising Rox',
    position: '3rd',
  },
]

async function run() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    console.error('MONGODB_URI is not set.')
    process.exit(1)
  }

  await connectDb(uri)

  // 1. Update existing Mayra (BIB #1024) with position 2nd
  const mayra = await Participant.findOneAndUpdate(
    { bibNumber: 1024 },
    { $set: { position: '2nd' } },
    { new: true },
  ).lean()
  if (mayra) {
    console.log(
      `[UPDATED] ${mayra.childName} (BIB #${mayra.bibNumber}) -> position=${mayra.position}`,
    )
  } else {
    console.log('[WARN] Mayra (BIB #1024) not found.')
  }

  // 2. Add the remaining 3 missing rank holders as paid
  for (const w of MISSING_WINNERS) {
    const existing = await Participant.findOne({
      childName: new RegExp(`^\\s*${w.childName}\\s*$`, 'i'),
      school: w.school,
      category: w.category,
    }).lean()

    if (existing) {
      if (!existing.bibNumber) {
        const assigned = await assignBibToParticipant(existing._id, {
          ParticipantModel: Participant,
        })
        console.log(
          `[ASSIGNED BIB] ${assigned.childName} | ${assigned.category} | ${assigned.gender} | pos=${assigned.position} | BIB #${assigned.bibNumber} | ${assigned.payment?.status}`,
        )
      } else {
        console.log(
          `[SKIP] Already exists: ${existing.childName} (BIB #${existing.bibNumber})`,
        )
      }
      continue
    }

    const doc = await createWithUniqueReference(
      (reference) =>
        Participant.create({
          reference,
          childName: w.childName,
          dob: w.dob,
          gender: w.gender,
          tshirt: w.tshirt,
          school: w.school,
          category: w.category,
          guardianName: 'Parent / Guardian',
          guardianPhone: '9999999999',
          guardianEmail: 'hello@fitkidrox.in',
          relation: 'Parent',
          consentParticipation: true,
          consentMedical: true,
          consentPhotos: true,
          isManual: true,
          position: w.position,
          payment: {
            status: 'paid',
            amount: 1250,
            paidAt: new Date(),
          },
        }),
      'FKX',
    )

    const assigned = await assignBibToParticipant(doc._id, {
      ParticipantModel: Participant,
    })
    console.log(
      `[ADDED] ${assigned.childName} | ${assigned.category} | ${assigned.gender} | pos=${assigned.position} | BIB #${assigned.bibNumber} | ${assigned.payment?.status}`,
    )
  }

  await mongoose.disconnect()
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
