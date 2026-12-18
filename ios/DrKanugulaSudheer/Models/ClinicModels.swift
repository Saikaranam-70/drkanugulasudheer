import Foundation

struct APIErrorPayload: Codable {
    let error: String
}

struct PatientProfile: Codable, Equatable {
    let id: Int
    let email: String
    var fullName: String
    var phone: String
    var age: Int
    var gender: String
    var bloodGroup: String
    var city: String
}

struct OtpRequestResponse: Codable {
    let ok: Bool
    let email: String
    let deliveredVia: String
    let devOtp: String?
    let message: String
}

struct OtpVerifyResponse: Codable {
    let isNewUser: Bool
    let token: String?
    let onboardingToken: String?
    let email: String?
    let patient: PatientProfile?
}

struct CompleteProfileResponse: Codable {
    let token: String
    let patient: PatientProfile
}

struct PatientMeResponse: Codable {
    let patient: PatientProfile
}

struct DoctorConfig: Codable {
    var name: String = "Dr. Kanugula Sudheer"
    var qualifications: String = "MD (General Medicine), FIAMS"
    var specialization: String = "General Medicine"
    var location: String = "Visakhapatnam, Andhra Pradesh, India"
    var phone: String = "9440412613"
    var whatsappNumber: String = "919440412613"
    var yearsExperience: String = ""
    var hospitalAffiliations: String = ""
    var registrationNumber: String = ""
    var shortBio: String = ""
    var detailedBio: String = ""
    var communicationPhilosophy: String = ""
}

struct ClinicConfig: Codable {
    var clinicName: String = "Plus Sixty — Dr. Kanugula Sudheer Clinic"
    var clinicAddress: String = "Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, MVP Colony, Visakhapatnam, Andhra Pradesh"
    var clinicHoursNote: String = ""
    var consultationFeeInPerson: String = ""
    var consultationFeeVideo: String = ""
    var cancellationPolicy: String = ""
    var reschedulingPolicy: String = ""
}

struct MedicalService: Codable, Identifiable {
    var id: String { slug }
    let slug: String
    let title: String
    let shortDescription: String
    let overview: String
    let whenToSeekAdvice: [String]
    let imageUrl: String
}

struct SiteConfig: Codable {
    var doctor: DoctorConfig = DoctorConfig()
    var clinic: ClinicConfig = ClinicConfig()
    var services: [MedicalService] = []
}

struct PublicConfigResponse: Codable {
    let config: SiteConfig
}

struct HealthArticle: Codable, Identifiable {
    let id: Int
    let slug: String
    let title: String
    let category: String
    let summary: String
    let content: String
    let imageUrl: String
    let readTime: String
    let featured: Bool
    let reviewStatus: String
}

struct ArticlesResponse: Codable {
    let articles: [HealthArticle]
}

struct CalendarDayStatus: Codable, Identifiable {
    var id: String { date }
    let date: String
    let available: Bool
    let availableCount: Int
    let reason: String?
}

struct CalendarMonthResponse: Codable {
    let month: String
    let mode: String
    let days: [CalendarDayStatus]
}

struct SlotInfo: Codable, Identifiable {
    var id: String { time }
    let time: String
    let label: String
    let available: Bool
    let reason: String?
}

struct AvailabilityResponse: Codable {
    let date: String
    let mode: String
    let isAvailableDay: Bool
    let blockedReason: String?
    let slots: [SlotInfo]
}

struct AppointmentRecord: Codable, Identifiable {
    var id: String { bookingRef }
    let bookingRef: String
    let consultationType: String
    let appointmentDate: String
    let timeSlot: String
    let patientName: String
    let patientPhone: String
    let patientEmail: String?
    let patientAge: Int
    let patientGender: String
    let reason: String
    let visitType: String
    let status: String
    let videoRoomStatus: String?
    let videoRoomCode: String?
    let videoPatientToken: String?
}

struct CreateAppointmentResponse: Codable {
    let appointment: AppointmentRecord
}

struct PatientAppointmentsResponse: Codable {
    let appointments: [AppointmentRecord]
}
