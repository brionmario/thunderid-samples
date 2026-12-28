// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:thunderid_flutter/thunderid_flutter.dart';
import 'screens/auth_screen.dart';
import 'screens/home_screen.dart';
import 'theme.dart';
import 'widgets.dart';

class QuickstartApp extends StatefulWidget {
  const QuickstartApp({super.key});

  @override
  State<QuickstartApp> createState() => _QuickstartAppState();
}

class _QuickstartAppState extends State<QuickstartApp> {
  Brightness? _picked;

  void _toggleTheme() {
    final current = _picked ?? MediaQuery.platformBrightnessOf(context);
    setState(() => _picked = current == Brightness.dark ? Brightness.light : Brightness.dark);
  }

  @override
  Widget build(BuildContext context) {
    final brightness = _picked ?? MediaQuery.platformBrightnessOf(context);
    final isDark = brightness == Brightness.dark;

    return MaterialApp(
      title: 'ACME Quickstart',
      debugShowCheckedModeBanner: false,
      theme: acmeTheme(Brightness.light),
      darkTheme: acmeTheme(Brightness.dark),
      themeMode: isDark ? ThemeMode.dark : ThemeMode.light,
      builder: (context, child) => ThemeScope(
        onToggle: _toggleTheme,
        // The ThunderID account components follow the platform brightness instead of the app
        // theme, so the picked theme has to be set here as well.
        child: MediaQuery(
          data: MediaQuery.of(context).copyWith(platformBrightness: brightness),
          child: AnnotatedRegion<SystemUiOverlayStyle>(
            value: isDark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
            child: child!,
          ),
        ),
      ),
      home: const _RootScreen(),
    );
  }
}

class _RootScreen extends StatelessWidget {
  const _RootScreen();

  @override
  Widget build(BuildContext context) {
    final thunder = ThunderIDProvider.of(context);
    final colors = AcmeColors.of(context);

    if (thunder.isLoading) {
      return Scaffold(
        body: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const CircularProgressIndicator(),
              const SizedBox(height: 16),
              Text('Starting ThunderID…', style: TextStyle(color: colors.muted)),
            ],
          ),
        ),
      );
    }

    if (thunder.error != null) {
      return Scaffold(
        body: SafeArea(
          child: Column(
            children: [
              const AppHeader(),
              Expanded(
                child: PageBody(
                  children: [
                    const PageTitle('Configuration needed'),
                    const SizedBox(height: 20),
                    const LeadText(
                      'This quickstart can’t reach ThunderID yet. Check your .env values, then start the app again.',
                    ),
                    const SizedBox(height: 24),
                    CodeBox(child: Text('${thunder.error}')),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
    }

    return thunder.isSignedIn ? const HomeScreen() : const AuthScreen();
  }
}
