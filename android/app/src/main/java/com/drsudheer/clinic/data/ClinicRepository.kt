package com.drsudheer.clinic.data

import android.content.Context
import com.drsudheer.clinic.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

class ClinicRepository(context: Context) {
    private val prefs = context.getSharedPreferences("dr_sudheer_patient", Context.MODE_PRIVATE)
    private val baseUrl = BuildConfig.API_BASE_URL.trimEnd('/')
    private val json = Json {
        ignoreUnknownKeys = true
        coerceInputValues = true
    }
    private val client = OkHttpClient.Builder()
        .connectTimeout(45, TimeUnit.SECONDS)
        .readTimeout(45, TimeUnit.SECONDS)
        .writeTimeout(45, TimeUnit.SECONDS)
        .build()

    private val jsonMediaType = "application/json; charset=utf-8".toMediaType()

    fun getSavedToken(): String? = prefs.getString("patient_jwt", null)

    fun saveToken(token: String?) {
        prefs.edit().apply {
            if (token != null) putString("patient_jwt", token) else remove("patient_jwt")
        }.apply()
    }

    fun getThemePreference(): String = prefs.getString("theme_pref", "SYSTEM") ?: "SYSTEM"

    fun saveThemePreference(value: String) {
        prefs.edit().putString("theme_pref", value).apply()
    }

    fun getNotificationPrefs(): NotificationPrefs {
        val raw = prefs.getString("notification_prefs_json", null) ?: return NotificationPrefs()
        return runCatching { json.decodeFromString<NotificationPrefs>(raw) }
            .getOrDefault(NotificationPrefs())
    }

    fun saveNotificationPrefs(np: NotificationPrefs) {
        val raw = json.encodeToString(NotificationPrefs.serializer(), np)
        prefs.edit().putString("notification_prefs_json", raw).apply()
    }

    fun getLastNotifiedServerId(): Int = prefs.getInt("last_notified_server_id", 0)

    fun setLastNotifiedServerId(id: Int) {
        prefs.edit().putInt("last_notified_server_id", id).apply()
    }

    fun getLocalNotifications(): List<PatientNotification> {
        val raw = prefs.getString("local_notifications_json", null) ?: return emptyList()
        return runCatching { json.decodeFromString<List<PatientNotification>>(raw) }
            .getOrDefault(emptyList())
    }

    fun addLocalNotification(
        bookingRef: String = "",
        category: String = "reminder",
        title: String,
        body: String,
        actionTab: String = "visits",
    ): PatientNotification {
        val existing = getLocalNotifications().toMutableList()
        val nextId = -((existing.minOfOrNull { it.id }?.let { kotlin.math.abs(it) } ?: 0) + 1)
        val item = PatientNotification(
            id = nextId,
            bookingRef = bookingRef,
            category = category,
            title = title,
            body = body,
            actionTab = actionTab,
            isRead = false,
            createdAt = java.time.Instant.now().toString(),
            isLocal = true,
        )
        existing.add(0, item)
        val trimmed = existing.take(40)
        val raw = json.encodeToString(kotlinx.serialization.builtins.ListSerializer(PatientNotification.serializer()), trimmed)
        prefs.edit().putString("local_notifications_json", raw).apply()
        return item
    }

    fun markLocalNotificationRead(id: Int) {
        val updated = getLocalNotifications().map {
            if (it.id == id) it.copy(isRead = true) else it
        }
        val raw = json.encodeToString(kotlinx.serialization.builtins.ListSerializer(PatientNotification.serializer()), updated)
        prefs.edit().putString("local_notifications_json", raw).apply()
    }

    fun markAllLocalNotificationsRead() {
        val updated = getLocalNotifications().map { it.copy(isRead = true) }
        val raw = json.encodeToString(kotlinx.serialization.builtins.ListSerializer(PatientNotification.serializer()), updated)
        prefs.edit().putString("local_notifications_json", raw).apply()
    }

    fun getScheduledReminders(): List<ScheduledReminderRecord> {
        val raw = prefs.getString("scheduled_reminders_json", null) ?: return emptyList()
        return runCatching { json.decodeFromString<List<ScheduledReminderRecord>>(raw) }
            .getOrDefault(emptyList())
    }

    fun saveScheduledReminders(list: List<ScheduledReminderRecord>) {
        val raw = json.encodeToString(kotlinx.serialization.builtins.ListSerializer(ScheduledReminderRecord.serializer()), list)
        prefs.edit().putString("scheduled_reminders_json", raw).apply()
    }

    fun clearLocalNotificationState() {
        prefs.edit()
            .remove("last_notified_server_id")
            .remove("local_notifications_json")
            .remove("scheduled_reminders_json")
            .apply()
    }

    fun resolveImageUrl(path: String): String {
        return if (path.startsWith("https://") || path.startsWith("http://")) path else
            BuildConfig.WEB_BASE_URL.trimEnd('/') + "/" + path.trimStart('/')
    }

    fun buildVideoWsUrl(roomCode: String, token: String): String {
        val wsBase = when {
            baseUrl.startsWith("https://") -> "wss://${baseUrl.removePrefix("https://")}"
            baseUrl.startsWith("http://") -> "ws://${baseUrl.removePrefix("http://")}"
            else -> baseUrl
        }
        return "$wsBase/ws/video?roomCode=${URLEncoder.encode(roomCode, "UTF-8")}&role=patient&token=${URLEncoder.encode(token, "UTF-8")}"
    }

