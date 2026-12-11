import SwiftUI

struct HomeView: View {
    @ObservedObject var viewModel: AppViewModel
    var onSelectTab: (Int) -> Void
    var onOpenArticle: (HealthArticle) -> Void
    var onJoinVideo: (String, String) -> Void

    @State private var selectedService: MedicalService?

    private var nextAppointment: AppointmentRecord? {
        viewModel.appointments.first { $0.status == "confirmed" || $0.status == "pending" }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                // Header
                HStack {
                    HStack(spacing: 10) {
                        BrandMonogram(size: 40, darkBackground: true)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Hello, \(viewModel.patient?.fullName.split(separator: " ").first.map(String.init) ?? "Patient")")
                                .font(.headline.bold())
                                .foregroundStyle(ClinicTheme.primary)
                            Text("Srikakulam • General Medicine")
                                .font(.caption)
                                .foregroundStyle(ClinicTheme.textMuted)
                        }
                    }
                    Spacer()
                    if let telURL = URL(string: "tel://\(viewModel.siteConfig.doctor.phone)") {
                        Link(destination: telURL) {
                            Image(systemName: "phone.fill")
                                .foregroundStyle(ClinicTheme.secondary)
                                .frame(width: 40, height: 40)
                                .background(ClinicTheme.surface, in: Circle())
                                .overlay(Circle().stroke(ClinicTheme.hairline))
                        }
                    }
                }

                // Compact Physician Quick-Consult Card
                VStack(spacing: 14) {
                    HStack(spacing: 14) {
                        DoctorPortraitImage()
                            .frame(width: 66, height: 66)
                            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
                            .overlay(RoundedRectangle(cornerRadius: 18).stroke(ClinicTheme.mintAccent, lineWidth: 1.5))

                        VStack(alignment: .leading, spacing: 3) {
                            HStack(spacing: 4) {
                                Text(viewModel.siteConfig.doctor.name)
                                    .font(.headline.bold())
                                    .foregroundStyle(ClinicTheme.primary)
                                Image(systemName: "checkmark.seal.fill")
                                    .foregroundStyle(ClinicTheme.secondary)
                                    .font(.caption)
                            }
                            Text(viewModel.siteConfig.doctor.qualifications)
                                .font(.caption.weight(.semibold))
                                .foregroundStyle(ClinicTheme.secondary)
                            Label("General Medicine • Srikakulam", systemImage: "mappin.and.ellipse")
                                .font(.caption2)
                                .foregroundStyle(ClinicTheme.textMuted)
                        }
                        Spacer()
                    }

                    HStack(spacing: 10) {
                        Button {
                            Task { await viewModel.loadCalendar(mode: "in_person") }
                            onSelectTab(1)
                        } label: {
                            Label("Clinic Visit", systemImage: "calendar")
                                .font(.subheadline.bold())
                                .frame(maxWidth: .infinity)
                                .frame(height: 44)
                                .background(ClinicTheme.primary, in: Capsule())
                                .foregroundStyle(.white)
                        }

                        Button {
                            Task { await viewModel.loadCalendar(mode: "online_video") }
                            onSelectTab(1)
                        } label: {
                            Label("Video Call", systemImage: "video.fill")
                                .font(.subheadline.bold())
                                .frame(maxWidth: .infinity)
                                .frame(height: 44)
                                .background(ClinicTheme.surface, in: Capsule())
                                .foregroundStyle(ClinicTheme.primary)
                                .overlay(Capsule().stroke(ClinicTheme.hairline))
                        }
                    }
                }
                .padding(14)
                .clinicCard(cornerRadius: 26)

                // Next Appointment Highlight
                if let upcoming = nextAppointment {
                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text("UPCOMING APPOINTMENT")
                                .font(.caption2.bold())
                                .tracking(1)
                                .foregroundStyle(ClinicTheme.mintAccent)
                            Spacer()
                            Text(upcoming.status.uppercased())
                                .font(.caption2.bold())
                                .foregroundStyle(.white)
                                .padding(.horizontal, 10)
                                .padding(.vertical, 4)
                                .background(.white.opacity(0.15), in: Capsule())
                        }

                        Text(upcoming.consultationType == "online_video" ? "Online Video Consultation" : "In-Person Clinic Visit")
                            .font(.headline.bold())
                            .foregroundStyle(.white)

                        Text("\(upcoming.appointmentDate) at \(upcoming.timeSlot) • Ref: \(upcoming.bookingRef)")
                            .font(.caption)
                            .foregroundStyle(.white.opacity(0.8))

