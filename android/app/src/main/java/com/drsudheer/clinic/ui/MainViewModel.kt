package com.drsudheer.clinic.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.drsudheer.clinic.data.AppointmentRecord
import com.drsudheer.clinic.data.CalendarDayStatus
import com.drsudheer.clinic.data.ClinicRepository
import com.drsudheer.clinic.data.CompleteProfilePayload
import com.drsudheer.clinic.data.CreateAppointmentPayload
import com.drsudheer.clinic.data.HealthArticle
import com.drsudheer.clinic.data.PatientProfile
import com.drsudheer.clinic.data.SiteConfig
import com.drsudheer.clinic.data.SlotInfo
import com.drsudheer.clinic.ui.theme.ThemePreference
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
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

class MainViewModel(application: Application) : AndroidViewModel(application) {
    val repository = ClinicRepository(application.applicationContext)

    private val _uiState = MutableStateFlow(AppUiState())
    val uiState: StateFlow<AppUiState> = _uiState.asStateFlow()

    init {
        val savedTheme = runCatching { ThemePreference.valueOf(repository.getThemePreference()) }
            .getOrDefault(ThemePreference.SYSTEM)
        _uiState.update { it.copy(themePreference = savedTheme) }
        bootstrap()
    }

    fun setThemePreference(pref: ThemePreference) {
        repository.saveThemePreference(pref.name)
        _uiState.update { it.copy(themePreference = pref) }
    }

    private fun bootstrap() {
        viewModelScope.launch {
            runCatching { repository.fetchPublicConfig() }
                .onSuccess { cfg -> _uiState.update { it.copy(siteConfig = cfg) } }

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
        repository.saveToken(null)
        _uiState.update {
            AppUiState(
                authStage = AuthStage.WELCOME,
                themePreference = it.themePreference,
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
                    _uiState.update {
                        AppUiState(
                            authStage = AuthStage.WELCOME,
                            themePreference = it.themePreference,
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
                .onSuccess { list -> _uiState.update { it.copy(appointments = list) } }
        }
    }

    fun cancelAppointment(bookingRef: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(loading = true, error = null) }
            runCatching { repository.cancelAppointment(bookingRef) }
                .onSuccess {
                    _uiState.update { it.copy(loading = false, notice = "Appointment $bookingRef cancelled.") }
                    refreshAppointments()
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

    fun submitBooking(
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
                .onSuccess { booked ->
                    _uiState.update {
                        it.copy(
                            bookingLoading = false,
                            latestBooked = booked,
                        )
                    }
                    refreshAppointments()
                }
                .onFailure { err ->
                    _uiState.update { it.copy(bookingLoading = false, error = err.message) }
                }
        }
    }
}
