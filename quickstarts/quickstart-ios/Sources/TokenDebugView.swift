// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import SwiftUI
import ThunderIDSwiftUI

// MARK: - Token Screen

struct TokenScreen: View {
    @EnvironmentObject private var state: ThunderIDState
    @Environment(\.colorScheme) private var colorScheme

    @State private var accessToken = ""
    @State private var isLoadingToken = true
    @State private var tokenError: String?

    var body: some View {
        Page(spacing: 20) {
            Text("Token debug")
                .titleStyle(40)
                .foregroundColor(colorScheme.ink)

            if isLoadingToken {
                ProgressView()
                    .frame(maxWidth: .infinity)
            } else if let tokenError {
                Text("Could not get the access token. \(tokenError)")
                    .textStyle(15)
                    .foregroundColor(colorScheme.negative)
            } else {
                tokenSection
                if let payload = decodeJwtPayload(accessToken) {
                    payloadSection(payload)
                    detailRows(payload)
                } else {
                    Text("This access token is opaque, so it has no claims to decode.")
                        .textStyle(15)
                        .foregroundColor(colorScheme.muted)
                }
            }
        }
        .task {
            await loadToken()
        }
    }

    private func loadToken() async {
        isLoadingToken = true
        tokenError = nil
        do {
            accessToken = try await state.client.getAccessToken()
        } catch {
            tokenError = error.localizedDescription
        }
        isLoadingToken = false
    }

    // MARK: Sections

    private var tokenSection: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                SectionLabel("Access token")
                Spacer()
                CopyButton(value: accessToken, label: "access token")
            }
            // VoiceOver would read the whole token one character at a time.
            CodeBlock(text: highlightedToken)
                .accessibilityElement(children: .ignore)
                .accessibilityLabel("Access token, starts with \(String(accessToken.prefix(8)))")
        }
    }

    private func payloadSection(_ payload: [String: Any]) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                SectionLabel("JWT payload")
                Spacer()
                expiryStatus(payload)
            }
            CodeBlock(text: highlightedJson(payload))
        }
    }

    @ViewBuilder
    private func expiryStatus(_ payload: [String: Any]) -> some View {
        if let exp = claimUnixSeconds(payload["exp"]) {
            TimelineView(.periodic(from: .now, by: 1)) { context in
                let secondsLeft = Int(exp - context.date.timeIntervalSince1970)
                Text(secondsLeft > 0 ? "Valid, expires in \(secondsLeft / 60) min" : "Expired")
                    .textStyle(13, .medium)
                    .foregroundColor(secondsLeft > 0 ? colorScheme.positive : colorScheme.negative)
            }
        }
    }

    private func detailRows(_ payload: [String: Any]) -> some View {
        let scopes = payload["scope"] as? String ?? (payload["scp"] as? [String])?.joined(separator: " ")
        let audience = payload["aud"] as? String ?? (payload["aud"] as? [String])?.joined(separator: ", ")
        let details = [
            ("Issuer", payload["iss"] as? String),
            ("Audience", audience),
            ("Scopes", scopes)
        ].compactMap { label, value in value.map { (label: label, value: $0) } }

        return VStack(spacing: 0) {
            ForEach(Array(details.enumerated()), id: \.offset) { index, detail in
                Rule(strong: index == 0)
                DetailRow(label: detail.label, value: detail.value, isMonospaced: true)
            }
            if !details.isEmpty {
                Rule()
            }
        }
    }

    // MARK: Highlighting

    private var highlightedToken: AttributedString {
        let parts = accessToken.split(separator: ".").map(String.init)
        guard parts.count == 3 else { return AttributedString(accessToken) }

        var result = AttributedString()
        for (index, color) in [colorScheme.negative, colorScheme.link, colorScheme.positive].enumerated() {
            if index > 0 { result += AttributedString(".") }
            var part = AttributedString(parts[index])
            part.foregroundColor = color
            result += part
        }
        return result
    }

    private func highlightedJson(_ value: [String: Any]) -> AttributedString {
        let options: JSONSerialization.WritingOptions = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
        guard let data = try? JSONSerialization.data(withJSONObject: value, options: options),
              let json = String(data: data, encoding: .utf8) else { return "{}" }

        var result = AttributedString()
        for line in json.split(separator: "\n") {
            if !result.characters.isEmpty { result += AttributedString("\n") }
            // JSONSerialization writes `"key" : value`.
            guard line.drop(while: { $0 == " " }).first == "\"", let separator = line.range(of: "\" : ") else {
                result += AttributedString(String(line))
                continue
            }
            var key = AttributedString(line[..<separator.lowerBound] + "\"")
            key.foregroundColor = colorScheme.link
            result += key + AttributedString(": " + line[separator.upperBound...])
        }
        return result
    }
}

// MARK: - JWT Decode Helper

private func decodeJwtPayload(_ token: String) -> [String: Any]? {
    let parts = token.split(separator: ".").map(String.init)
    guard parts.count == 3 else { return nil }
    var base64 = parts[1]
        .replacingOccurrences(of: "-", with: "+")
        .replacingOccurrences(of: "_", with: "/")
    while base64.count % 4 != 0 { base64 += "=" }
    guard let data = Data(base64Encoded: base64) else { return nil }
    return (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
}
