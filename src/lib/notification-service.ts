import { PrismaClient, AIPrediction } from "@prisma/client";
import nodemailer from "nodemailer";

const prisma = new PrismaClient();

// Configure the email transporter (Placeholder/Mock config)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.ethereal.email",
  port: parseInt(process.env.SMTP_PORT || "587"),
  auth: {
    user: process.env.SMTP_USER || "mock_user",
    pass: process.env.SMTP_PASS || "mock_pass",
  },
});

export async function sendHighRiskAlert(batchId: string, prediction: AIPrediction) {
  try {
    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
      include: { user: true, device: true }
    });

    if (!batch || !batch.user) {
      console.warn(`[Notification] Could not find batch or user for batchId ${batchId}`);
      return;
    }

    const farmer = batch.user;
    
    // Construct the alert message
    const subject = `URGENT: ${prediction.riskLevel} Risk Detected for Batch ${batch.batchId}`;
    const message = `
      Hello ${farmer.name},

      Our Meta-Fusion AI Engine has detected a ${prediction.riskLevel} risk level for your crop batch (${batch.batchId}) currently monitored by device ${batch.device.name}.

      Current Condition Score: ${prediction.conditionScore}/100
      Estimated Shelf Life: ${prediction.shelfLifeDays} days
      
      Recommendation: ${prediction.recommendation}

      Please log in to your Navya dashboard immediately to take action.

      - Navya Automated Monitoring
    `;

    console.log(`[Notification] Preparing to send alert to Farmer ${farmer.name} (${farmer.email || farmer.phone})`);

    // In a real production environment, you would also use Twilio API here for SMS if the farmer only has a phone number.
    // Example Twilio Placeholder:
    // if (farmer.phone) {
    //   await twilioClient.messages.create({ body: message, to: farmer.phone, from: 'NAVYA' });
    // }

    if (farmer.email) {
      // We don't await the sendMail in a critical path, but since this function itself 
      // is called asynchronously without blocking the caller, we can await it here.
      await transporter.sendMail({
        from: '"Navya Alerts" <alerts@navya.farm>',
        to: farmer.email,
        subject,
        text: message,
      });
      console.log(`[Notification] Email successfully dispatched to ${farmer.email}`);
    } else {
      console.log(`[Notification] Farmer has no email. SMS placeholder executed for ${farmer.phone}`);
    }

  } catch (error) {
    console.error("[Notification] Failed to send high-risk alert:", error);
  }
}

/**
 * Wrapper function to trigger alerts without awaiting, ensuring we never block the main thread.
 */
export function triggerNotificationAsync(batchId: string, prediction: AIPrediction) {
  // Fire and forget
  sendHighRiskAlert(batchId, prediction).catch(err => {
    console.error("[Notification] Unhandled exception in background notification task:", err);
  });
}
