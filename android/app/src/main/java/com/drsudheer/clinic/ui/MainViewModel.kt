package com.drsudheer.clinic.ui

import android.app.Activity
import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.drsudheer.clinic.data.AppointmentRecord
import com.drsudheer.clinic.data.CalendarDayStatus
import com.drsudheer.clinic.data.ClinicRepository
import com.drsudheer.clinic.data.CompleteProfilePayload
import com.drsudheer.clinic.data.CreateAppointmentPayload
import com.drsudheer.clinic.data.CreatePaymentOrderPayload
import com.drsudheer.clinic.data.HealthArticle
import com.drsudheer.clinic.data.NotificationPrefs
import com.drsudheer.clinic.data.PatientNotification
import com.drsudheer.clinic.data.PatientProfile
import com.drsudheer.clinic.data.PaymentPublicConfig
import com.drsudheer.clinic.data.SiteConfig
import com.drsudheer.clinic.data.SlotInfo
import com.drsudheer.clinic.data.VerifyAndBookPayload
import com.drsudheer.clinic.notifications.NotificationHelper
import com.drsudheer.clinic.notifications.NotificationSyncWorker
import com.drsudheer.clinic.notifications.ReminderScheduler
import com.drsudheer.clinic.ui.theme.ThemePreference
import com.razorpay.Checkout
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.time.YearMonth

enum class AuthStage {
    CHECKING_SESSION,
    WELCOME,
    EMAIL_INPUT,
    OTP_VERIFY,
    PERSONAL_DETAILS,
    AUTHENTICATED,
}

data class VideoSessionInfo(
    val roomCode: String,
    val token: String,
    val bookingRef: String,
    val appointmentDate: String,
    val timeSlot: String,
)

data class AppUiState(
    val authStage: AuthStage = AuthStage.CHECKING_SESSION,
    val themePreference: ThemePreference = ThemePreference.SYSTEM,
    val loading: Boolean = false,
    val error: String? = null,
    val notice: String? = null,
    val pendingEmail: String = "",
    val devOtpHint: String? = null,
    val onboardingToken: String? = null,
    val patient: PatientProfile? = null,
    val siteConfig: SiteConfig = SiteConfig(),
    val articles: List<HealthArticle> = emptyList(),
    val appointments: List<AppointmentRecord> = emptyList(),
    // Notifications state
    val notifications: List<PatientNotification> = emptyList(),
    val unreadNotificationCount: Int = 0,
    val notificationPrefs: NotificationPrefs = NotificationPrefs(),
    val hasOsNotificationPermission: Boolean = true,
    // Razorpay pre-payment config
    val paymentConfig: PaymentPublicConfig = PaymentPublicConfig(),
    // Booking flow state
    val bookingMode: String = "in_person",
    val bookingMonth: String = YearMonth.now().toString(),
    val calendarDays: List<CalendarDayStatus> = emptyList(),
    val selectedDate: String = "",
    val slots: List<SlotInfo> = emptyList(),
    val selectedSlot: String = "",
    val bookingLoading: Boolean = false,
    val latestBooked: AppointmentRecord? = null,
)

private data class PendingRazorpayBooking(
    val orderId: String,
    val amountInr: Int,
    val consultationType: String,
    val appointmentDate: String,
    val timeSlot: String,
    val patientName: String,
    val patientPhone: String,
    val patientEmail: String,
    val patientAge: Int,
    val patientGender: String,
    val reason: String,
    val visitType: String,
)

class MainViewModel(application: Application) : AndroidViewModel(application) {
    val repository = ClinicRepository(application.applicationContext)
    private val appContext = application.applicationContext
    private var notificationPollJob: Job? = null
    private var pendingCheckout: PendingRazorpayBooking? = null

    private val _uiState = MutableStateFlow(AppUiState())
    val uiState: StateFlow<AppUiState> = _uiState.asStateFlow()

    init {
        NotificationHelper.ensureChannels(appContext)
        val savedTheme = runCatching { ThemePreference.valueOf(repository.getThemePreference()) }
            .getOrDefault(ThemePreference.SYSTEM)
        val savedNotifPrefs = repository.getNotificationPrefs()
        val hasPerm = NotificationHelper.hasNotificationPermission(appContext)
        _uiState.update {
            it.copy(
                themePreference = savedTheme,
                notificationPrefs = savedNotifPrefs,
                hasOsNotificationPermission = hasPerm,
            )
        }
        bootstrap()
    }

