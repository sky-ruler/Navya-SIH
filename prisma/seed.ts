import { PrismaClient, UserRole, BatchStatus, DeteriorationStage, RiskLevel, RecommendationCode } from '@prisma/client'
import bcrypt from 'bcryptjs'
const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database with initial Navya data...')

  // Create Users
  const farmerPassword = await bcrypt.hash('farmer123', 10)
  const aggregatorPassword = await bcrypt.hash('aggregator123', 10)

  const farmer = await prisma.user.upsert({
    where: { email: 'rajesh@navya.farm' },
    update: {},
    create: {
      username: 'rajesh_kumar',
      email: 'rajesh@navya.farm',
      phone: '+919876543210',
      passwordHash: farmerPassword,
      name: 'Rajesh Kumar',
      role: UserRole.FARMER,
      organization: 'Navya Precision Farm',
      location: 'Sector A'
    }
  })

  const aggregator = await prisma.user.upsert({
    where: { email: 'buyer@market.com' },
    update: {},
    create: {
      username: 'aggregator_01',
      email: 'buyer@market.com',
      phone: '+919876543211',
      passwordHash: aggregatorPassword,
      name: 'Anjali Sharma',
      role: UserRole.AGGREGATOR,
      organization: 'Fresh Produce Market',
      location: 'City Hub'
    }
  })

  console.log('Users created:', { farmer: farmer.username, aggregator: aggregator.username })

  // Create Devices
  const device1 = await prisma.device.upsert({
    where: { deviceId: 'NAVYA-ESP32-001' },
    update: {},
    create: {
      deviceId: 'NAVYA-ESP32-001',
      name: 'Chamber Unit 1',
      location: 'Storage Room A',
      firmwareVersion: 'v1.2.4',
      isOnline: true,
      batteryLevel: 87,
      userId: farmer.id
    }
  })

  console.log('Devices created:', { device1: device1.deviceId })

  // Create Batch
  const batch1 = await prisma.batch.upsert({
    where: { batchId: 'NAVYA-TOM-024' },
    update: {},
    create: {
      batchId: 'NAVYA-TOM-024',
      cropType: 'Tomatoes',
      variety: 'Roma',
      quantityKg: 3.2,
      harvestDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      origin: 'Navya Precision Farm, Sector A',
      status: BatchStatus.MONITORING,
      userId: farmer.id,
      deviceId: device1.id
    }
  })

  console.log('Batch created:', { batch1: batch1.batchId })

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
