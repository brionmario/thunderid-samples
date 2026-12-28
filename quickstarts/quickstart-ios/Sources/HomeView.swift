// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import SwiftUI
import ThunderIDSwiftUI

// MARK: - HomeView

private enum AppScreen: CaseIterable {
    case home, token, account

    var title: String {
        switch self {
        case .home: return "Home"
        case .token: return "Token debug"
        case .account: return "Account"
        }
    }
}

struct HomeView: View {
    @State private var screen: AppScreen = .home

    var body: some View {
        VStack(spacing: 0) {
            AppHeader(title: "Quickstart") {
                HStack(spacing: 4) {
                    if screen != .account {
                        ThemeToggle()
                    }
                    UserAvatar(size: 32)
                        .accessibilityHidden(true)
                }
            }
            Group {
                switch screen {
                case .home:
                    HomeScreen { screen = .account }
                case .token:
                    TokenScreen()
                case .account:
                    ProfileScreen()
                }
            }
            .frame(maxHeight: .infinity)
            TabBar(selection: $screen)
        }
    }
}

private struct TabBar: View {
    @Binding var selection: AppScreen
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        HStack(spacing: 0) {
            ForEach(AppScreen.allCases, id: \.self) { screen in
                let isSelected = screen == selection
                Button {
                    selection = screen
                } label: {
                    Text(screen.title)
                        .textStyle(14, isSelected ? .semibold : .medium)
                        .foregroundColor(isSelected ? colorScheme.ink : colorScheme.muted)
                        .lineLimit(1)
                        .minimumScaleFactor(0.7)
                        .frame(maxWidth: .infinity, minHeight: 56)
                        .overlay(alignment: .top) {
                            Rectangle()
                                .fill(isSelected ? colorScheme.ink : .clear)
                                .frame(height: 2)
                        }
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(isSelected ? .isSelected : [])
                .accessibilityShowsLargeContentViewer { Text(screen.title) }
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .overlay(alignment: .top) { Rule() }
        .background(colorScheme.background.ignoresSafeArea())
        .accessibilityElement(children: .contain)
        .accessibilityLabel("Main")
    }
}

// MARK: - Claim Decoding Helper

/// Reads a unix-seconds numeric claim (`Int` or `Double`) from a decoded JWT/userinfo claims map.
func claimUnixSeconds(_ claim: Any?) -> TimeInterval? {
    guard let value = claim else { return nil }
    if let intValue = value as? Int { return TimeInterval(intValue) }
    if let doubleValue = value as? Double { return doubleValue }
    return nil
}

// MARK: - Next Step Model

private struct NextStep {
    let title: String
    let body: String
    let cta: String
    let href: String
}

// MARK: - Home Screen

private struct HomeScreen: View {
    let onManageAccount: () -> Void
    @EnvironmentObject private var state: ThunderIDState
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    private let nextSteps = [
        NextStep(
            title: "Explore use cases",
            body: "Auth flows for web, mobile, APIs and agents.",
            cta: "Browse",
            href: "https://thunderid.dev/docs/next/use-cases/overview/"
        ),
        NextStep(
            title: "Learn about flows",
            body: "Authorization code, PKCE, client credentials and device flows.",
            cta: "Read guide",
            href: "https://thunderid.dev/docs/next/guides/flows/what-are-flows/"
        ),
        NextStep(
            title: "Style your experience",
            body: "Login UI, branding and email templates.",
            cta: "Design guide",
            href: "https://thunderid.dev/docs/next/guides/design/overview/"
        ),
        NextStep(
            title: "Explore SDK APIs",
            body: "Views, state objects and configuration for iOS.",
            cta: "Reference",
            href: "https://thunderid.dev/docs/next/sdks/ios/overview/"
        )
    ]

    var body: some View {
        Page {
            hero
            stats
            profile
            whatsNext
            SignOutButton()
                .buttonStyle(.secondaryBlock)
        }
    }

    // MARK: Sections

    private var hero: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(greeting)
                .titleStyle(44)
                .foregroundColor(colorScheme.ink)
            if let signedInAs = state.user?.email ?? claim("username") {
                Text(signedInAs)
                    .monoStyle()
                    .foregroundColor(colorScheme.muted)
            }
            HStack(spacing: 8) {
                Circle()
                    .fill(colorScheme.positive)
                    .frame(width: 6, height: 6)
                    .accessibilityHidden(true)
                Text("Session active")
                    .textStyle(13, .medium)
                    .foregroundColor(colorScheme.positive)
            }
        }
    }

