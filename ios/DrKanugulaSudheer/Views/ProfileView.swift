import SwiftUI

private enum IOSLegalDoc: String, Identifiable {
    case clinicInfo = "Physician & Clinic Details"
    case telemedicine = "Telemedicine & Video Consent"
    case emergency = "Medical Emergency Disclaimer"
    case privacy = "Privacy Policy"
    case terms = "Terms & Conditions"
    var id: String { rawValue }
}

struct ProfileView: View {
    @ObservedObject var viewModel: AppViewModel
    @AppStorage("ks_theme_pref") private var themePrefRaw: String = ThemePreference.system.rawValue
    @State private var showEdit = false
    @State private var confirmDelete = false
    @State private var activeDoc: IOSLegalDoc?

    @State private var editName = ""
    @State private var editPhone = ""
    @State private var editAge = ""
    @State private var editBlood = ""
    @State private var editCity = ""

    private var initials: String {
        let parts = (viewModel.patient?.fullName ?? "P").split(separator: " ")
        return parts.prefix(2).compactMap { $0.first?.uppercased() }.joined()
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("PATIENT ACCOUNT & SETTINGS")
                        .font(.caption2.bold())
                        .tracking(1)
                        .foregroundStyle(ClinicTheme.secondary)
                    Text("Profile & Preferences")
                        .font(.title2.bold())
                        .foregroundStyle(ClinicTheme.primary)
                }

                // Enterprise Patient Card
                VStack(alignment: .leading, spacing: 14) {
                    HStack {
                        Text(initials.isEmpty ? "P" : initials)
                            .font(.headline.bold())
                            .foregroundStyle(ClinicTheme.primary)
                            .frame(width: 50, height: 50)
                            .background(ClinicTheme.mintAccent, in: Circle())
                        VStack(alignment: .leading, spacing: 2) {
                            Text(viewModel.patient?.fullName ?? "Patient")
                                .font(.headline)
                                .foregroundStyle(.white)
                            Text(viewModel.patient?.email ?? "")
                                .font(.caption)
                                .foregroundStyle(ClinicTheme.mintAccent)
                        }
                        Spacer()
                        Button("Edit") {
                            if let p = viewModel.patient {
                                editName = p.fullName
                                editPhone = p.phone
                                editAge = "\(p.age)"
                                editBlood = p.bloodGroup
                                editCity = p.city
                                showEdit = true
                            }
                        }
                        .font(.caption.bold())
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(.white.opacity(0.15), in: Capsule())
                        .foregroundStyle(.white)
                    }

                    Divider().overlay(.white.opacity(0.15))

                    HStack(spacing: 20) {
                        statItem("Phone", viewModel.patient?.phone ?? "—")
                        statItem("Age", viewModel.patient.map { "\($0.age) yrs" } ?? "—")
                        statItem("Blood", (viewModel.patient?.bloodGroup.isEmpty == false ? viewModel.patient?.bloodGroup : "—") ?? "—")
                    }
                }
                .padding(18)
                .background(ClinicTheme.featuredCard, in: RoundedRectangle(cornerRadius: 24))

