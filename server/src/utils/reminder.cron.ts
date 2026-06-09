/**
 * Payment Reminder Cron — Neb.ai
 *
 * Runs daily at 9:00 AM (IST = 03:30 UTC).
 * Scans for OVERDUE invoices and sends reminders via email/WhatsApp/SMS.
 *
 * To activate notifications:
 *  1. Set EMAIL_ENABLED, WHATSAPP_ENABLED, or SMS_ENABLED = true in notification.service.ts
 *  2. Fill the corresponding env vars in .env
 */

import cron from "node-cron";
import prisma from "@/config/db";
import {
  sendInvoiceEmail,
  sendInvoiceWhatsApp,
  sendPaymentReminderSms,
} from "@/services/notification.service";

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

const formatDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

const REMINDER_SCHEDULE = "30 3 * * *"; // 09:00 AM IST (03:30 UTC)

export const startReminderCron = () => {
  cron.schedule(REMINDER_SCHEDULE, async () => {
    console.log("\n⏰ [ReminderCron] Running daily overdue invoice check...");

    try {
      const today = new Date();
      const overdueInvoices = await prisma.invoice.findMany({
        where: {
          status: { in: ["SENT", "OVERDUE"] },
          dueDate: { lt: today },
        },
        include: {
          party: { select: { name: true, email: true, phone: true } },
          business: { select: { name: true, gstNumber: true } },
        },
      });

      // Auto-mark as OVERDUE if status was still SENT
      const toMarkOverdue = overdueInvoices.filter((inv) => inv.status === "SENT");
      if (toMarkOverdue.length > 0) {
        await prisma.invoice.updateMany({
          where: { id: { in: toMarkOverdue.map((i) => i.id) } },
          data: { status: "OVERDUE" },
        });
        console.log(`   📌 Marked ${toMarkOverdue.length} invoice(s) as OVERDUE`);
      }

      console.log(`   📋 Sending reminders for ${overdueInvoices.length} overdue invoice(s)...`);

      for (const inv of overdueInvoices) {
        const daysOverdue = inv.dueDate
          ? Math.floor((today.getTime() - new Date(inv.dueDate).getTime()) / 86_400_000)
          : 0;
        const businessName = (inv as any).business?.name || "Neb.ai";
        const amount = formatINR(inv.grandTotal);
        const dueDateStr = inv.dueDate ? formatDate(inv.dueDate) : "N/A";

        // Email reminder
        if (inv.party.email) {
          try {
            await sendInvoiceEmail(
              inv.party.email,
              inv.invoiceNumber,
              businessName,
              Buffer.from("") // No PDF attachment on reminders — just an email nudge
            );
            console.log(`   ✉️  Email reminder sent → ${inv.party.email} (${inv.invoiceNumber})`);
          } catch (e: any) {
            console.error(`   ❌ Email failed for ${inv.invoiceNumber}: ${e.message}`);
          }
        }

        // WhatsApp reminder
        if (inv.party.phone) {
          const phone = inv.party.phone.replace(/\D/g, "");
          try {
            await sendInvoiceWhatsApp(phone, inv.invoiceNumber, amount, businessName);
            console.log(`   💬 WhatsApp reminder sent → ${phone} (${inv.invoiceNumber})`);
          } catch (e: any) {
            console.error(`   ❌ WhatsApp failed for ${inv.invoiceNumber}: ${e.message}`);
          }
        }

        // SMS reminder
        if (inv.party.phone) {
          const phone = inv.party.phone.replace(/\D/g, "");
          try {
            await sendPaymentReminderSms(phone, inv.invoiceNumber, amount, dueDateStr, businessName);
            console.log(`   📱 SMS reminder sent → ${phone} (${inv.invoiceNumber}, ${daysOverdue}d overdue)`);
          } catch (e: any) {
            console.error(`   ❌ SMS failed for ${inv.invoiceNumber}: ${e.message}`);
          }
        }
      }

      console.log("   ✅ [ReminderCron] Done.\n");
    } catch (err: any) {
      console.error("   ❌ [ReminderCron] Fatal error:", err.message);
    }
  }, {
    timezone: "Asia/Kolkata",
  });

  console.log("   ⏰ Payment reminder cron scheduled → daily at 09:00 AM IST");
};
