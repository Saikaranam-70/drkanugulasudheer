package com.drsudheer.clinic.notifications

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.drsudheer.clinic.data.ClinicRepository

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            ReminderScheduler.rescheduleSavedReminders(context)
            val repo = ClinicRepository(context)
            if (!repo.getSavedToken().isNullOrBlank()) {
                NotificationSyncWorker.enqueuePeriodicSync(context)
            }
        }
    }
}
