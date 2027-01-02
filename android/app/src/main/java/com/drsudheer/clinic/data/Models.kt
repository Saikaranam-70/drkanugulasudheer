package com.drsudheer.clinic.data

import kotlinx.serialization.Serializable

@Serializable
data class ApiErrorResponse(
    val error: String = "Something went wrong",
)

@Serializable
data class PatientProfile(
    val id: Int = 0,
    val email: String = "",
    val fullName: String = "",
    val phone: String = "",
    val age: Int = 0,
    val gender: String = "Male",
    val bloodGroup: String = "",
    val city: String = "",
)

@Serializable
data class OtpRequestPayload(
    val email: String,
)

@Serializable
data class OtpRequestResponse(
    val ok: Boolean = false,
    val email: String = "",
    val deliveredVia: String = "",
    val devOtp: String? = null,
    val message: String = "",
)

@Serializable
data class OtpVerifyPayload(
    val email: String,
    val otp: String,
)

@Serializable
data class OtpVerifyResponse(
    val isNewUser: Boolean = false,
    val token: String? = null,
    val onboardingToken: String? = null,
    val email: String? = null,
    val patient: PatientProfile? = null,
)

@Serializable
data class CompleteProfilePayload(
    val fullName: String,
    val phone: String,
    val age: Int,
    val gender: String,
    val bloodGroup: String = "",
    val city: String = "",
)

@Serializable
data class CompleteProfileResponse(
    val token: String,
    val patient: PatientProfile,
)

@Serializable
data class PatientMeResponse(
    val patient: PatientProfile,
)

@Serializable
data class DoctorConfig(
    val name: String = "Dr. Kanugula Sudheer",
    val qualifications: String = "MD (General Medicine), FIAMS",
    val specialization: String = "General Medicine",
    val location: String = "Visakhapatnam, Andhra Pradesh, India",
    val phone: String = "9440412613",
    val whatsappNumber: String = "919440412613",
    val yearsExperience: String = "",
    val hospitalAffiliations: String = "",
    val registrationNumber: String = "",
    val shortBio: String = "",
    val detailedBio: String = "",
    val communicationPhilosophy: String = "",
)

@Serializable
data class ClinicConfig(
    val clinicName: String = "Plus Sixty — Dr. Kanugula Sudheer Clinic",
    val clinicAddress: String = "Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, Sector 5, MVP Colony, Visakhapatnam, Andhra Pradesh",
    val clinicHoursNote: String = "",
    val consultationFeeInPerson: String = "",
    val consultationFeeVideo: String = "",
    val cancellationPolicy: String = "",
    val reschedulingPolicy: String = "",
)

@Serializable
data class MedicalService(
    val slug: String = "",
    val title: String = "",
    val shortDescription: String = "",
    val overview: String = "",
    val whenToSeekAdvice: List<String> = emptyList(),
    val imageUrl: String = "",
)

@Serializable
data class SiteConfig(
    val doctor: DoctorConfig = DoctorConfig(),
    val clinic: ClinicConfig = ClinicConfig(),
    val services: List<MedicalService> = emptyList(),
)

@Serializable
data class PublicConfigResponse(
    val config: SiteConfig,
)

@Serializable
data class HealthArticle(
    val id: Int = 0,
    val slug: String = "",
    val title: String = "",
    val category: String = "",
    val summary: String = "",
    val content: String = "",
    val imageUrl: String = "",
    val readTime: String = "4 min read",
    val featured: Boolean = false,
    val reviewStatus: String = "",
)

@Serializable
data class ArticlesResponse(
    val articles: List<HealthArticle> = emptyList(),
)

@Serializable
data class CalendarDayStatus(
    val date: String,
    val available: Boolean,
    val availableCount: Int = 0,
    val reason: String? = null,
)

@Serializable
data class CalendarMonthResponse(
    val month: String,
    val mode: String,
    val days: List<CalendarDayStatus> = emptyList(),
)

