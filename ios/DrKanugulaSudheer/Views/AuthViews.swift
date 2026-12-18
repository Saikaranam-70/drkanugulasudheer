import SwiftUI

struct DoctorPortraitImage: View {
    var body: some View {
        if let url = Bundle.main.url(forResource: "doctor-profile", withExtension: "jpeg"),
           let uiImage = UIImage(contentsOfFile: url.path) {
            Image(uiImage: uiImage)
                .resizable()
                .scaledToFill()
        } else {
            ZStack {
                ClinicTheme.mintSoft
                VStack(spacing: 8) {
                    Image(systemName: "person.crop.circle.fill")
                        .font(.system(size: 48))
                        .foregroundStyle(ClinicTheme.secondary)
                    Text("Dr. Kanugula Sudheer")
                        .font(.subheadline.bold())
                        .foregroundStyle(ClinicTheme.primary)
                }
            }
        }
    }
}

struct WelcomeView: View {
    @ObservedObject var viewModel: AppViewModel

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                HStack(spacing: 12) {
                    BrandMonogram(size: 46, darkBackground: true)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Plus Sixty")
                            .font(.headline.bold())
                            .foregroundStyle(ClinicTheme.primary)
                        Text("Dr. Kanugula Sudheer • General Medicine")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(ClinicTheme.secondary)
                    }
                    Spacer()
                }

                // Compact Physician Identity Card (Avatar + Verified Details)
                HStack(spacing: 14) {
                    DoctorPortraitImage()
                        .frame(width: 82, height: 82)
                        .clipShape(Circle())
                        .overlay(Circle().stroke(ClinicTheme.mintAccent, lineWidth: 2))

                    VStack(alignment: .leading, spacing: 4) {
                        HStack(spacing: 4) {
                            Text("Dr. Kanugula Sudheer")
                                .font(.headline.bold())
                                .foregroundStyle(ClinicTheme.primary)
                            Image(systemName: "checkmark.seal.fill")
                                .foregroundStyle(ClinicTheme.secondary)
                                .font(.caption)
                        }
                        Text("MD (General Medicine), FIAMS")
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(ClinicTheme.secondary)
                        Label("MVP Colony, Visakhapatnam", systemImage: "mappin.and.ellipse")
                            .font(.caption2)
                            .foregroundStyle(ClinicTheme.textMuted)
                    }
                    Spacer()
                }
                .padding(16)
                .clinicCard(cornerRadius: 24)

                VStack(alignment: .leading, spacing: 10) {
                    Text("Senior Citizens Deserve\nPersonal Attention.")
                        .font(.system(size: 28, weight: .heavy, design: .rounded))
                        .foregroundStyle(ClinicTheme.primary)

                    Text("Sign in or register quickly with your email to schedule clinic visits, join private video consultations, and manage your visits.")
                        .font(.subheadline)
                        .foregroundStyle(ClinicTheme.textMuted)
                }

                VStack(spacing: 10) {
                    welcomeFeatureRow(icon: "calendar", title: "Instant Slot Scheduling", subtitle: "Live clinic & video slot availability")
                    welcomeFeatureRow(icon: "video.fill", title: "Encrypted Video Consultations", subtitle: "Private appointment-verified rooms")
                    welcomeFeatureRow(icon: "shield.checkered", title: "Thoughtful General Medicine", subtitle: "Fever, diabetes, BP, thyroid & preventive care")
                }

                VStack(spacing: 12) {
                    Button {
                        viewModel.authStage = .emailInput
                    } label: {
                        HStack(spacing: 8) {
                            Image(systemName: "envelope.fill")
                                .foregroundStyle(ClinicTheme.mintAccent)
                            Text("Continue with Email")
                                .fontWeight(.semibold)
                        }
                        .frame(maxWidth: .infinity)
                        .frame(height: 54)
                        .background(ClinicTheme.primary, in: Capsule())
                        .foregroundStyle(.white)
                    }

                    Label("Focused on thoughtful, patient-centered medical care.", systemImage: "checkmark.shield.fill")
                        .font(.caption)
                        .foregroundStyle(ClinicTheme.textMuted)
                }
                .padding(.top, 8)
            }
            .padding(24)
        }
        .background(ClinicTheme.background.ignoresSafeArea())
    }

    private func welcomeFeatureRow(icon: String, title: String, subtitle: String) -> some View {
        HStack(spacing: 12) {
            Image(systemName: icon)
                .foregroundStyle(ClinicTheme.secondary)
                .frame(width: 38, height: 38)
                .background(ClinicTheme.mintSoft, in: RoundedRectangle(cornerRadius: 10))
            VStack(alignment: .leading, spacing: 2) {
                Text(title).font(.subheadline.bold()).foregroundStyle(ClinicTheme.primary)
                Text(subtitle).font(.caption).foregroundStyle(ClinicTheme.textMuted)
            }
            Spacer()
        }
        .padding(12)
        .clinicCard(cornerRadius: 16)
    }
}