                // Appearance Switcher (System / Light / Dark)
                VStack(alignment: .leading, spacing: 12) {
                    Text("APPEARANCE")
                        .font(.caption2.bold())
                        .tracking(1)
                        .foregroundStyle(ClinicTheme.secondary)

                    HStack(spacing: 8) {
                        ForEach(ThemePreference.allCases) { pref in
                            let active = themePrefRaw == pref.rawValue
                            Button {
                                themePrefRaw = pref.rawValue
                            } label: {
                                VStack(spacing: 4) {
                                    Image(systemName: pref == .system ? "circle.lefthalf.filled" : (pref == .light ? "sun.max.fill" : "moon.fill"))
                                        .font(.subheadline)
                                    Text(pref.label)
                                        .font(.caption.bold())
                                }
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(active ? ClinicTheme.primary : ClinicTheme.elevated, in: RoundedRectangle(cornerRadius: 14))
                                .foregroundStyle(active ? .white : ClinicTheme.textPrimary)
                                .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))
                            }
                        }
                    }
                }
                .padding(18)
                .clinicCard(cornerRadius: 22)

                // Clinic Contact Card
                VStack(alignment: .leading, spacing: 12) {
                    Text("CLINIC & SUPPORT")
                        .font(.caption2.bold())
                        .tracking(1)
                        .foregroundStyle(ClinicTheme.secondary)
                    Text(viewModel.siteConfig.doctor.name)
                        .font(.headline)
                        .foregroundStyle(ClinicTheme.primary)
                    Text(viewModel.siteConfig.doctor.qualifications)
                        .font(.subheadline.semibold())
                        .foregroundStyle(ClinicTheme.secondary)
                    Label(viewModel.siteConfig.clinic.clinicAddress, systemImage: "mappin.and.ellipse")
                        .font(.caption)
                        .foregroundStyle(ClinicTheme.textMuted)

                    HStack(spacing: 10) {
                        if let telURL = URL(string: "tel://\(viewModel.siteConfig.doctor.phone)") {
                            Link(destination: telURL) {
                                Label("Call Clinic", systemImage: "phone.fill")
                                    .font(.subheadline.bold())
                                    .frame(maxWidth: .infinity)
                                    .frame(height: 44)
                                    .background(ClinicTheme.primary, in: Capsule())
                                    .foregroundStyle(.white)
                            }
                        }
                        let waDigits = viewModel.siteConfig.doctor.whatsappNumber.filter(\.isNumber)
                        let waText = "Hello Doctor, I would like to enquire about booking an appointment."
                            .addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
                        if let waURL = URL(string: "https://wa.me/\(waDigits)?text=\(waText)") {
                            Link(destination: waURL) {
                                Label("WhatsApp", systemImage: "message.fill")
                                    .font(.subheadline.bold())
                                    .frame(maxWidth: .infinity)
                                    .frame(height: 44)
                                    .background(ClinicTheme.surface, in: Capsule())
                                    .foregroundStyle(ClinicTheme.primary)
                                    .overlay(Capsule().stroke(ClinicTheme.hairline))
                            }
                        }
                    }
                }
                .padding(18)
                .clinicCard(cornerRadius: 22)

                // Store & Legal Compliance Menu
                VStack(spacing: 0) {
                    complianceRow(.clinicInfo, icon: "cross.case.fill", subtitle: "Qualifications, affiliations & hours")
                    Divider().padding(.horizontal, 16)
                    complianceRow(.telemedicine, icon: "video.fill", subtitle: "Telemedicine Guidelines & video privacy")
                    Divider().padding(.horizontal, 16)
                    complianceRow(.emergency, icon: "exclamationmark.triangle.fill", subtitle: "Important non-emergency care notice")
                    Divider().padding(.horizontal, 16)
                    complianceRow(.privacy, icon: "lock.shield.fill", subtitle: "India DPDP Act 2023 & patient rights")
                    Divider().padding(.horizontal, 16)
                    complianceRow(.terms, icon: "doc.text.fill", subtitle: "Booking, cancellation & rescheduling")
                }
                .clinicCard(cornerRadius: 22)

                // Sign Out & Account Deletion (App Store / Play Store requirement)
                VStack(spacing: 10) {
                    Button {
                        viewModel.logout()
                    } label: {
                        Label("Sign Out", systemImage: "rectangle.portrait.and.arrow.right")
                            .fontWeight(.semibold)
                            .frame(maxWidth: .infinity)
                            .frame(height: 48)
                            .foregroundStyle(ClinicTheme.primary)
                            .overlay(Capsule().stroke(ClinicTheme.hairline))
                    }

                    Button {
                        confirmDelete = true
                    } label: {
                        Label("Delete Account & Data", systemImage: "trash.fill")
                            .fontWeight(.semibold)
                            .frame(maxWidth: .infinity)
                            .frame(height: 48)
                            .foregroundStyle(ClinicTheme.danger)
                            .overlay(Capsule().stroke(ClinicTheme.danger.opacity(0.35)))
                    }
                }
                .padding(16)
                .clinicCard(cornerRadius: 22)
            }
            .padding(20)
        }
        .background(ClinicTheme.background.ignoresSafeArea())
        .alert("Delete Account & Data?", isPresented: $confirmDelete) {
            Button("Cancel", role: .cancel) {}
            Button("Delete Permanently", role: .destructive) {
                Task { await viewModel.deleteAccount() }
            }
        } message: {
            Text("This permanently removes your registered patient account and OTP records from our server.")
        }
        .sheet(item: $activeDoc) { doc in
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        Text(docBody(doc))
                            .font(.body)
                            .foregroundStyle(ClinicTheme.textPrimary)
                    }
                    .padding(20)
                }
                .navigationTitle(doc.rawValue)
                .navigationBarTitleDisplayMode(.inline)
            }
        }
        .sheet(isPresented: $showEdit) {
            NavigationStack {
                Form {
                    TextField("Full Name", text: $editName)
                    TextField("Mobile Number", text: $editPhone)
                    TextField("Age", text: $editAge).keyboardType(.numberPad)
                    TextField("Blood Group", text: $editBlood)
                    TextField("City", text: $editCity)
                }
                .navigationTitle("Edit Personal Details")
                .toolbar {
                    ToolbarItem(placement: .topBarLeading) {
                        Button("Cancel") { showEdit = false }
                    }
                    ToolbarItem(placement: .topBarTrailing) {
                        Button("Save") {
                            Task {
                                await viewModel.updateProfile(
                                    fullName: editName,
                                    phone: editPhone,
                                    age: Int(editAge) ?? (viewModel.patient?.age ?? 30),
                                    gender: viewModel.patient?.gender ?? "Male",
                                    bloodGroup: editBlood,
                                    city: editCity
                                )
                                showEdit = false
                            }
                        }
                    }
                }
            }
        }
    }

    private func complianceRow(_ doc: IOSLegalDoc, icon: String, subtitle: String) -> some View {
        Button {
            activeDoc = doc
        } label: {
            HStack(spacing: 12) {
                Image(systemName: icon)
                    .foregroundStyle(ClinicTheme.secondary)
                    .frame(width: 36, height: 36)
                    .background(ClinicTheme.mintSoft, in: RoundedRectangle(cornerRadius: 10))
                VStack(alignment: .leading, spacing: 2) {
                    Text(doc.rawValue).font(.subheadline.semibold()).foregroundStyle(ClinicTheme.primary)
                    Text(subtitle).font(.caption).foregroundStyle(ClinicTheme.textMuted)
                }
                Spacer()
                Image(systemName: "chevron.right").font(.caption).foregroundStyle(ClinicTheme.textMuted)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 13)
        }
    }

    private func docBody(_ doc: IOSLegalDoc) -> String {
        switch doc {
        case .privacy:
            return "We collect your email for OTP sign-in and personal details strictly to schedule and deliver consultations with \(viewModel.siteConfig.doctor.name). Online video rooms use encrypted WebRTC peer-to-peer streams and are not recorded. You may delete your account anytime in Profile -> Delete Account & Data."
        case .terms:
            return "Appointments are confirmed subject to live schedule availability. \(viewModel.siteConfig.clinic.cancellationPolicy)\n\n\(viewModel.siteConfig.clinic.reschedulingPolicy)"
        case .telemedicine:
            return "Online video consultations follow Indian Telemedicine Practice Guidelines and are designed for non-emergency consultations, report reviews, and follow-ups."
        case .emergency:
            return "This application is NOT for medical emergencies. For chest pain, severe breathing difficulty, sudden weakness, or loss of consciousness, visit the nearest hospital emergency department immediately."
        case .clinicInfo:
            return "\(viewModel.siteConfig.doctor.name)\n\(viewModel.siteConfig.doctor.qualifications)\n\(viewModel.siteConfig.doctor.specialization)\n\nClinic Address: \(viewModel.siteConfig.clinic.clinicAddress)\nPhone: \(viewModel.siteConfig.doctor.phone)"
        }
    }

    private func statItem(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(label).font(.caption2).foregroundStyle(ClinicTheme.mintAccent.opacity(0.85))
            Text(value).font(.subheadline.bold()).foregroundStyle(.white)
        }
    }
}