                        if upcoming.consultationType == "online_video",
                           upcoming.status == "confirmed",
                           let room = upcoming.videoRoomCode,
                           let token = upcoming.videoPatientToken {
                            Button {
                                onJoinVideo(room, token)
                            } label: {
                                Label("Enter Video Consultation Room", systemImage: "video.fill")
                                    .font(.subheadline.bold())
                                    .frame(maxWidth: .infinity)
                                    .frame(height: 44)
                                    .background(ClinicTheme.mintAccent, in: Capsule())
                                    .foregroundStyle(ClinicTheme.primary)
                            }
                        }
                    }
                    .padding(18)
                    .background(ClinicTheme.primary, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
                }

                // General Medicine Consultation Areas
                if !viewModel.siteConfig.services.isEmpty {
                    VStack(alignment: .leading, spacing: 12) {
                        Text("CONSULTATION AREAS")
                            .font(.caption2.bold())
                            .tracking(1)
                            .foregroundStyle(ClinicTheme.secondary)
                        Text("General Medicine Care")
                            .font(.title3.bold())
                            .foregroundStyle(ClinicTheme.primary)

                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 14) {
                                ForEach(viewModel.siteConfig.services) { service in
                                    Button {
                                        selectedService = service
                                    } label: {
                                        VStack(alignment: .leading, spacing: 0) {
                                            AsyncImage(url: APIClient.shared.resolveImageURL(service.imageUrl)) { img in
                                                img.resizable().scaledToFill()
                                            } placeholder: {
                                                ClinicTheme.mintSoft
                                            }
                                            .frame(width: 220, height: 120)
                                            .clipped()

                                            VStack(alignment: .leading, spacing: 5) {
                                                Text(service.title)
                                                    .font(.subheadline.bold())
                                                    .foregroundStyle(ClinicTheme.primary)
                                                    .lineLimit(1)
                                                Text(service.shortDescription)
                                                    .font(.caption)
                                                    .foregroundStyle(ClinicTheme.textMuted)
                                                    .lineLimit(2)
                                                    .multilineTextAlignment(.leading)
                                            }
                                            .padding(12)
                                        }
                                        .frame(width: 220)
                                        .clinicCard(cornerRadius: 20)
                                    }
                                }
                            }
                        }
                    }
                }

                // Practice Highlights
                VStack(alignment: .leading, spacing: 10) {
                    Text("PRACTICE PRINCIPLES")
                        .font(.caption2.bold())
                        .tracking(1)
                        .foregroundStyle(ClinicTheme.secondary)
                    Text("Compassionate Care. Clear Guidance.")
                        .font(.title3.bold())
                        .foregroundStyle(ClinicTheme.primary)

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                        PrincipleBox(icon: "heart.fill", title: "Patient First", subtitle: "Thoughtful, unrushed listening")
                        PrincipleBox(icon: "checkmark.shield.fill", title: "Verified Care", subtitle: "Evidence-aligned medicine")
                        PrincipleBox(icon: "clock.fill", title: "Live Slots", subtitle: "Real-time booking schedule")
                        PrincipleBox(icon: "mappin.and.ellipse", title: "Srikakulam", subtitle: "Clinic & video appointments")
                    }
                }

                // Featured Health Resource
                if let featured = viewModel.articles.first {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("HEALTH AWARENESS")
                            .font(.caption2.bold())
                            .tracking(1)
                            .foregroundStyle(ClinicTheme.secondary)

                        Button {
                            onOpenArticle(featured)
                        } label: {
                            HStack(spacing: 14) {
                                AsyncImage(url: APIClient.shared.resolveImageURL(featured.imageUrl)) { img in
                                    img.resizable().scaledToFill()
                                } placeholder: {
                                    ClinicTheme.mintSoft
                                }
                                .frame(width: 84, height: 84)
                                .clipShape(RoundedRectangle(cornerRadius: 16))

                                VStack(alignment: .leading, spacing: 4) {
                                    Text(featured.category)
                                        .font(.caption2.bold())
                                        .foregroundStyle(ClinicTheme.secondary)
                                    Text(featured.title)
                                        .font(.subheadline.bold())
                                        .foregroundStyle(ClinicTheme.primary)
                                        .lineLimit(2)
                                        .multilineTextAlignment(.leading)
                                    Label("Read Guide", systemImage: "arrow.right")
                                        .font(.caption.bold())
                                        .foregroundStyle(ClinicTheme.secondary)
                                }
                                Spacer()
                            }
                            .padding(12)
                            .clinicCard(cornerRadius: 20)
                        }
                    }
                }
            }
            .padding(20)
        }
        .background(ClinicTheme.background.ignoresSafeArea())
        .sheet(item: $selectedService) { svc in
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: 16) {
                        Text(svc.overview)
                            .font(.body)
                            .foregroundStyle(ClinicTheme.textPrimary)

                        if !svc.whenToSeekAdvice.isEmpty {
                            Text("When to Seek Medical Advice")
                                .font(.headline.bold())
                                .foregroundStyle(ClinicTheme.primary)
                            ForEach(svc.whenToSeekAdvice, id: \.self) { point in
                                Label(point, systemImage: "checkmark.circle.fill")
                                    .font(.subheadline)
                                    .foregroundStyle(ClinicTheme.textMuted)
                            }
                        }

                        Button {
                            selectedService = nil
                            Task { await viewModel.loadCalendar(mode: "in_person") }
                            onSelectTab(1)
                        } label: {
                            Text("Book Consultation")
                                .fontWeight(.bold)
                                .frame(maxWidth: .infinity)
                                .frame(height: 50)
                                .background(ClinicTheme.primary, in: Capsule())
                                .foregroundStyle(.white)
                        }
                        .padding(.top, 8)
                    }
                    .padding(20)
                }
                .navigationTitle(svc.title)
                .navigationBarTitleDisplayMode(.inline)
            }
        }
    }
}

private struct PrincipleBox: View {
    let icon: String
    let title: String
    let subtitle: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Image(systemName: icon)
                .foregroundStyle(ClinicTheme.secondary)
                .frame(width: 34, height: 34)
                .background(ClinicTheme.mintSoft, in: Circle())
            Text(title)
                .font(.subheadline.bold())
                .foregroundStyle(ClinicTheme.primary)
            Text(subtitle)
                .font(.caption)
                .foregroundStyle(ClinicTheme.textMuted)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .clinicCard(cornerRadius: 18)
    }
}