    private suspend inline fun <reified T> executeRequest(
        path: String,
        method: String = "GET",
        bodyJson: String? = null,
        bearerToken: String? = getSavedToken(),
    ): T = withContext(Dispatchers.IO) {
        val builder = Request.Builder()
            .url("$baseUrl$path")
            .header("Accept", "application/json")

        if (!bearerToken.isNullOrBlank()) {
            builder.header("Authorization", "Bearer $bearerToken")
        }

        val body = bodyJson?.toRequestBody(jsonMediaType)
        when (method) {
            "POST" -> builder.post(body ?: "{}".toRequestBody(jsonMediaType))
            "PUT" -> builder.put(body ?: "{}".toRequestBody(jsonMediaType))
            "PATCH" -> builder.patch(body ?: "{}".toRequestBody(jsonMediaType))
            "DELETE" -> builder.delete()
            else -> builder.get()
        }

        client.newCall(builder.build()).execute().use { response ->
            val raw = response.body?.string().orEmpty()
            if (!response.isSuccessful) {
                val msg = runCatching { json.decodeFromString<ApiErrorResponse>(raw).error }
                    .getOrNull() ?: "Request failed (${response.code})"
                throw IllegalStateException(msg)
            }
            json.decodeFromString<T>(raw)
        }
    }

    suspend fun requestOtp(email: String): OtpRequestResponse {
        val payload = json.encodeToString(OtpRequestPayload.serializer(), OtpRequestPayload(email))
        return executeRequest("/api/patient/auth/request-otp", "POST", payload, bearerToken = null)
    }

    suspend fun verifyOtp(email: String, otp: String): OtpVerifyResponse {
        val payload = json.encodeToString(OtpVerifyPayload.serializer(), OtpVerifyPayload(email, otp))
        val res: OtpVerifyResponse = executeRequest("/api/patient/auth/verify-otp", "POST", payload, bearerToken = null)
        if (!res.isNewUser && !res.token.isNullOrBlank()) {
            saveToken(res.token)
        }
        return res
    }

    suspend fun completeProfile(onboardingToken: String, payload: CompleteProfilePayload): CompleteProfileResponse {
        val body = json.encodeToString(CompleteProfilePayload.serializer(), payload)
        val res: CompleteProfileResponse = executeRequest(
            "/api/patient/auth/complete-profile",
            "POST",
            body,
            bearerToken = onboardingToken,
        )
        saveToken(res.token)
        return res
    }

    suspend fun fetchMe(): PatientProfile {
        return executeRequest<PatientMeResponse>("/api/patient/me").patient
    }

    suspend fun updateProfile(payload: CompleteProfilePayload): PatientProfile {
        val body = json.encodeToString(CompleteProfilePayload.serializer(), payload)
        return executeRequest<PatientMeResponse>("/api/patient/me", "PUT", body).patient
    }

    suspend fun fetchPublicConfig(): SiteConfig {
        return executeRequest<PublicConfigResponse>("/api/public/config", bearerToken = null).config
    }

    suspend fun fetchCalendarMonth(month: String, mode: String): List<CalendarDayStatus> {
        return executeRequest<CalendarMonthResponse>(
            "/api/appointments/calendar-month?month=$month&type=$mode",
            bearerToken = null,
        ).days
    }

    suspend fun fetchSlots(date: String, mode: String): AvailabilityResponse {
        return executeRequest(
            "/api/appointments/availability?date=$date&type=$mode",
            bearerToken = null,
        )
    }

    suspend fun createAppointment(payload: CreateAppointmentPayload): AppointmentRecord {
        val body = json.encodeToString(CreateAppointmentPayload.serializer(), payload)
        return executeRequest<CreateAppointmentResponse>("/api/appointments", "POST", body).appointment
    }

    suspend fun fetchMyAppointments(): List<AppointmentRecord> {
        return executeRequest<PatientAppointmentsResponse>("/api/patient/appointments").appointments
    }

    suspend fun cancelAppointment(bookingRef: String) {
        executeRequest<Map<String, String>>("/api/patient/appointments/$bookingRef/cancel", "PATCH")
    }

    suspend fun fetchNotifications(): NotificationsResponse {
        return executeRequest("/api/patient/notifications")
    }

    suspend fun markNotificationRead(id: Int) {
        if (id < 0) {
            markLocalNotificationRead(id)
            return
        }
        executeRequest<Map<String, Boolean>>("/api/patient/notifications/$id/read", "PATCH")
    }

    suspend fun markAllNotificationsRead() {
        markAllLocalNotificationsRead()
        runCatching {
            executeRequest<Map<String, Boolean>>("/api/patient/notifications/read-all", "PATCH")
        }
    }

    suspend fun fetchPaymentConfig(): PaymentPublicConfig {
        return executeRequest("/api/payments/config", bearerToken = null)
    }

    suspend fun createPaymentOrder(payload: CreatePaymentOrderPayload): CreatePaymentOrderResponse {
        val body = json.encodeToString(CreatePaymentOrderPayload.serializer(), payload)
        return executeRequest("/api/payments/create-order", "POST", body)
    }

    suspend fun verifyAndBookPayment(payload: VerifyAndBookPayload): AppointmentRecord {
        val body = json.encodeToString(VerifyAndBookPayload.serializer(), payload)
        return executeRequest<CreateAppointmentResponse>("/api/payments/verify-and-book", "POST", body).appointment
    }

    suspend fun deleteAccount() {
        executeRequest<Map<String, String>>("/api/patient/me", "DELETE")
        clearLocalNotificationState()
        saveToken(null)
    }
}