    private var stats: some View {
        let layout = dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 20))
            : AnyLayout(HStackLayout(alignment: .top, spacing: 0))

        return TimelineView(.periodic(from: .now, by: 1)) { context in
            let secondsLeft = claimUnixSeconds(state.user?["exp"]).map {
                Int($0 - context.date.timeIntervalSince1970)
            }
            layout {
                stat("Signed in at", value: signedInAt)
                stat(
                    "Expires in",
                    value: secondsLeft.map(countdown) ?? "\u{2026}",
                    color: secondsLeft.map { $0 < 300 } == true ? colorScheme.negative : colorScheme.ink
                )
            }
        }
    }

    private func stat(_ label: String, value: String, color: Color? = nil) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Rule(strong: true)
                .padding(.bottom, 10)
            Text(label)
                .textStyle(13, .medium)
                .foregroundColor(colorScheme.muted)
            Text(value)
                .statStyle()
                .foregroundColor(color ?? colorScheme.ink)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }

    private var profile: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                SectionLabel("Profile")
                Spacer()
                Button(action: onManageAccount) {
                    Text("Manage Account")
                        .underline()
                        .textStyle(14)
                        .foregroundColor(colorScheme.link)
                        .frame(minHeight: 44)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
            }
            Rule(strong: true)
            if let fullName {
                DetailRow(label: "Name", value: fullName)
                Rule()
            }
            DetailRow(label: "Organisation", value: organisationName)
            Rule()
            if let isVerified = state.user?["email_verified"] as? Bool {
                DetailRow(
                    label: "Email verified",
                    value: isVerified ? "Yes" : "No",
                    valueColor: isVerified ? colorScheme.positive : nil
                )
                Rule()
            }
        }
    }

    private var whatsNext: some View {
        VStack(alignment: .leading, spacing: 0) {
            SectionLabel("What\u{2019}s next")
                .padding(.bottom, 12)
            ForEach(Array(nextSteps.enumerated()), id: \.offset) { index, step in
                Rule(strong: index == 0)
                nextStepRow(step)
            }
            Rule()
        }
    }

    @ViewBuilder
    private func nextStepRow(_ step: NextStep) -> some View {
        if let url = URL(string: step.href) {
            Link(destination: url) {
                HStack(alignment: .firstTextBaseline, spacing: 16) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(step.title)
                            .textStyle(15, .semibold)
                            .foregroundColor(colorScheme.ink)
                        Text(step.body)
                            .textStyle(15)
                            .foregroundColor(colorScheme.muted)
                            .multilineTextAlignment(.leading)
                    }
                    Spacer(minLength: 0)
                    if !dynamicTypeSize.isAccessibilitySize {
                        Text(step.cta)
                            .underline()
                            .textStyle(14)
                            .foregroundColor(colorScheme.link)
                            .fixedSize()
                    }
                }
                .padding(.vertical, 16)
                .contentShape(Rectangle())
            }
            .accessibilityLabel("\(step.cta): \(step.title)")
        }
    }

    // MARK: Values

    private func claim(_ name: String) -> String? {
        guard let value = state.user?[name] as? String, !value.isEmpty else { return nil }
        return value
    }

    private var greeting: String {
        let hour = Calendar.current.component(.hour, from: Date())
        let timeOfDay = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"
        let emailName = state.user?.email?.split(separator: "@").first.map(String.init)
        return "Good \(timeOfDay), \(claim("given_name") ?? emailName ?? "there")."
    }

    private var fullName: String? {
        let parts = [claim("given_name"), claim("family_name")].compactMap { $0 }
        return parts.isEmpty ? claim("displayName") ?? claim("username") : parts.joined(separator: " ")
    }

    private var organisationName: String {
        guard let handle = (try? state.client.getConfiguration())?.organizationHandle, !handle.isEmpty else {
            return "Default"
        }
        return handle
    }

    private var signedInAt: String {
        guard let time = claimUnixSeconds(state.user?["auth_time"]) ?? claimUnixSeconds(state.user?["iat"]) else {
            return "\u{2026}"
        }
        return Date(timeIntervalSince1970: time).formatted(date: .omitted, time: .shortened)
    }

    private func countdown(_ secondsLeft: Int) -> String {
        if secondsLeft <= 0 { return "Expired" }
        if secondsLeft < 3600 { return "\(secondsLeft / 60)m \(secondsLeft % 60)s" }
        return "\(secondsLeft / 3600)h \((secondsLeft % 3600) / 60)m"
    }
}