    fun refreshOsNotificationPermission() {
        _uiState.update {
            it.copy(hasOsNotificationPermission = NotificationHelper.hasNotificationPermission(appContext))
        }
    }

    private fun startAuthenticatedNotificationSync() {
        NotificationSyncWorker.enqueuePeriodicSync(appContext)
        refreshNotifications(postSystemAlerts = true)
        refreshPaymentConfig()
        notificationPollJob?.cancel()
        notificationPollJob = viewModelScope.launch {
            while (true) {
                delay(25_000L)
                if (_uiState.value.authStage == AuthStage.AUTHENTICATED) {
                    refreshNotifications(postSystemAlerts = true)
                    refreshAppointments()
                }
            }
        }
    }

    private fun stopAuthenticatedNotificationSync() {
        notificationPollJob?.cancel()
        notificationPollJob = null
        NotificationSyncWorker.cancelPeriodicSync(appContext)
        ReminderScheduler.cancelAllReminders(appContext)
    }

    fun setThemePreference(pref: ThemePreference) {
        repository.saveThemePreference(pref.name)
        _uiState.update { it.copy(themePreference = pref) }
    }

    private fun bootstrap() {
        viewModelScope.launch {
            runCatching { repository.fetchPublicConfig() }
                .onSuccess { cfg -> _uiState.update { it.copy(siteConfig = cfg) } }

            runCatching { repository.fetchPaymentConfig() }
                .onSuccess { payCfg -> _uiState.update { it.copy(paymentConfig = payCfg) } }

            runCatching { repository.fetchArticles() }
                .onSuccess { list -> _uiState.update { it.copy(articles = list) } }

            val token = repository.getSavedToken()
            if (token.isNullOrBlank()) {
                _uiState.update { it.copy(authStage = AuthStage.WELCOME) }
            } else {
                runCatching { repository.fetchMe() }
                    .onSuccess { profile ->
                        _uiState.update {
                            it.copy(
                                authStage = AuthStage.AUTHENTICATED,
                                patient = profile,
                            )
                        }
                        refreshAppointments()
                        startAuthenticatedNotificationSync()
                    }
                    .onFailure {
                        repository.saveToken(null)
                        _uiState.update { it.copy(authStage = AuthStage.WELCOME) }
                    }
            }
        }
    }

    fun clearError() = _uiState.update { it.copy(error = null, notice = null) }

    fun goToWelcome() {
        _uiState.update { it.copy(authStage = AuthStage.WELCOME, error = null, notice = null) }
    }

    fun goToEmailAuth() {
        _uiState.update { it.copy(authStage = AuthStage.EMAIL_INPUT, error = null) }
    }

    fun backToEmailInput() {
        _uiState.update { it.copy(authStage = AuthStage.EMAIL_INPUT, error = null, devOtpHint = null) }
    }

