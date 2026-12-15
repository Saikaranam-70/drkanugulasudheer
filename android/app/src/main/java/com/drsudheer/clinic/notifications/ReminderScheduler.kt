package com.drsudheer.clinic.notifications

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import com.drsudheer.clinic.data.AppointmentRecord
import com.drsudheer.clinic.data.ClinicRepository
import com.drsudheer.clinic.data.ScheduledReminderRecord
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.ZonedDateTime
import kotlin.math.abs

object ReminderScheduler {
    private val IST_ZONE: ZoneId = ZoneId.of("Asia/Kolkata")

    fun syncReminders(
        context: Context,
        appointments: List<AppointmentRecord>,
        remindersEnabled: Boolean,
    ) {
        val repo = ClinicRepository(context)
        cancelExistingAlarms(context, repo.getScheduledReminders())

        if (!remindersEnabled) {
            repo.saveScheduledReminders(emptyList())
            return
        }

        val nowMillis = System.currentTimeMillis()
        val toSchedule = mutableListOf<ScheduledReminderRecord>()

        appointments
            .filter { it.status == "confirmed" || it.status == "pending" }
            .forEach { appt ->
                val date = runCatching { LocalDate.parse(appt.appointmentDate) }.getOrNull() ?: return@forEach
                val time = runCatching { LocalTime.parse(appt.timeSlot.take(5)) }.getOrNull() ?: return@forEach
                val visitZdt = ZonedDateTime.of(date, time, IST_ZONE)
                val modeLabel = if (appt.consultationType == "online_video") "video consultation" else "clinic visit"

                // 24 hours before appointment
                val dayBeforeMillis = visitZdt.minusHours(24).toInstant().toEpochMilli()
                if (dayBeforeMillis > nowMillis + 60_000L) {
                    val reqCode = abs("${appt.bookingRef}_24h".hashCode()) or 0x10000
                    toSchedule += ScheduledReminderRecord(
                        requestCode = reqCode,
                        triggerAtMillis = dayBeforeMillis,
                        bookingRef = appt.bookingRef,
                        category = "reminder",
                        title = "Consultation Tomorrow at ${appt.timeSlot}",
                        body = "Reminder: Your $modeLabel with Dr. Kanugula Sudheer (${appt.bookingRef}) is tomorrow (${appt.appointmentDate}) at ${appt.timeSlot}.",
                    )
                }

                // 30 minutes before appointment
                val thirtyMinMillis = visitZdt.minusMinutes(30).toInstant().toEpochMilli()
                if (thirtyMinMillis > nowMillis + 60_000L) {
                    val reqCode = abs("${appt.bookingRef}_30m".hashCode()) or 0x20000
                    val body = if (appt.consultationType == "online_video") {
                        "Your video consultation (${appt.bookingRef}) starts in 30 minutes at ${appt.timeSlot}. Ensure a quiet spot and strong internet."
                    } else {
                        "Your clinic visit with Dr. Kanugula Sudheer (${appt.bookingRef}) is in 30 minutes at ${appt.timeSlot}."
                    }
                    toSchedule += ScheduledReminderRecord(
                        requestCode = reqCode,
                        triggerAtMillis = thirtyMinMillis,
                        bookingRef = appt.bookingRef,
                        category = if (appt.consultationType == "online_video") "video_room" else "reminder",
                        title = "Starting Soon: ${appt.timeSlot}",
                        body = body,
                    )
                }
            }

        scheduleAllAlarms(context, toSchedule)
        repo.saveScheduledReminders(toSchedule)
    }

    fun rescheduleSavedReminders(context: Context) {
        val repo = ClinicRepository(context)
        val prefs = repo.getNotificationPrefs()
        if (!prefs.visitRemindersEnabled) return

        val now = System.currentTimeMillis()
        val activeFuture = repo.getScheduledReminders().filter { it.triggerAtMillis > now }
        scheduleAllAlarms(context, activeFuture)
        repo.saveScheduledReminders(activeFuture)
    }

    fun cancelAllReminders(context: Context) {
        val repo = ClinicRepository(context)
        cancelExistingAlarms(context, repo.getScheduledReminders())
        repo.saveScheduledReminders(emptyList())
    }

    private fun scheduleAllAlarms(context: Context, list: List<ScheduledReminderRecord>) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        list.forEach { record ->
            val intent = Intent(context, AppointmentReminderReceiver::class.java).apply {
                putExtra(AppointmentReminderReceiver.EXTRA_REQUEST_CODE, record.requestCode)
                putExtra(AppointmentReminderReceiver.EXTRA_BOOKING_REF, record.bookingRef)
                putExtra(AppointmentReminderReceiver.EXTRA_CATEGORY, record.category)
                putExtra(AppointmentReminderReceiver.EXTRA_TITLE, record.title)
                putExtra(AppointmentReminderReceiver.EXTRA_BODY, record.body)
            }
            val pi = PendingIntent.getBroadcast(
                context,
                record.requestCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
            )
            alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, record.triggerAtMillis, pi)
        }
    }

    private fun cancelExistingAlarms(context: Context, list: List<ScheduledReminderRecord>) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        list.forEach { record ->
            val intent = Intent(context, AppointmentReminderReceiver::class.java)
            val pi = PendingIntent.getBroadcast(
                context,
                record.requestCode,
                intent,
                PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE,
            )
            if (pi != null) {
                alarmManager.cancel(pi)
                pi.cancel()
            }
        }
    }
}