@Serializable
data class SlotInfo(
    val time: String,
    val label: String,
    val available: Boolean,
    val reason: String? = null,
)

@Serializable
data class AvailabilityResponse(
    val date: String,
    val mode: String,
    val isAvailableDay: Boolean = false,
    val blockedReason: String? = null,
    val slots: List<SlotInfo> = emptyList(),
)

@Serializable
data class CreateAppointmentPayload(
    val consultationType: String,
    val appointmentDate: String,
    val timeSlot: String,
    val patientName: String,
    val patientPhone: String,
    val patientEmail: String = "",
    val patientAge: Int,
    val patientGender: String,
    val reason: String,
    val visitType: String,
)

@Serializable
data class AppointmentRecord(
    val bookingRef: String = "",
    val consultationType: String = "in_person",
    val appointmentDate: String = "",
    val timeSlot: String = "",
    val patientName: String = "",
    val patientPhone: String = "",
    val patientEmail: String = "",
    val patientAge: Int = 0,
    val patientGender: String = "",
    val reason: String = "",
    val visitType: String = "First Visit",
    val status: String = "pending",
    val videoRoomStatus: String? = null,
    val videoRoomCode: String? = null,
    val videoPatientToken: String? = null,
    val paymentStatus: String = "unpaid",
    val paymentAmountInr: Int = 0,
    val razorpayOrderId: String? = null,
    val razorpayPaymentId: String? = null,
    val createdAt: String? = null,
)

@Serializable
data class CreateAppointmentResponse(
    val appointment: AppointmentRecord,
)

@Serializable
data class PatientAppointmentsResponse(
    val appointments: List<AppointmentRecord> = emptyList(),
)

@Serializable
data class PatientNotification(
    val id: Int = 0,
    val bookingRef: String = "",
    val category: String = "booking",
    val title: String = "",
    val body: String = "",
    val actionTab: String = "visits",
    val isRead: Boolean = false,
    val createdAt: String = "",
    val isLocal: Boolean = false,
)

@Serializable
data class NotificationsResponse(
    val notifications: List<PatientNotification> = emptyList(),
    val unreadCount: Int = 0,
)

@Serializable
data class NotificationPrefs(
    val appointmentUpdatesEnabled: Boolean = true,
    val videoAlertsEnabled: Boolean = true,
    val visitRemindersEnabled: Boolean = true,
)

@Serializable
data class ScheduledReminderRecord(
    val requestCode: Int,
    val triggerAtMillis: Long,
    val bookingRef: String,
    val category: String,
    val title: String,
    val body: String,
)

@Serializable
data class PaymentPublicConfig(
    val enabled: Boolean = false,
    val mode: String = "disabled",
    val keyId: String? = null,
    val currency: String = "INR",
    val inPersonFeeInr: Int = 700,
    val videoFeeInr: Int = 500,
    val clinicName: String = "Plus Sixty — Dr. Kanugula Sudheer Clinic",
)

@Serializable
data class CreatePaymentOrderPayload(
    val consultationType: String,
    val appointmentDate: String,
    val timeSlot: String,
    val patientName: String,
    val patientPhone: String,
    val patientEmail: String = "",
)

@Serializable
data class CreatePaymentOrderResponse(
    val orderId: String,
    val amountPaise: Int,
    val amountInr: Int,
    val currency: String = "INR",
    val keyId: String,
    val clinicName: String = "",
    val mode: String = "test",
)

@Serializable
data class VerifyAndBookPayload(
    val consultationType: String,
    val appointmentDate: String,
    val timeSlot: String,
    val patientName: String,
    val patientPhone: String,
    val patientEmail: String = "",
    val patientAge: Int,
    val patientGender: String,
    val reason: String,
    val visitType: String,
    val razorpayOrderId: String,
    val razorpayPaymentId: String,
    val razorpaySignature: String,
)