    fun requestOtp(email: String) {
        val clean = email.trim().lowercase()
        if (clean.isBlank() || !clean.contains("@")) {
            _uiState.update { it.copy(error = "Please enter a valid email address.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null, notice = null) }
            runCatching { repository.requestOtp(clean) }
                .onSuccess { res ->
                    _uiState.update {
                        it.copy(
                            loading = false,
                            authStage = AuthStage.OTP_VERIFY,
                            pendingEmail = clean,
                            devOtpHint = res.devOtp,
                            notice = res.message,
                        )
                    }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(loading = false, error = err.message) }
                }
        }
    }

    fun verifyOtp(otp: String) {
        if (otp.length != 6) {
            _uiState.update { it.copy(error = "Please enter the 6-digit verification code.") }
            return
        }
        val email = _uiState.value.pendingEmail
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null, notice = null) }
            runCatching { repository.verifyOtp(email, otp) }
                .onSuccess { res ->
                    if (!res.isNewUser && res.patient != null) {
                        _uiState.update {
                            it.copy(
                                loading = false,
                                authStage = AuthStage.AUTHENTICATED,
                                patient = res.patient,
                                devOtpHint = null,
                            )
                        }
                        refreshAppointments()
                        startAuthenticatedNotificationSync()
                    } else {
                        _uiState.update {
                            it.copy(
                                loading = false,
                                authStage = AuthStage.PERSONAL_DETAILS,
                                onboardingToken = res.onboardingToken,
                                devOtpHint = null,
                            )
                        }
                    }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(loading = false, error = err.message) }
                }
        }
    }

    fun completeProfile(
        fullName: String,
        phone: String,
        age: Int,
        gender: String,
        bloodGroup: String,
        city: String,
    ) {
        val onboardingToken = _uiState.value.onboardingToken ?: run {
            _uiState.update { it.copy(error = "Session expired. Verify email again.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            runCatching {
                repository.completeProfile(
                    onboardingToken,
                    CompleteProfilePayload(
                        fullName = fullName.trim(),
                        phone = phone.trim(),
                        age = age,
                        gender = gender,
                        bloodGroup = bloodGroup.trim(),
                        city = city.trim(),
                    ),
                )
            }
                .onSuccess { res ->
                    _uiState.update {
                        it.copy(
                            loading = false,
                            authStage = AuthStage.AUTHENTICATED,
                            patient = res.patient,
                            onboardingToken = null,
                        )
                    }
                    refreshAppointments()
                    startAuthenticatedNotificationSync()
                }
                .onFailure { err ->
                    _uiState.update { it.copy(loading = false, error = err.message) }
                }
        }
    }

    fun updateProfile(
        fullName: String,
        phone: String,
        age: Int,
        gender: String,
        bloodGroup: String,
        city: String,
    ) {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null, notice = null) }
            runCatching {
                repository.updateProfile(
                    CompleteProfilePayload(fullName, phone, age, gender, bloodGroup, city),
                )
            }
                .onSuccess { updated ->
                    _uiState.update {
                        it.copy(
                            loading = false,
                            patient = updated,
                            notice = "Personal details updated.",
                        )
                    }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(loading = false, error = err.message) }
                }
        }
    }

    fun logout() {
        stopAuthenticatedNotificationSync()
        repository.clearLocalNotificationState()
        repository.saveToken(null)
        _uiState.update {
            AppUiState(
                authStage = AuthStage.WELCOME,
                themePreference = it.themePreference,
                notificationPrefs = it.notificationPrefs,
                hasOsNotificationPermission = it.hasOsNotificationPermission,
                siteConfig = it.siteConfig,
                articles = it.articles,
            )
        }
    }

    fun deleteAccount() {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            runCatching { repository.deleteAccount() }
                .onSuccess {
                    stopAuthenticatedNotificationSync()
                    _uiState.update {
                        AppUiState(
                            authStage = AuthStage.WELCOME,
                            themePreference = it.themePreference,
                            notificationPrefs = it.notificationPrefs,
                            hasOsNotificationPermission = it.hasOsNotificationPermission,
                            siteConfig = it.siteConfig,
                            articles = it.articles,
                        )
                    }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(loading = false, error = err.message) }
                }
        }
    }

    fun refreshAppointments() {
        viewModelScope.launch {
            runCatching { repository.fetchMyAppointments() }
                .onSuccess { list ->
                    _uiState.update { it.copy(appointments = list) }
                    ReminderScheduler.syncReminders(
                        context = appContext,
                        appointments = list,
                        remindersEnabled = _uiState.value.notificationPrefs.visitRemindersEnabled,
                    )
                }
        }
    }

    fun refreshNotifications(postSystemAlerts: Boolean = false) {
        viewModelScope.launch {
            val localItems = repository.getLocalNotifications()
            val serverItems = runCatching { repository.fetchNotifications().notifications }.getOrNull()

            if (serverItems != null && postSystemAlerts) {
                val prefs = _uiState.value.notificationPrefs
                val lastSeenId = repository.getLastNotifiedServerId()
                val maxId = serverItems.maxOfOrNull { it.id } ?: lastSeenId
                if (lastSeenId == 0) {
                    repository.setLastNotifiedServerId(maxId)
                } else {
                    serverItems
                        .filter { it.id > lastSeenId && !it.isRead }
                        .sortedBy { it.id }
                        .forEach { n ->
                            NotificationHelper.showSystemNotification(
                                context = appContext,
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
                        repository.setLastNotifiedServerId(maxId)
                    }
                }
            }

            val merged = ((serverItems ?: emptyList()) + localItems)
                .sortedByDescending { it.createdAt }
            _uiState.update {
                it.copy(
                    notifications = merged,
                    unreadNotificationCount = merged.count { n -> !n.isRead },
                )
            }
        }
    }

    fun markNotificationRead(id: Int) {
        _uiState.update { state ->
            val next = state.notifications.map { if (it.id == id) it.copy(isRead = true) else it }
            state.copy(notifications = next, unreadNotificationCount = next.count { !it.isRead })
        }
        viewModelScope.launch {
            runCatching { repository.markNotificationRead(id) }
        }
    }

    fun markAllNotificationsRead() {
        _uiState.update { state ->
            val next = state.notifications.map { it.copy(isRead = true) }
            state.copy(notifications = next, unreadNotificationCount = 0)
        }
        viewModelScope.launch {
            runCatching { repository.markAllNotificationsRead() }
        }
    }

    fun updateNotificationPrefs(update: (NotificationPrefs) -> NotificationPrefs) {
        val next = update(_uiState.value.notificationPrefs)
        repository.saveNotificationPrefs(next)
        _uiState.update { it.copy(notificationPrefs = next) }
        ReminderScheduler.syncReminders(
            context = appContext,
            appointments = _uiState.value.appointments,
            remindersEnabled = next.visitRemindersEnabled,
        )
    }

    fun sendTestNotification() {
        refreshOsNotificationPermission()
        val prefs = _uiState.value.notificationPrefs
        val item = repository.addLocalNotification(
            category = "general",
            title = "Plus Sixty Notifications Active",
            body = "You will receive instant alerts here when Dr. Kanugula Sudheer confirms visits, sends reminders, or opens video rooms.",
            actionTab = "visits",
        )
        NotificationHelper.showSystemNotification(
            context = appContext,
            notificationId = 9000 + kotlin.math.abs(item.id),
            category = "booking",
            title = item.title,
            body = item.body,
            actionTab = "notifications",
            prefs = prefs,
            bypassPrefCheck = true,
        )
        refreshNotifications(postSystemAlerts = false)
        _uiState.update {
            it.copy(
                notice = if (NotificationHelper.hasNotificationPermission(appContext)) {
                    "Test notification sent! Check your notification shade."
                } else {
                    "Added to inbox. Enable Android notification permission to show alerts in the system bar."
                }
            )
        }
    }

    fun cancelAppointment(bookingRef: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            runCatching { repository.cancelAppointment(bookingRef) }
                .onSuccess {
                    _uiState.update { it.copy(loading = false, notice = "Appointment $bookingRef cancelled.") }
                    val local = repository.addLocalNotification(
                        bookingRef = bookingRef,
                        category = "status_update",
                        title = "Appointment Cancelled",
                        body = "Booking $bookingRef has been cancelled.",
                        actionTab = "visits",
                    )
                    NotificationHelper.showSystemNotification(
                        context = appContext,
                        notificationId = 5000 + kotlin.math.abs(local.id),
                        category = "status_update",
                        title = local.title,
                        body = local.body,
                        actionTab = "visits",
                        bookingRef = bookingRef,
                        prefs = _uiState.value.notificationPrefs,
                    )
                    refreshAppointments()
                    refreshNotifications(postSystemAlerts = false)
                }
                .onFailure { err ->
                    _uiState.update { it.copy(loading = false, error = err.message) }
                }
        }
    }

    fun loadCalendar(mode: String = _uiState.value.bookingMode, month: String = _uiState.value.bookingMonth) {
        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    bookingMode = mode,
                    bookingMonth = month,
                    bookingLoading = true,
                    error = null,
                )
            }
            runCatching { repository.fetchCalendarMonth(month, mode) }
                .onSuccess { days ->
                    _uiState.update { it.copy(calendarDays = days, bookingLoading = false) }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(bookingLoading = false, error = err.message) }
                }
        }
    }

    fun selectDateAndFetchSlots(date: String) {
        val mode = _uiState.value.bookingMode
        viewModelScope.launch {
            _uiState.update {
                it.copy(
                    selectedDate = date,
                    selectedSlot = "",
                    bookingLoading = true,
                    error = null,
                )
            }
            runCatching { repository.fetchSlots(date, mode) }
                .onSuccess { res ->
                    _uiState.update { it.copy(slots = res.slots, bookingLoading = false) }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(bookingLoading = false, error = err.message) }
                }
        }
    }

    fun selectSlot(time: String) {
        _uiState.update { it.copy(selectedSlot = time) }
    }

    fun resetLatestBooked() {
        _uiState.update { it.copy(latestBooked = null, selectedDate = "", selectedSlot = "") }
    }

    fun refreshPaymentConfig() {
        viewModelScope.launch {
            runCatching { repository.fetchPaymentConfig() }
                .onSuccess { payCfg -> _uiState.update { it.copy(paymentConfig = payCfg) } }
        }
    }

    fun startBookingOrRazorpay(
        activity: Activity?,
        patientName: String,
        patientPhone: String,
        patientAge: Int,
        patientGender: String,
        reason: String,
        visitType: String,
    ) {
        viewModelScope.launch {
            _uiState.update { it.copy(bookingLoading = true, error = null) }
            val currentCfg = _uiState.value.paymentConfig
            val liveCfg = if (currentCfg.enabled) {
                currentCfg
            } else {
                runCatching { repository.fetchPaymentConfig() }
                    .onSuccess { fetched -> _uiState.update { it.copy(paymentConfig = fetched) } }
                    .getOrDefault(currentCfg)
            }

            val state = _uiState.value
            val feeInr = if (state.bookingMode == "online_video") {
                liveCfg.videoFeeInr
            } else {
                liveCfg.inPersonFeeInr
            }

            if (!liveCfg.enabled || feeInr <= 0 || activity == null) {
                submitBookingDirect(patientName, patientPhone, patientAge, patientGender, reason, visitType)
                return@launch
            }

            runCatching {
                repository.createPaymentOrder(
                    CreatePaymentOrderPayload(
                        consultationType = state.bookingMode,
                        appointmentDate = state.selectedDate,
                        timeSlot = state.selectedSlot,
                        patientName = patientName.trim(),
                        patientPhone = patientPhone.trim(),
                        patientEmail = state.patient?.email.orEmpty(),
                    ),
                )
            }
                .onSuccess { order ->
                    pendingCheckout = PendingRazorpayBooking(
                        orderId = order.orderId,
                        amountInr = order.amountInr,
                        consultationType = state.bookingMode,
                        appointmentDate = state.selectedDate,
                        timeSlot = state.selectedSlot,
                        patientName = patientName.trim(),
                        patientPhone = patientPhone.trim(),
                        patientEmail = state.patient?.email.orEmpty(),
                        patientAge = patientAge,
                        patientGender = patientGender,
                        reason = reason.trim(),
                        visitType = visitType,
                    )

                    runCatching {
                        val checkout = Checkout()
                        checkout.setKeyID(order.keyId)
                        val options = JSONObject().apply {
                            put("name", order.clinicName.ifBlank { "Plus Sixty — Dr. Kanugula Sudheer" })
                            put(
                                "description",
                                if (state.bookingMode == "online_video") {
                                    "Online Video Consultation (${state.selectedDate})"
                                } else {
                                    "Visakhapatnam Clinic Visit (${state.selectedDate})"
                                },
                            )
                            put("order_id", order.orderId)
                            put("currency", order.currency)
                            put("amount", order.amountPaise)
                            put("theme", JSONObject().apply { put("color", "#123C3A") })
                            put(
                                "prefill",
                                JSONObject().apply {
                                    put("name", patientName.trim())
                                    put("contact", patientPhone.trim())
                                    if (!state.patient?.email.isNullOrBlank()) {
                                        put("email", state.patient?.email)
                                    }
                                },
                            )
                        }
                        checkout.open(activity, options)
                    }.onFailure { err ->
                        pendingCheckout = null
                        _uiState.update {
                            it.copy(
                                bookingLoading = false,
                                error = err.message ?: "Unable to launch Razorpay Checkout.",
                            )
                        }
                    }
                }
                .onFailure { err ->
                    _uiState.update { it.copy(bookingLoading = false, error = err.message) }
                }
        }
    }

    fun onRazorpayPaymentSuccess(orderId: String?, paymentId: String?, signature: String?) {
        val draft = pendingCheckout ?: return
        val resolvedOrderId = orderId?.takeIf { it.isNotBlank() } ?: draft.orderId
        val resolvedPaymentId = paymentId.orEmpty()
        val resolvedSig = signature.orEmpty()

        viewModelScope.launch {
            _uiState.update { it.copy(bookingLoading = true, error = null) }
            runCatching {
                repository.verifyAndBookPayment(
                    VerifyAndBookPayload(
                        consultationType = draft.consultationType,
                        appointmentDate = draft.appointmentDate,
                        timeSlot = draft.timeSlot,
                        patientName = draft.patientName,
                        patientPhone = draft.patientPhone,
                        patientEmail = draft.patientEmail,
                        patientAge = draft.patientAge,
                        patientGender = draft.patientGender,
                        reason = draft.reason,
                        visitType = draft.visitType,
                        razorpayOrderId = resolvedOrderId,
                        razorpayPaymentId = resolvedPaymentId,
                        razorpaySignature = resolvedSig,
                    ),
                )
            }
                .onSuccess { booked ->
                    pendingCheckout = null
                    handleBookingSuccess(booked)
                }
                .onFailure { err ->
                    _uiState.update {
                        it.copy(
                            bookingLoading = false,
                            error = err.message ?: "Payment verification failed. Contact ${it.siteConfig.doctor.phone}.",
                        )
                    }
                }
        }
    }

    fun onRazorpayPaymentError(code: Int, description: String?) {
        pendingCheckout = null
        val readable = when {
            code == Checkout.PAYMENT_CANCELED -> "Razorpay payment cancelled. Your slot has not been booked."
            !description.isNullOrBlank() -> runCatching {
                JSONObject(description).optJSONObject("error")?.optString("description")
            }.getOrNull()?.takeIf { it.isNotBlank() } ?: description
            else -> "Payment could not be completed. Please try again."
        }
        _uiState.update { it.copy(bookingLoading = false, error = readable) }
    }

    private fun submitBookingDirect(
        patientName: String,
        patientPhone: String,
        patientAge: Int,
        patientGender: String,
        reason: String,
        visitType: String,
    ) {
        val state = _uiState.value
        viewModelScope.launch {
            _uiState.update { it.copy(bookingLoading = true, error = null) }
            runCatching {
                repository.createAppointment(
                    CreateAppointmentPayload(
                        consultationType = state.bookingMode,
                        appointmentDate = state.selectedDate,
                        timeSlot = state.selectedSlot,
                        patientName = patientName.trim(),
                        patientPhone = patientPhone.trim(),
                        patientEmail = state.patient?.email.orEmpty(),
                        patientAge = patientAge,
                        patientGender = patientGender,
                        reason = reason.trim(),
                        visitType = visitType,
                    )
                )
            }
                .onSuccess { booked -> handleBookingSuccess(booked) }
                .onFailure { err ->
                    _uiState.update { it.copy(bookingLoading = false, error = err.message) }
                }
        }
    }

    private suspend fun handleBookingSuccess(booked: AppointmentRecord) {
        _uiState.update {
            it.copy(
                bookingLoading = false,
                latestBooked = booked,
            )
        }
        val modeLabel = if (booked.consultationType == "online_video") "video consultation" else "clinic visit"
        val serverOk = runCatching { repository.fetchNotifications() }.isSuccess
        if (!serverOk) {
            val local = repository.addLocalNotification(
                bookingRef = booked.bookingRef,
                category = "booking",
                title = if (booked.paymentStatus == "paid" || booked.status == "confirmed") "Appointment Booked" else "Appointment Request Received",
                body = if (booked.status == "confirmed") {
                    "Your $modeLabel (${booked.bookingRef}) for ${booked.appointmentDate} at ${booked.timeSlot} is confirmed and booked."
                } else {
                    "Your $modeLabel (${booked.bookingRef}) for ${booked.appointmentDate} at ${booked.timeSlot} has been submitted."
                },
                actionTab = "visits",
            )
            NotificationHelper.showSystemNotification(
                context = appContext,
                notificationId = kotlin.math.abs(booked.bookingRef.hashCode()),
                category = "booking",
                title = local.title,
                body = local.body,
                actionTab = "visits",
                bookingRef = booked.bookingRef,
                prefs = _uiState.value.notificationPrefs,
            )
            refreshNotifications(postSystemAlerts = false)
        } else {
            refreshNotifications(postSystemAlerts = true)
        }
        refreshAppointments()
    }
}