struct EmailInputView: View {
    @ObservedObject var viewModel: AppViewModel
    @State private var email = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Button {
                viewModel.errorMessage = nil
                viewModel.authStage = .welcome
            } label: {
                Image(systemName: "arrow.left")
                    .font(.title3.weight(.semibold))
                    .foregroundStyle(ClinicTheme.primary)
            }

            Image(systemName: "envelope.badge.shield.half.filled")
                .font(.system(size: 32))
                .foregroundStyle(ClinicTheme.secondary)
                .frame(width: 56, height: 56)
                .background(ClinicTheme.mintSoft, in: RoundedRectangle(cornerRadius: 16, style: .continuous))

            VStack(alignment: .leading, spacing: 6) {
                Text("Enter your email address")
                    .font(.title2.bold())
                    .foregroundStyle(ClinicTheme.primary)
                Text("We will send a 6-digit verification code. Existing patients sign straight in; new patients complete a short personal profile.")
                    .font(.subheadline)
                    .foregroundStyle(ClinicTheme.textMuted)
            }

            TextField("name@example.com", text: $email)
                .keyboardType(.emailAddress)
                .textInputAutocapitalization(.never)
                .autocorrectionDisabled()
                .padding(16)
                .background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline, lineWidth: 1))

            if let err = viewModel.errorMessage {
                Text(err)
                    .font(.caption.weight(.medium))
                    .foregroundStyle(ClinicTheme.danger)
                    .padding(12)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(ClinicTheme.danger.opacity(0.08), in: RoundedRectangle(cornerRadius: 12))
            }

            Button {
                Task { await viewModel.requestOtp(email: email) }
            } label: {
                Group {
                    if viewModel.loading {
                        ProgressView().tint(ClinicTheme.mintAccent)
                    } else {
                        HStack {
                            Text("Send Verification Code").fontWeight(.semibold)
                            Image(systemName: "arrow.right").foregroundStyle(ClinicTheme.mintAccent)
                        }
                    }
                }
                .frame(maxWidth: .infinity)
                .frame(height: 54)
                .background(ClinicTheme.primary, in: Capsule())
                .foregroundStyle(.white)
            }
            .disabled(viewModel.loading || !email.contains("@"))

            Spacer()
        }
        .padding(24)
        .background(ClinicTheme.background.ignoresSafeArea())
    }
}

struct OtpVerifyView: View {
    @ObservedObject var viewModel: AppViewModel
    @State private var otp = ""
    @State private var secondsRemaining = 45
    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()

    var body: some View {
        VStack(alignment: .leading, spacing: 20) {
            Button {
                viewModel.errorMessage = nil
                viewModel.authStage = .emailInput
            } label: {
                Image(systemName: "arrow.left")
                    .font(.title3.weight(.semibold))
                    .foregroundStyle(ClinicTheme.primary)
            }

            Image(systemName: "checkmark.message.fill")
                .font(.system(size: 30))
                .foregroundStyle(ClinicTheme.secondary)
                .frame(width: 56, height: 56)
                .background(ClinicTheme.mintSoft, in: RoundedRectangle(cornerRadius: 16, style: .continuous))

            VStack(alignment: .leading, spacing: 6) {
                Text("Verify your email")
                    .font(.title2.bold())
                    .foregroundStyle(ClinicTheme.primary)
                Text("Enter the 6-digit verification code sent to \(viewModel.pendingEmail)")
                    .font(.subheadline)
                    .foregroundStyle(ClinicTheme.textMuted)
            }

            if let demo = viewModel.devOtpHint {
                Button {
                    otp = demo
                } label: {
                    HStack {
                        Text("Demo OTP: \(demo)")
                            .font(.subheadline.bold())
                            .foregroundStyle(ClinicTheme.primary)
                        Spacer()
                        Text("Tap to fill")
                            .font(.caption.bold())
                            .foregroundStyle(ClinicTheme.secondary)
                    }
                    .padding(14)
                    .background(ClinicTheme.mintSoft, in: RoundedRectangle(cornerRadius: 14))
                }
            }

            TextField("6-digit code", text: $otp)
                .keyboardType(.numberPad)
                .font(.title2.bold().monospacedDigit())
                .multilineTextAlignment(.center)
                .onChange(of: otp) { _, val in
                    let digits = val.filter(\.isNumber)
                    if digits.count > 6 || digits != val {
                        otp = String(digits.prefix(6))
                    }
                }
                .padding(16)
                .background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.secondary.opacity(0.4), lineWidth: 1.5))

            if let err = viewModel.errorMessage {
                Text(err)
                    .font(.caption.weight(.medium))
                    .foregroundStyle(ClinicTheme.danger)
            }

            Button {
                Task { await viewModel.verifyOtp(otp) }
            } label: {
                Group {
                    if viewModel.loading {
                        ProgressView().tint(ClinicTheme.mintAccent)
                    } else {
                        Text("Verify & Continue").fontWeight(.semibold)
                    }
                }
                .frame(maxWidth: .infinity)
                .frame(height: 54)
                .background(ClinicTheme.primary, in: Capsule())
                .foregroundStyle(.white)
            }
            .disabled(viewModel.loading || otp.count != 6)

