import { PrismaClient, UserRole, BatchStatus, DeteriorationStage, RiskLevel, RecommendationCode, RipenessStage } from '@prisma/client'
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

  console.log('Generating 72 hours of mock sensor readings and predictions...')
  const readings = []
  const predictions = []
  const images = []
  
  let currentTemp = 20.0
  let currentHum = 65.0
  let currentVoc = 0.5
  
  for (let i = 0; i <= 72; i++) {
    const timestamp = new Date(batch1.harvestDate.getTime() + i * 60 * 60 * 1000)
    
    // Slight deterioration over time
    currentTemp += (Math.random() * 0.4 - 0.15)
    currentHum += (Math.random() * 1.0 - 0.4)
    currentVoc += (Math.random() * 0.1)
    
    readings.push({
      batchId: batch1.id,
      deviceId: device1.id,
      timestamp,
      temperature: currentTemp,
      humidity: currentHum,
      eco2: 400 + i * 5,
      vocChange: currentVoc,
    })
    
    if (i % 6 === 0) { // Every 6 hours
      images.push({
        batchId: batch1.id,
        timestamp,
        imagePath: '/mock-tomato.jpg',
        ripenessStage: i > 60 ? RipenessStage.DETERIORATING : i > 30 ? RipenessStage.RIPE : RipenessStage.RIPENING,
        visualQualityScore: Math.max(40, 95 - i * 0.5),
        defectScore: i > 48 ? 0.8 : 0.1,
        colorScore: Math.max(0, 1.0 - i * 0.01),
        shrivelingScore: i > 50 ? 0.6 : 0.0,
        bruisingScore: i > 65 ? 0.5 : 0.0,
      })
      
      predictions.push({
        batchId: batch1.id,
        timestamp,
        riskLevel: i > 60 ? RiskLevel.HIGH : i > 30 ? RiskLevel.MEDIUM : RiskLevel.LOW,
        deteriorationStage: i > 60 ? DeteriorationStage.STAGE_4_HIGH : i > 30 ? DeteriorationStage.STAGE_2_EARLY : DeteriorationStage.STAGE_1_FRESH,
        shelfLifeDays: Math.max(1, 14 - i / 5),
        conditionScore: Math.max(40, 95 - i * 0.5),
        confidence: 0.92,
        dominantSignals: JSON.stringify(['Temperature', 'VOC_Rising']),
        visualContribution: 0.3,
        sensorContribution: 0.5,
        trendContribution: 0.2,
        explanation: i > 60 ? 'Critical VOC levels detected indicating rapid ripening.' : 'Normal ripening process.',
        recommendation: 'Monitor conditions closely.',
        recommendationCode: RecommendationCode.MONITOR,
      })
    }
  }

  // Delete existing mock data for this batch to avoid duplicates on re-seed
  await prisma.aIPrediction.deleteMany({ where: { batchId: batch1.id } })
  await prisma.imageAssessment.deleteMany({ where: { batchId: batch1.id } })
  await prisma.sensorReading.deleteMany({ where: { batchId: batch1.id } })

  // Insert all mock data
  await prisma.sensorReading.createMany({ data: readings })
  await prisma.imageAssessment.createMany({ data: images })
  await prisma.aIPrediction.createMany({ data: predictions })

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
