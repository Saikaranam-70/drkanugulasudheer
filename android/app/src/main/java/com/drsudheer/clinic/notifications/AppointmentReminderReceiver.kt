package com.drsudheer.clinic.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.drsudheer.clinic.data.ClinicRepository

class AppointmentReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val requestCode = intent.getIntExtra(EXTRA_REQUEST_CODE, 4001)
        val bookingRef = intent.getStringExtra(EXTRA_BOOKING_REF).orEmpty()
        val category = intent.getStringExtra(EXTRA_CATEGORY) ?: "reminder"
        val title = intent.getStringExtra(EXTRA_TITLE) ?: "Upcoming Consultation"
        val body = intent.getStringExtra(EXTRA_BODY) ?: "You have an upcoming appointment with Dr. Kanugula Sudheer."

        val repo = ClinicRepository(context)
        val prefs = repo.getNotificationPrefs()

        repo.addLocalNotification(
            bookingRef = bookingRef,
            category = category,
            title = title,
            body = body,
            actionTab = "visits",
        )

        NotificationHelper.showSystemNotification(
            context = context,
            notificationId = requestCode,
            category = category,
            title = title,
            body = body,
            actionTab = "visits",
            bookingRef = bookingRef,
            prefs = prefs,
        )
    }

    companion object {
        const val EXTRA_REQUEST_CODE = "req_code"
        const val EXTRA_BOOKING_REF = "booking_ref"
        const val EXTRA_CATEGORY = "category"
        const val EXTRA_TITLE = "title"
        const val EXTRA_BODY = "body"
    }
}
