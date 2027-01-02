import SwiftUI

struct BookAppointmentView: View {
    @ObservedObject var viewModel: AppViewModel
    var onViewVisits: () -> Void

    @State private var acceptedTerms = false
    @State private var videoConsent = false
    @State private var currentStep = 1
    @State private var patientName = ""
    @State private var patientPhone = ""
    @State private var patientAge = ""
    @State private var patientGender = "Male"
    @State private var visitType = "First Visit"
    @State private var reason = ""

    private let stepTitles = [
        "Consultation Type",
        "Select Date",
        "Select Time",
        "Patient Details",
        "Review & Confirm",
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                if let booked = viewModel.latestBooked {
                    confirmationCard(booked)
                } else {
                    stepperForm
                }
            }
            .padding(20)
        }
        .background(ClinicTheme.background.ignoresSafeArea())
        .onAppear {
            if let p = viewModel.patient {
                if patientName.isEmpty { patientName = p.fullName }
                if patientPhone.isEmpty { patientPhone = p.phone }
                if patientAge.isEmpty { patientAge = "\(p.age)" }
                patientGender = p.gender
            }
            if viewModel.calendarDays.isEmpty {
                Task { await viewModel.loadCalendar() }
            }
        }
    }

    private var stepperForm: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(spacing: 10) {
                if currentStep > 1 {
                    Button {
                        currentStep -= 1
                    } label: {
                        Image(systemName: "arrow.left")
                            .foregroundStyle(ClinicTheme.primary)
                            .frame(width: 36, height: 36)
                            .background(ClinicTheme.surface, in: Circle())
                            .overlay(Circle().stroke(ClinicTheme.hairline))
                    }
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text("STEP \(currentStep) OF 5 • \(stepTitles[currentStep - 1].uppercased())")
                        .font(.caption2.bold())
                        .tracking(1)
                        .foregroundStyle(ClinicTheme.secondary)
                    Text(stepTitles[currentStep - 1])
                        .font(.title2.bold())
                        .foregroundStyle(ClinicTheme.primary)
                }
            }

            // 5-Step Progress Bar
            HStack(spacing: 4) {
                ForEach(1...5, id: \.self) { step in
                    Circle()
                        .fill(step == currentStep ? ClinicTheme.primary : (step < currentStep ? ClinicTheme.secondary : Color.gray.opacity(0.25)))
                        .frame(width: 26, height: 26)
                        .overlay {
                            if step < currentStep {
                                Image(systemName: "checkmark").font(.caption2.bold()).foregroundStyle(.white)
                            } else {
                                Text("\(step)").font(.caption2.bold()).foregroundStyle(step == currentStep ? .white : ClinicTheme.textMuted)
                            }
                        }
                        .onTapGesture {
                            if step < currentStep { currentStep = step }
                        }
                    if step < 5 {
                        Rectangle()
                            .fill(step < currentStep ? ClinicTheme.secondary : Color.gray.opacity(0.25))
                            .frame(height: 3)
                    }
                }
            }

            if let err = viewModel.errorMessage {
                Text(err)
                    .font(.caption.weight(.medium))
                    .foregroundStyle(ClinicTheme.danger)
                    .padding(12)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(ClinicTheme.danger.opacity(0.08), in: RoundedRectangle(cornerRadius: 12))
            }

            if currentStep == 1 {
                modeButton(title: "Visakhapatnam Clinic Visit", subtitle: "Visit Kaveraa Nilayam, Sector 5, MVP Colony, Visakhapatnam for a physical exam. Fee: \(viewModel.siteConfig.clinic.consultationFeeInPerson)", icon: "mappin.and.ellipse", mode: "in_person")
                modeButton(title: "Online Video Consultation", subtitle: "Consult remotely inside a private encrypted room. Fee: \(viewModel.siteConfig.clinic.consultationFeeVideo)", icon: "video.fill", mode: "online_video")
                Button {
                    Task { await viewModel.loadCalendar(mode: viewModel.bookingMode) }
                    currentStep = 2
                } label: {
                    Text("Continue to Date")
                        .fontWeight(.bold)
                        .frame(maxWidth: .infinity)
                        .frame(height: 52)
                        .background(ClinicTheme.primary, in: Capsule())
                        .foregroundStyle(.white)
                }
            } else if currentStep == 2 {
                let openDays = viewModel.calendarDays.filter(\.available)
                if viewModel.bookingLoading && viewModel.calendarDays.isEmpty {
                    ProgressView().tint(ClinicTheme.secondary)
                } else {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 84), spacing: 8)], spacing: 8) {
                        ForEach(openDays) { day in
                            let selected = day.date == viewModel.selectedDate
                            Button {
                                Task { await viewModel.selectDate(day.date) }
                            } label: {
                                VStack(spacing: 4) {
                                    Text(day.date.suffix(5)).font(.subheadline.bold())
                                    Text("\(day.availableCount) open").font(.caption2)
                                        .foregroundStyle(selected ? ClinicTheme.mintAccent : ClinicTheme.secondary)
                                }
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(selected ? ClinicTheme.primary : ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                                .foregroundStyle(selected ? .white : ClinicTheme.primary)
                                .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))
                            }
                        }
                    }
                }
                Button {
                    currentStep = 3
                } label: {
                    Text(viewModel.selectedDate.isEmpty ? "Select an Open Date" : "Continue with \(viewModel.selectedDate)")
                        .fontWeight(.bold)
                        .frame(maxWidth: .infinity)
                        .frame(height: 52)
                        .background(viewModel.selectedDate.isEmpty ? Color.gray.opacity(0.3) : ClinicTheme.primary, in: Capsule())
                        .foregroundStyle(.white)
                }
                .disabled(viewModel.selectedDate.isEmpty)
            } else if currentStep == 3 {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 105), spacing: 8)], spacing: 8) {
                    ForEach(viewModel.slots) { slot in
                        let selected = slot.time == viewModel.selectedSlot
                        Button {
                            viewModel.selectedSlot = slot.time
                        } label: {
                            Text(slot.label)
                                .font(.caption.bold())
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(selected ? ClinicTheme.primary : (slot.available ? ClinicTheme.surface : Color.gray.opacity(0.14)), in: RoundedRectangle(cornerRadius: 12))
                                .foregroundStyle(selected ? .white : (slot.available ? ClinicTheme.primary : ClinicTheme.textMuted))
                                .overlay(RoundedRectangle(cornerRadius: 12).stroke(ClinicTheme.hairline))
                        }
                        .disabled(!slot.available)
                    }
                }
                Button {
                    currentStep = 4
                } label: {
                    Text(viewModel.selectedSlot.isEmpty ? "Pick a Time Slot" : "Continue to Details")
                        .fontWeight(.bold)
                        .frame(maxWidth: .infinity)
                        .frame(height: 52)
                        .background(viewModel.selectedSlot.isEmpty ? Color.gray.opacity(0.3) : ClinicTheme.primary, in: Capsule())
                        .foregroundStyle(.white)
                }
                .disabled(viewModel.selectedSlot.isEmpty)
            } else if currentStep == 4 {
                TextField("Patient Name *", text: $patientName)
                    .padding(14).background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))
                HStack(spacing: 10) {
                    TextField("Mobile *", text: $patientPhone).keyboardType(.phonePad)
                        .padding(14).background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))
                    TextField("Age *", text: $patientAge).keyboardType(.numberPad).frame(width: 85)
                        .padding(14).background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))
                }
                HStack(spacing: 8) {
                    ForEach(["First Visit", "Follow-up"], id: \.self) { vt in
                        Button { visitType = vt } label: {
                            Text(vt).font(.caption.bold())
                                .padding(.horizontal, 14).padding(.vertical, 8)
                                .background(visitType == vt ? ClinicTheme.primary : ClinicTheme.surface, in: Capsule())
                                .foregroundStyle(visitType == vt ? .white : ClinicTheme.primary)
                                .overlay(Capsule().stroke(ClinicTheme.hairline))
                        }
                    }
                }
                TextField("Reason for consultation *", text: $reason, axis: .vertical).lineLimit(3...5)
                    .padding(14).background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))

                let ready = patientName.count >= 2 && patientPhone.count >= 10 && Int(patientAge) != nil && reason.count >= 3
                Button {
                    currentStep = 5
                } label: {
                    Text("Review Appointment")
                        .fontWeight(.bold)
                        .frame(maxWidth: .infinity).frame(height: 52)
                        .background(ready ? ClinicTheme.primary : Color.gray.opacity(0.3), in: Capsule())
                        .foregroundStyle(.white)
                }
                .disabled(!ready)
            } else {
                VStack(alignment: .leading, spacing: 12) {
                    summaryRow("Doctor", "Dr. Kanugula Sudheer (General Medicine)")
                    summaryRow("Mode", viewModel.bookingMode == "online_video" ? "Online Video Consultation" : "In-Person Clinic Visit")
                    summaryRow("Date & Time", "\(viewModel.selectedDate) • \(viewModel.selectedSlot)")
                    Divider()
                    summaryRow("Patient", "\(patientName) (\(patientAge) yrs, \(patientGender))")
                    summaryRow("Mobile", patientPhone)
                    summaryRow("Reason", reason)
                }
                .padding(18)
                .clinicCard(cornerRadius: 22)

                Toggle("I agree to the Terms & Conditions, Privacy Policy and Refund and Cancellation Policy.", isOn: $acceptedTerms)
                if viewModel.bookingMode == "online_video" {
                    Toggle("I consent to video consultation and understand an in-person visit may be necessary.", isOn: $videoConsent)
                }
                Button {
                    Task {
                        await viewModel.submitBooking(
                            patientName: patientName,
                            patientPhone: patientPhone,
                            patientAge: Int(patientAge) ?? 30,
                            patientGender: patientGender,
                            reason: reason,
                            visitType: visitType
                        )
                    }
                } label: {
                    Group {
                        if viewModel.bookingLoading { ProgressView().tint(ClinicTheme.mintAccent) }
                        else { Text("Confirm Appointment").fontWeight(.bold) }
                    }
                    .frame(maxWidth: .infinity).frame(height: 54)
                    .background(ClinicTheme.primary, in: Capsule())
                    .foregroundStyle(.white)
                }
                .disabled(viewModel.bookingLoading || !acceptedTerms || (viewModel.bookingMode == "online_video" && !videoConsent))
            }
        }
    }

    private func confirmationCard(_ booked: AppointmentRecord) -> some View {
        VStack(spacing: 14) {
            Image(systemName: "checkmark.circle.fill")
                .font(.system(size: 46))
                .foregroundStyle(ClinicTheme.secondary)
                .frame(width: 72, height: 72)
                .background(ClinicTheme.mintSoft, in: Circle())
            Text("STATUS: \(booked.status.uppercased())")
                .font(.caption2.bold())
                .padding(.horizontal, 12).padding(.vertical, 5)
                .background(ClinicTheme.mintSoft, in: Capsule())
                .foregroundStyle(ClinicTheme.primary)
            Text("Appointment Booked").font(.title2.bold()).foregroundStyle(ClinicTheme.primary)
            Text(booked.bookingRef).font(.headline.monospaced()).foregroundStyle(ClinicTheme.secondary)
            Text("\(booked.appointmentDate) at \(booked.timeSlot)").font(.subheadline).foregroundStyle(ClinicTheme.textMuted)
            Button {
                viewModel.latestBooked = nil
                viewModel.selectedDate = ""
                viewModel.selectedSlot = ""
                currentStep = 1
                onViewVisits()
            } label: {
                Text("View in My Visits").fontWeight(.bold).frame(maxWidth: .infinity).frame(height: 50)
                    .background(ClinicTheme.primary, in: Capsule()).foregroundStyle(.white)
            }
        }
        .padding(24)
        .clinicCard(cornerRadius: 26)
    }

    private func modeButton(title: String, subtitle: String, icon: String, mode: String) -> some View {
        let selected = viewModel.bookingMode == mode
        return Button {
            Task { await viewModel.loadCalendar(mode: mode) }
        } label: {
            HStack(spacing: 14) {
                Image(systemName: icon)
                    .font(.title3)
                    .foregroundStyle(selected ? ClinicTheme.mintAccent : ClinicTheme.secondary)
                    .frame(width: 46, height: 46)
                    .background(selected ? .white.opacity(0.14) : ClinicTheme.mintSoft, in: RoundedRectangle(cornerRadius: 12))
                VStack(alignment: .leading, spacing: 3) {
                    Text(title).font(.subheadline.bold()).foregroundStyle(selected ? .white : ClinicTheme.primary)
                    Text(subtitle).font(.caption).foregroundStyle(selected ? ClinicTheme.mintAccent : ClinicTheme.textMuted)
                        .multilineTextAlignment(.leading)
                }
                Spacer()
            }
            .padding(16)
            .background(selected ? ClinicTheme.primary : ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 20))
            .overlay(RoundedRectangle(cornerRadius: 20).stroke(ClinicTheme.hairline))
        }
    }

    private func summaryRow(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label).font(.caption2.bold()).foregroundStyle(ClinicTheme.textMuted)
            Text(value).font(.subheadline.semibold()).foregroundStyle(ClinicTheme.primary)
        }
    }
}
