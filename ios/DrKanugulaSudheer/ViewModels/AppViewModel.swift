import Foundation

enum AuthStage {
    case checkingSession
    case welcome
    case emailInput
    case otpVerify
    case personalDetails
    case authenticated
}

@MainActor
final class AppViewModel: ObservableObject {
    @Published var authStage: AuthStage = .checkingSession
    @Published var loading = false
    @Published var errorMessage: String?
    @Published var pendingEmail = ""
    @Published var devOtpHint: String?
    @Published var onboardingToken: String?

    @Published var patient: PatientProfile?
    @Published var siteConfig = SiteConfig()
    @Published var articles: [HealthArticle] = []
    @Published var appointments: [AppointmentRecord] = []

    // Booking State
    @Published var bookingMode = "in_person"
    @Published var calendarDays: [CalendarDayStatus] = []
    @Published var selectedDate = ""
    @Published var slots: [SlotInfo] = []
    @Published var selectedSlot = ""
    @Published var bookingLoading = false
    @Published var latestBooked: AppointmentRecord?

    init() {
        Task { await bootstrap() }
    }

    func bootstrap() async {
        if let cfg = try? await APIClient.shared.fetchPublicConfig() {
            siteConfig = cfg
        }
        if let arts = try? await APIClient.shared.fetchArticles() {
            articles = arts
        }

        if APIClient.shared.savedToken != nil {
            do {
                patient = try await APIClient.shared.fetchMe()
                authStage = .authenticated
                await refreshAppointments()
            } catch {
                APIClient.shared.savedToken = nil
                authStage = .welcome
            }
        } else {
            authStage = .welcome
        }
    }

    func requestOtp(email: String) async {
        let clean = email.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard clean.contains("@") else {
            errorMessage = "Please enter a valid email address."
            return
        }
        loading = true
        errorMessage = nil
        do {
            let res = try await APIClient.shared.requestOtp(email: clean)
            pendingEmail = clean
            devOtpHint = res.devOtp
            authStage = .otpVerify
        } catch {
            errorMessage = error.localizedDescription
        }
        loading = false
    }

    func verifyOtp(_ otp: String) async {
        guard otp.count == 6 else {
            errorMessage = "Enter the 6-digit verification code."
            return
        }
        loading = true
        errorMessage = nil
        do {
            let res = try await APIClient.shared.verifyOtp(email: pendingEmail, otp: otp)
            if !res.isNewUser, let existing = res.patient {
                patient = existing
                devOtpHint = nil
                authStage = .authenticated
                await refreshAppointments()
            } else {
                onboardingToken = res.onboardingToken
                devOtpHint = nil
                authStage = .personalDetails
            }
        } catch {
            errorMessage = error.localizedDescription
        }
        loading = false
    }

    func completeProfile(
        fullName: String,
        phone: String,
        age: Int,
        gender: String,
        bloodGroup: String,
        city: String
    ) async {
        guard let token = onboardingToken else {
            errorMessage = "Onboarding session expired. Verify your email again."
            return
        }
        loading = true
        errorMessage = nil
        do {
            let res = try await APIClient.shared.completeProfile(
                onboardingToken: token,
                fullName: fullName,
                phone: phone,
                age: age,
                gender: gender,
                bloodGroup: bloodGroup,
                city: city
            )
            patient = res.patient
            onboardingToken = nil
            authStage = .authenticated
            await refreshAppointments()
        } catch {
            errorMessage = error.localizedDescription
        }
        loading = false
    }

    func updateProfile(
        fullName: String,
        phone: String,
        age: Int,
        gender: String,
        bloodGroup: String,
        city: String
    ) async {
        loading = true
        errorMessage = nil
        do {
            patient = try await APIClient.shared.updateProfile(
                fullName: fullName,
                phone: phone,
                age: age,
                gender: gender,
                bloodGroup: bloodGroup,
                city: city
            )
        } catch {
            errorMessage = error.localizedDescription
        }
        loading = false
    }

    func refreshAppointments() async {
        if let list = try? await APIClient.shared.fetchMyAppointments() {
            appointments = list
        }
    }

    func cancelAppointment(_ ref: String) async {
        do {
            try await APIClient.shared.cancelAppointment(bookingRef: ref)
            await refreshAppointments()
        } catch {
            errorMessage = error.localizedDescription
        }
    }

    func loadCalendar(mode: String? = nil, month: String? = nil) async {
        if let mode { bookingMode = mode }
        bookingLoading = true
        errorMessage = nil
        let monthStr: String = {
            if let month { return month }
            let formatter = DateFormatter()
            formatter.dateFormat = "yyyy-MM"
            return formatter.string(from: Date())
        }()
        do {
            calendarDays = try await APIClient.shared.fetchCalendarMonth(month: monthStr, mode: bookingMode)
        } catch {
            errorMessage = error.localizedDescription
        }
        bookingLoading = false
    }

    func selectDate(_ date: String) async {
        selectedDate = date
        selectedSlot = ""
        bookingLoading = true
        errorMessage = nil
        do {
            slots = try await APIClient.shared.fetchSlots(date: date, mode: bookingMode)
        } catch {
            errorMessage = error.localizedDescription
        }
        bookingLoading = false
    }

    func submitBooking(
        patientName: String,
        patientPhone: String,
        patientAge: Int,
        patientGender: String,
        reason: String,
        visitType: String
    ) async {
        bookingLoading = true
        errorMessage = nil
        do {
            latestBooked = try await APIClient.shared.createAppointment(
                consultationType: bookingMode,
                appointmentDate: selectedDate,
                timeSlot: selectedSlot,
                patientName: patientName,
                patientPhone: patientPhone,
                patientEmail: patient?.email ?? "",
                patientAge: patientAge,
                patientGender: patientGender,
                reason: reason,
                visitType: visitType
            )
            await refreshAppointments()
        } catch {
            errorMessage = error.localizedDescription
        }
        bookingLoading = false
    }

    func logout() {
        APIClient.shared.savedToken = nil
        patient = nil
        appointments = []
        latestBooked = nil
        authStage = .welcome
    }

    func deleteAccount() async {
        loading = true
        errorMessage = nil
        do {
            try await APIClient.shared.deleteAccount()
            logout()
        } catch {
            errorMessage = error.localizedDescription
        }
        loading = false
    }
}
