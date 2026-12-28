// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import SwiftUI
import ThunderIDSwiftUI

// MARK: - Profile Screen

struct ProfileScreen: View {
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        Page(spacing: 24) {
            Text("Account")
                .titleStyle(40)
                .foregroundColor(colorScheme.ink)

            // Both components pad their rows by 16 points. The negative padding lines their text up
            // with the rest of the screen.
            VStack(spacing: 24) {
                // ChangeCredential manages the credential declared on the user type schema; its
                // heading and labels follow that credential's own display name from the console.
                ChangeCredential()

                // UserProfile owns the /users/me data, edit/save state, and its own styling
                // (light/dark-adaptive), so this screen only supplies the surrounding chrome.
                UserProfile()
            }
            .padding(.horizontal, -16)

            preferences
        }
    }

    private var preferences: some View {
        VStack(spacing: 0) {
            Rule(strong: true)
            preferenceRow("Language") { LanguageMenu() }
            Rule()
            preferenceRow("Theme") { ThemeToggle() }
            Rule()
            SignOutButton()
                .buttonStyle(SignOutRowStyle())
            Rule()
        }
    }

    private func preferenceRow<Control: View>(
        _ title: String,
        @ViewBuilder control: () -> Control
    ) -> some View {
        HStack {
            Text(title)
                .textStyle(15, .semibold)
                .foregroundColor(colorScheme.ink)
                .accessibilityHidden(true)
            Spacer()
            control()
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .padding(.vertical, 8)
    }
}

private struct SignOutRowStyle: ButtonStyle {
    @Environment(\.colorScheme) private var colorScheme

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .textStyle(15, .medium)
            .foregroundColor(colorScheme.negative)
            .frame(maxWidth: .infinity, minHeight: 52, alignment: .leading)
            .contentShape(Rectangle())
            .opacity(configuration.isPressed ? 0.6 : 1)
    }
}
