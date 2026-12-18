package com.drsudheer.clinic.notifications

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.drsudheer.clinic.MainActivity
import com.drsudheer.clinic.R
import com.drsudheer.clinic.data.NotificationPrefs

object NotificationHelper {
    const val CHANNEL_APPOINTMENTS = "appointments_channel"
    const val CHANNEL_VIDEO = "video_calls_channel"
    const val CHANNEL_REMINDERS = "reminders_channel"

    const val EXTRA_TARGET_TAB = "notification_target_tab"
    const val EXTRA_BOOKING_REF = "notification_booking_ref"

    fun ensureChannels(context: Context) {
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

        val appointmentsChannel = NotificationChannel(
            CHANNEL_APPOINTMENTS,
            "Appointments & Status Updates",
            NotificationManager.IMPORTANCE_HIGH,
        ).apply {
            description = "Booking confirmations, clinic schedule changes, and cancellation notices."
            enableVibration(true)
            enableLights(true)
        }

        val videoChannel = NotificationChannel(
            CHANNEL_VIDEO,
            "Video Consultation Alerts",
            NotificationManager.IMPORTANCE_HIGH,
        ).apply {
            description = "Instant alerts when your private video room opens or Dr. Sudheer is ready."
            enableVibration(true)
            enableLights(true)
        }

        val remindersChannel = NotificationChannel(
            CHANNEL_REMINDERS,
            "Visit Reminders",
            NotificationManager.IMPORTANCE_DEFAULT,
        ).apply {
            description = "Upcoming consultation reminders (24 hours and 30 minutes before your visit)."
            enableVibration(true)
        }

        manager.createNotificationChannel(appointmentsChannel)
        manager.createNotificationChannel(videoChannel)
        manager.createNotificationChannel(remindersChannel)
    }

    fun hasNotificationPermission(context: Context): Boolean {
        val runtimeGranted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS,
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            true
        }
        return runtimeGranted && NotificationManagerCompat.from(context).areNotificationsEnabled()
    }

    fun showSystemNotification(
        context: Context,
        notificationId: Int,
        category: String,
        title: String,
        body: String,
        actionTab: String = "visits",
        bookingRef: String = "",
        prefs: NotificationPrefs = NotificationPrefs(),
        bypassPrefCheck: Boolean = false,
    ) {
        ensureChannels(context)
        if (!hasNotificationPermission(context)) return

        if (!bypassPrefCheck) {
            val allowed = when (category) {
                "video_room" -> prefs.videoAlertsEnabled
                "reminder" -> prefs.visitRemindersEnabled
                else -> prefs.appointmentUpdatesEnabled
            }
            if (!allowed) return
        }

        val channelId = when (category) {
            "video_room" -> CHANNEL_VIDEO
            "reminder" -> CHANNEL_REMINDERS
            else -> CHANNEL_APPOINTMENTS
        }

        val priority = if (category == "reminder") {
            NotificationCompat.PRIORITY_DEFAULT
        } else {
            NotificationCompat.PRIORITY_HIGH
        }

        val tapIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra(EXTRA_TARGET_TAB, actionTab)
            putExtra(EXTRA_BOOKING_REF, bookingRef)
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            notificationId,
            tapIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )

        val builder = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.ic_notification)
            .setColor(0xFF123C3A.toInt())
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(priority)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .setCategory(
                if (category == "video_room") NotificationCompat.CATEGORY_CALL
                else NotificationCompat.CATEGORY_EVENT
            )

        if (category == "video_room") {
            builder.setSubText("Video Consultation")
        } else if (bookingRef.isNotBlank()) {
            builder.setSubText("Ref $bookingRef")
        } else {
            builder.setSubText("Plus Sixty • Dr. Kanugula Sudheer")
        }

        runCatching {
            NotificationManagerCompat.from(context).notify(notificationId, builder.build())
        }
    }
}
