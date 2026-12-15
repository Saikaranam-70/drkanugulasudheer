package com.drsudheer.clinic.notifications

import android.content.Context
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.drsudheer.clinic.data.ClinicRepository
import java.util.concurrent.TimeUnit

class NotificationSyncWorker(
    appContext: Context,
    params: WorkerParameters,
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        val repo = ClinicRepository(applicationContext)
        if (repo.getSavedToken().isNullOrBlank()) {
            return Result.success()
        }

        val prefs = repo.getNotificationPrefs()
        runCatching {
            val response = repo.fetchNotifications()
            val lastSeenId = repo.getLastNotifiedServerId()
            val maxId = response.notifications.maxOfOrNull { it.id } ?: lastSeenId

            if (lastSeenId == 0) {
                // Seed baseline on first sync; notify only unread items from the last 10 minutes
                repo.setLastNotifiedServerId(maxId)
            } else {
                val unseen = response.notifications
                    .filter { it.id > lastSeenId && !it.isRead }
                    .sortedBy { it.id }

                unseen.forEach { n ->
                    NotificationHelper.showSystemNotification(
                        context = applicationContext,
                        notificationId = 10_000 + n.id,
                        category = n.category,
                        title = n.title,
                        body = n.body,
                        actionTab = n.actionTab,
                        bookingRef = n.bookingRef,
                        prefs = prefs,
                    )
                }
                if (maxId > lastSeenId) {
                    repo.setLastNotifiedServerId(maxId)
                }
            }
        }

        runCatching {
            val appointments = repo.fetchMyAppointments()
            ReminderScheduler.syncReminders(
                context = applicationContext,
                appointments = appointments,
                remindersEnabled = prefs.visitRemindersEnabled,
            )
        }

        return Result.success()
    }

    companion object {
        private const val WORK_NAME = "clinic_notification_sync"

        fun enqueuePeriodicSync(context: Context) {
            val constraints = Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build()

            val request = PeriodicWorkRequestBuilder<NotificationSyncWorker>(15, TimeUnit.MINUTES)
                .setConstraints(constraints)
                .build()

            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                WORK_NAME,
                ExistingPeriodicWorkPolicy.KEEP,
                request,
            )
        }

        fun cancelPeriodicSync(context: Context) {
            WorkManager.getInstance(context).cancelUniqueWork(WORK_NAME)
        }
    }
}
