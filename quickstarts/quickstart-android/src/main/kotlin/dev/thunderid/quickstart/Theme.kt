// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ProvideTextStyle
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.sp

/** The ACME design tokens. */
@Immutable
data class AcmeColors(
    val bg: Color,
    val ink: Color,
    val muted: Color,
    val line: Color,
    val edge: Color,
    val link: Color,
    val soft: Color,
    val ok: Color,
    val bad: Color,
)

private val LightColors = AcmeColors(
    bg = Color(0xFFFFFFFF),
    ink = Color(0xFF111113),
    muted = Color(0xFF63636B),
    line = Color(0xFFE3E3E6),
    edge = Color(0xFF85858E),
    link = Color(0xFF2F5BFF),
    soft = Color(0xFFF6F6F7),
    ok = Color(0xFF0A7A4B),
    bad = Color(0xFFC22A1F),
)

private val DarkColors = AcmeColors(
    bg = Color(0xFF0F0F11),
    ink = Color(0xFFF4F4F5),
    muted = Color(0xFFA0A0A8),
    line = Color(0xFF2A2A2E),
    edge = Color(0xFF7C7C86),
    link = Color(0xFF8AA4FF),
    soft = Color(0xFF1A1A1D),
    ok = Color(0xFF5FD39A),
    bad = Color(0xFFFF8A80),
)

val LocalAcmeColors = staticCompositionLocalOf { LightColors }

@Composable
fun AcmeTheme(dark: Boolean, content: @Composable () -> Unit) {
    val colors = if (dark) DarkColors else LightColors
    val base = if (dark) darkColorScheme() else lightColorScheme()

    // The ThunderID SDK's components take their colors from the Material color scheme.
    val colorScheme = base.copy(
        primary = colors.ink,
        onPrimary = colors.bg,
        secondary = colors.ink,
        onSecondary = colors.bg,
        background = colors.bg,
        onBackground = colors.ink,
        surface = colors.bg,
        onSurface = colors.ink,
        surfaceVariant = colors.soft,
        onSurfaceVariant = colors.muted,
        outline = colors.edge,
        outlineVariant = colors.line,
        error = colors.bad,
        onError = colors.bg,
    )

    CompositionLocalProvider(LocalAcmeColors provides colors) {
        MaterialTheme(colorScheme = colorScheme) {
            ProvideTextStyle(TextStyle(letterSpacing = 0.sp), content)
        }
    }
}
