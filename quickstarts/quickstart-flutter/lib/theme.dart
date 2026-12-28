// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'package:material_ui/material_ui.dart';

/// The ACME palette.
class AcmeColors {
  final Color background;
  final Color ink;
  final Color muted;
  final Color line;
  final Color edge;
  final Color link;
  final Color soft;
  final Color ok;
  final Color bad;

  const AcmeColors._({
    required this.background,
    required this.ink,
    required this.muted,
    required this.line,
    required this.edge,
    required this.link,
    required this.soft,
    required this.ok,
    required this.bad,
  });

  static const light = AcmeColors._(
    background: Color(0xFFFFFFFF),
    ink: Color(0xFF111113),
    muted: Color(0xFF63636B),
    line: Color(0xFFE3E3E6),
    edge: Color(0xFF85858E),
    link: Color(0xFF2F5BFF),
    soft: Color(0xFFF6F6F7),
    ok: Color(0xFF0A7A4B),
    bad: Color(0xFFC22A1F),
  );

  static const dark = AcmeColors._(
    background: Color(0xFF0F0F11),
    ink: Color(0xFFF4F4F5),
    muted: Color(0xFFA0A0A8),
    line: Color(0xFF2A2A2E),
    edge: Color(0xFF7C7C86),
    link: Color(0xFF8AA4FF),
    soft: Color(0xFF1A1A1D),
    ok: Color(0xFF5FD39A),
    bad: Color(0xFFFF8A80),
  );

  static AcmeColors of(BuildContext context) =>
      Theme.of(context).brightness == Brightness.dark ? dark : light;
}

/// The system monospace font: Menlo on iOS, `monospace` on Android.
const kMono = TextStyle(
  fontFamily: 'Menlo',
  fontFamilyFallback: ['monospace'],
  fontSize: 13,
  height: 1.6,
);

const kButtonHeight = 52.0;
const kRadius = BorderRadius.all(Radius.circular(8));
const kButtonText = TextStyle(fontSize: 16, fontWeight: FontWeight.w600);

/// The ThunderID components read this theme too, so sign-in and sign-up get the ACME look.
ThemeData acmeTheme(Brightness brightness) {
  final colors = brightness == Brightness.dark ? AcmeColors.dark : AcmeColors.light;
  const shape = RoundedRectangleBorder(borderRadius: kRadius);
  const buttonSize = Size(64, kButtonHeight);

  return ThemeData(
    colorScheme: ColorScheme(
      brightness: brightness,
      primary: colors.ink,
      onPrimary: colors.background,
      primaryContainer: colors.soft,
      onPrimaryContainer: colors.ink,
      secondary: colors.ink,
      onSecondary: colors.background,
      error: colors.bad,
      onError: colors.background,
      errorContainer: colors.soft,
      onErrorContainer: colors.bad,
      surface: colors.background,
      onSurface: colors.ink,
      onSurfaceVariant: colors.muted,
      inverseSurface: colors.ink,
      onInverseSurface: colors.background,
      outline: colors.edge,
      outlineVariant: colors.line,
    ),
    scaffoldBackgroundColor: colors.background,
    textTheme: const TextTheme(
      bodyLarge: TextStyle(letterSpacing: 0),
      bodyMedium: TextStyle(letterSpacing: 0),
      bodySmall: TextStyle(letterSpacing: 0),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(minimumSize: buttonSize, shape: shape, textStyle: kButtonText),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        minimumSize: buttonSize,
        shape: shape,
        side: BorderSide(color: colors.edge),
        textStyle: kButtonText,
      ),
    ),
    inputDecorationTheme: InputDecorationThemeData(
      border: const OutlineInputBorder(borderRadius: kRadius),
      enabledBorder: OutlineInputBorder(
        borderRadius: kRadius,
        borderSide: BorderSide(color: colors.edge),
      ),
    ),
  );
}

/// Holds the theme the user picked. Until they pick one, the app follows the device.
class ThemeScope extends InheritedWidget {
  final VoidCallback onToggle;

  const ThemeScope({super.key, required this.onToggle, required super.child});

  static ThemeScope of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<ThemeScope>()!;

  @override
  bool updateShouldNotify(ThemeScope oldWidget) => onToggle != oldWidget.onToggle;
}