            HStack {
                Spacer()
                if secondsRemaining > 0 {
                    Text("Resend code in \(secondsRemaining)s")
                        .font(.caption)
                        .foregroundStyle(ClinicTheme.textMuted)
                } else {
                    Button("Resend Verification Code") {
                        secondsRemaining = 45
                        Task { await viewModel.requestOtp(email: viewModel.pendingEmail) }
                    }
                    .font(.subheadline.semibold())
                    .foregroundStyle(ClinicTheme.secondary)
                }
                Spacer()
            }

            Spacer()
        }
        .padding(24)
        .background(ClinicTheme.background.ignoresSafeArea())
        .onReceive(timer) { _ in
            if secondsRemaining > 0 { secondsRemaining -= 1 }
        }
    }
}

struct PersonalDetailsView: View {
    @ObservedObject var viewModel: AppViewModel

    @State private var fullName = ""
    @State private var phone = ""
    @State private var ageText = ""
    @State private var gender = "Male"
    @State private var bloodGroup = ""
    @State private var city = "Visakhapatnam"

    private let genders = ["Male", "Female", "Other"]
    private let bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Image(systemName: "person.text.rectangle.fill")
                    .font(.system(size: 28))
                    .foregroundStyle(ClinicTheme.secondary)
                    .frame(width: 54, height: 54)
                    .background(ClinicTheme.mintSoft, in: RoundedRectangle(cornerRadius: 16))

                VStack(alignment: .leading, spacing: 6) {
                    Text("Complete your profile")
                        .font(.title2.bold())
                        .foregroundStyle(ClinicTheme.primary)
                    Text("Verified: \(viewModel.pendingEmail). Add your personal details to finish creating your patient account.")
                        .font(.subheadline)
                        .foregroundStyle(ClinicTheme.textMuted)
                }

                VStack(spacing: 12) {
                    TextField("Full Name *", text: $fullName)
                        .padding(14)
                        .background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))

                    HStack(spacing: 10) {
                        TextField("Mobile Number *", text: $phone)
                            .keyboardType(.phonePad)
                            .padding(14)
                            .background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                            .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))

                        TextField("Age *", text: $ageText)
                            .keyboardType(.numberPad)
                            .frame(width: 90)
                            .padding(14)
                            .background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                            .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        Text("Gender *").font(.caption.bold()).foregroundStyle(ClinicTheme.primary)
                        HStack(spacing: 8) {
                            ForEach(genders, id: \.self) { g in
                                Button {
                                    gender = g
                                } label: {
                                    Text(g)
                                        .font(.subheadline.weight(.semibold))
                                        .padding(.horizontal, 16)
                                        .padding(.vertical, 8)
                                        .background(gender == g ? ClinicTheme.primary : ClinicTheme.surface, in: Capsule())
                                        .foregroundStyle(gender == g ? .white : ClinicTheme.primary)
                                        .overlay(Capsule().stroke(ClinicTheme.hairline))
                                }
                            }
                        }
                    }

                    VStack(alignment: .leading, spacing: 8) {
                        Text("Blood Group (Optional)").font(.caption.bold()).foregroundStyle(ClinicTheme.primary)
                        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 4), spacing: 8) {
                            ForEach(bloodGroups, id: \.self) { bg in
                                Button {
                                    bloodGroup = (bloodGroup == bg) ? "" : bg
                                } label: {
                                    Text(bg)
                                        .font(.caption.bold())
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 8)
                                        .background(bloodGroup == bg ? ClinicTheme.secondary : ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 10))
                                        .foregroundStyle(bloodGroup == bg ? .white : ClinicTheme.primary)
                                        .overlay(RoundedRectangle(cornerRadius: 10).stroke(ClinicTheme.hairline))
                                }
                            }
                        }
                    }

                    TextField("City / Town", text: $city)
                        .padding(14)
                        .background(ClinicTheme.surface, in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(ClinicTheme.hairline))
                }

                if let err = viewModel.errorMessage {
                    Text(err).font(.caption).foregroundStyle(ClinicTheme.danger)
                }

                let ageVal = Int(ageText)
                let ready = !viewModel.loading && fullName.trimmingCharacters(in: .whitespaces).count >= 2 && phone.count >= 10 && ageVal != nil

                Button {
                    Task {
                        await viewModel.completeProfile(
                            fullName: fullName,
                            phone: phone,
                            age: ageVal ?? 30,
                            gender: gender,
                            bloodGroup: bloodGroup,
                            city: city
                        )
                    }
                } label: {
                    Group {
                        if viewModel.loading {
                            ProgressView().tint(ClinicTheme.mintAccent)
                        } else {
                            Text("Create Patient Account").fontWeight(.semibold)
                        }
                    }
                    .frame(maxWidth: .infinity)
                    .frame(height: 54)
                    .background(ClinicTheme.primary, in: Capsule())
                    .foregroundStyle(.white)
                }
                .disabled(!ready)
            }
            .padding(24)
        }
        .background(ClinicTheme.background.ignoresSafeArea())
    }
}
