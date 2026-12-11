import SwiftUI

struct HealthView: View {
    @ObservedObject var viewModel: AppViewModel
    @Binding var selectedArticle: HealthArticle?

    @State private var search = ""
    @State private var selectedCategory = "All"

    private let categories = [
        "All", "Diabetes", "Blood Pressure", "General Wellness",
        "Preventive Health", "Nutrition", "Healthy Lifestyle", "Common Infections",
    ]

    private var filtered: [HealthArticle] {
        viewModel.articles.filter { art in
            let catOk = selectedCategory == "All" || art.category.caseInsensitiveCompare(selectedCategory) == .orderedSame
            let q = search.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
            let searchOk = q.isEmpty || art.title.lowercased().contains(q) || art.summary.lowercased().contains(q)
            return catOk && searchOk
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("PATIENT EDUCATION")
                        .font(.caption2.bold())
                        .tracking(1)
                        .foregroundStyle(ClinicTheme.secondary)
                    Text("Health Resources")
                        .font(.title2.bold())
                        .foregroundStyle(ClinicTheme.primary)
                }

                HStack(spacing: 8) {
                    Image(systemName: "magnifyingglass").foregroundStyle(ClinicTheme.textMuted)
                    TextField("Search health guides...", text: $search)
                }
                .padding(12)
                .background(ClinicTheme.surface, in: Capsule())
                .overlay(Capsule().stroke(ClinicTheme.hairline))

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 8) {
                        ForEach(categories, id: \.self) { cat in
                            Button {
                                selectedCategory = cat
                            } label: {
                                Text(cat)
                                    .font(.caption.bold())
                                    .padding(.horizontal, 14)
                                    .padding(.vertical, 8)
                                    .background(selectedCategory == cat ? ClinicTheme.primary : ClinicTheme.surface, in: Capsule())
                                    .foregroundStyle(selectedCategory == cat ? .white : ClinicTheme.primary)
                                    .overlay(Capsule().stroke(ClinicTheme.hairline))
                            }
                        }
                    }
                }

                ForEach(filtered) { article in
                    Button {
                        selectedArticle = article
                    } label: {
                        VStack(alignment: .leading, spacing: 0) {
                            AsyncImage(url: APIClient.shared.resolveImageURL(article.imageUrl)) { img in
                                img.resizable().scaledToFill()
                            } placeholder: {
                                ClinicTheme.mintSoft
                            }
                            .frame(height: 155)
                            .clipped()

                            VStack(alignment: .leading, spacing: 6) {
                                HStack {
                                    Text(article.category)
                                        .font(.caption2.bold())
                                        .foregroundStyle(ClinicTheme.secondary)
                                    Spacer()
                                    Text(article.readTime)
                                        .font(.caption2)
                                        .foregroundStyle(ClinicTheme.textMuted)
                                }
                                Text(article.title)
                                    .font(.headline)
                                    .foregroundStyle(ClinicTheme.primary)
                                    .multilineTextAlignment(.leading)
                                Text(article.summary)
                                    .font(.caption)
                                    .foregroundStyle(ClinicTheme.textMuted)
                                    .lineLimit(2)
                                    .multilineTextAlignment(.leading)
                            }
                            .padding(16)
                        }
                        .clinicCard(cornerRadius: 22)
                    }
                }
            }
            .padding(20)
        }
        .background(ClinicTheme.background.ignoresSafeArea())
        .sheet(item: $selectedArticle) { article in
            NavigationStack {
                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        Text(article.title)
                            .font(.title2.bold())
                            .foregroundStyle(ClinicTheme.primary)
                        Text("\(article.readTime) • \(article.reviewStatus)")
                            .font(.caption)
                            .foregroundStyle(ClinicTheme.textMuted)

                        AsyncImage(url: APIClient.shared.resolveImageURL(article.imageUrl)) { img in
                            img.resizable().scaledToFill()
                        } placeholder: {
                            ClinicTheme.mintSoft
                        }
                        .frame(height: 200)
                        .clipShape(RoundedRectangle(cornerRadius: 18))

                        ForEach(article.content.components(separatedBy: "\n\n"), id: \.self) { para in
                            Text(para)
                                .font(.body)
                                .foregroundStyle(ClinicTheme.textPrimary)
                        }
                    }
                    .padding(20)
                }
                .navigationTitle(article.category)
                .navigationBarTitleDisplayMode(.inline)
            }
        }
    }
}
