import Foundation

enum APIConfig {
    #if DEBUG
    static let apiBaseURL = "http://localhost:4000"
    static let webBaseURL = "http://localhost:5173"
    #else
    static let apiBaseURL = "https://dr-kanugula-sudheer-platform.onrender.com"
    static let webBaseURL = "https://dr-kanugula-sudheer-platform.onrender.com"
    #endif
}

final class APIClient {
    static let shared = APIClient()

    private let tokenKey = "ks_patient_jwt"

    var savedToken: String? {
        get { UserDefaults.standard.string(forKey: tokenKey) }
        set {
            if let newValue {
                UserDefaults.standard.set(newValue, forKey: tokenKey)
            } else {
                UserDefaults.standard.removeObject(forKey: tokenKey)
            }
        }
    }

    func resolveImageURL(_ path: String) -> URL? {
        if path.hasPrefix("http") { return URL(string: path) }
        return URL(string: "\(APIConfig.apiBaseURL)\(path)")
    }

    func videoWsURL(roomCode: String, token: String) -> URL? {
        let wsBase = APIConfig.apiBaseURL
            .replacingOccurrences(of: "https://", with: "wss://")
            .replacingOccurrences(of: "http://", with: "ws://")
        return URL(string: "\(wsBase)/ws/video?roomCode=\(roomCode)&role=patient&token=\(token)")
    }

    private func request<T: Decodable>(
        path: String,
        method: String = "GET",
        body: [String: Any]? = nil,
        bearerToken: String? = nil
    ) async throws -> T {
        guard let url = URL(string: "\(APIConfig.apiBaseURL)\(path)") else {
            throw URLError(.badURL)
        }

        var req = URLRequest(url: url)
        req.httpMethod = method
        req.setValue("application/json", forHTTPHeaderField: "Accept")

        if let token = bearerToken ?? savedToken {
            req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        if let body {
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            req.httpBody = try JSONSerialization.data(withJSONObject: body)
        }

        let (data, response) = try await URLSession.shared.data(for: req)
        guard let http = response as? HTTPURLResponse else {
            throw URLError(.badServerResponse)
        }

        if !(200...299).contains(http.statusCode) {
            if let apiErr = try? JSONDecoder().decode(APIErrorPayload.self, from: data) {
                throw NSError(domain: "ClinicAPI", code: http.statusCode, userInfo: [NSLocalizedDescriptionKey: apiErr.error])
            }
            throw NSError(domain: "ClinicAPI", code: http.statusCode, userInfo: [NSLocalizedDescriptionKey: "Request failed (\(http.statusCode))"])
        }

        return try JSONDecoder().decode(T.self, from: data)
    }

    func requestOtp(email: String) async throws -> OtpRequestResponse {
        try await request(path: "/api/patient/auth/request-otp", method: "POST", body: ["email": email], bearerToken: nil)
    }

    func verifyOtp(email: String, otp: String) async throws -> OtpVerifyResponse {
        let res: OtpVerifyResponse = try await request(
            path: "/api/patient/auth/verify-otp",
            method: "POST",
            body: ["email": email, "otp": otp],
            bearerToken: nil
        )
        if !res.isNewUser, let token = res.token {
            savedToken = token
        }
        return res
    }

    func completeProfile(
        onboardingToken: String,
        fullName: String,
        phone: String,
        age: Int,
        gender: String,
        bloodGroup: String,
        city: String
    ) async throws -> CompleteProfileResponse {
        let res: CompleteProfileResponse = try await request(
            path: "/api/patient/auth/complete-profile",
            method: "POST",
            body: [
                "fullName": fullName,
                "phone": phone,
                "age": age,
                "gender": gender,
                "bloodGroup": bloodGroup,
                "city": city,
            ],
            bearerToken: onboardingToken
        )
        savedToken = res.token
        return res
    }

    func fetchMe() async throws -> PatientProfile {
        let res: PatientMeResponse = try await request(path: "/api/patient/me")
        return res.patient
    }

    func updateProfile(
        fullName: String,
        phone: String,
        age: Int,
        gender: String,
        bloodGroup: String,
        city: String
    ) async throws -> PatientProfile {
        let res: PatientMeResponse = try await request(
            path: "/api/patient/me",
            method: "PUT",
            body: [
                "fullName": fullName,
                "phone": phone,
                "age": age,
                "gender": gender,
                "bloodGroup": bloodGroup,
                "city": city,
            ]
        )
        return res.patient
    }

    func fetchPublicConfig() async throws -> SiteConfig {
        let res: PublicConfigResponse = try await request(path: "/api/public/config", bearerToken: nil)
        return res.config
    }

    func fetchArticles() async throws -> [HealthArticle] {
        let res: ArticlesResponse = try await request(path: "/api/public/articles", bearerToken: nil)
        return res.articles
    }

    func fetchCalendarMonth(month: String, mode: String) async throws -> [CalendarDayStatus] {
        let res: CalendarMonthResponse = try await request(
            path: "/api/appointments/calendar-month?month=\(month)&type=\(mode)",
            bearerToken: nil
        )
        return res.days
    }

    func fetchSlots(date: String, mode: String) async throws -> [SlotInfo] {
        let res: AvailabilityResponse = try await request(
            path: "/api/appointments/availability?date=\(date)&type=\(mode)",
            bearerToken: nil
        )
        return res.slots
    }

    func createAppointment(
        consultationType: String,
        appointmentDate: String,
        timeSlot: String,
        patientName: String,
        patientPhone: String,
        patientEmail: String,
        patientAge: Int,
        patientGender: String,
        reason: String,
        visitType: String
    ) async throws -> AppointmentRecord {
        let res: CreateAppointmentResponse = try await request(
            path: "/api/appointments",
            method: "POST",
            body: [
                "consultationType": consultationType,
                "appointmentDate": appointmentDate,
                "timeSlot": timeSlot,
                "patientName": patientName,
                "patientPhone": patientPhone,
                "patientEmail": patientEmail,
                "patientAge": patientAge,
                "patientGender": patientGender,
                "reason": reason,
                "visitType": visitType,
            ]
        )
        return res.appointment
    }

    func fetchMyAppointments() async throws -> [AppointmentRecord] {
        let res: PatientAppointmentsResponse = try await request(path: "/api/patient/appointments")
        return res.appointments
    }

    func cancelAppointment(bookingRef: String) async throws {
        let _: [String: String] = try await request(
            path: "/api/patient/appointments/\(bookingRef)/cancel",
            method: "PATCH"
        )
    }

    func deleteAccount() async throws {
        let _: [String: String] = try await request(
            path: "/api/patient/me",
            method: "DELETE"
        )
        savedToken = nil
    }
}
