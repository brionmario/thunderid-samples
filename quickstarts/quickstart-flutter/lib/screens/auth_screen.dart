// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:material_ui/material_ui.dart';
import 'package:thunderid_flutter/thunderid_flutter.dart';
import '../theme.dart';
import '../widgets.dart';

const _kAfterSignIn = [
  ('Home', 'Your name and session.'),
  ('Token debug', 'The token and its claims.'),
  ('Account', 'Profile and password.'),
];

class AuthScreen extends StatelessWidget {
  const AuthScreen({super.key});

  void _showSheet(BuildContext context, String mode) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: AcmeColors.of(context).background,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(12)),
      ),
      builder: (_) => _AuthSheet(mode: mode),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            const AppHeader(),
            Expanded(
              child: LayoutBuilder(
                builder: (context, constraints) => SingleChildScrollView(
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: constraints.maxHeight),
                    child: Center(
                      child: Container(
                        constraints: BoxConstraints(
                          maxWidth: 640,
                          minHeight: constraints.maxHeight,
                        ),
                        padding: const EdgeInsets.fromLTRB(24, 32, 24, 16),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            const _Intro(),
                            Padding(
                              padding: const EdgeInsets.only(top: 32),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: [
                                  FilledButton(
                                    onPressed: () => _showSheet(context, 'login'),
                                    child: const Text('Sign in'),
                                  ),
                                  const SizedBox(height: 12),
                                  OutlinedButton(
                                    onPressed: () => _showSheet(context, 'signup'),
                                    child: const Text('Get started'),
                                  ),
                                  const SizedBox(height: 24),
                                  const AppFooter(),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _Intro extends StatelessWidget {
  const _Intro();

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const PageTitle('You’re signed out.', size: 48),
        const SizedBox(height: 20),
        const LeadText(
          'Sign in, and this app shows your profile, your session, and the tokens behind them.',
        ),
        const SizedBox(height: 32),
        RuledRows(
          children: [
            for (final (title, body) in _kAfterSignIn)
              _PreviewRow(title: title, body: body),
          ],
        ),
      ],
    );
  }
}

class _PreviewRow extends StatelessWidget {
  final String title;
  final String body;

  const _PreviewRow({required this.title, required this.body});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    final titleText = Text(
      title,
      style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: colors.ink),
    );
    final bodyText = Text(body, style: TextStyle(fontSize: 15, color: colors.muted));

    return MergeSemantics(
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 14),
        child: isLargeText(context)
            ? Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [titleText, bodyText],
              )
            : Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(flex: 2, child: titleText),
                  const SizedBox(width: 16),
                  Expanded(flex: 4, child: bodyText),
                ],
              ),
      ),
    );
  }
}

class _AuthSheet extends StatelessWidget {
  final String mode;

  const _AuthSheet({required this.mode});

  @override
  Widget build(BuildContext context) {
    return DraggableScrollableSheet(
      initialChildSize: 0.85,
      minChildSize: 0.5,
      maxChildSize: 0.95,
      expand: false,
      builder: (context, scrollController) => Column(
        children: [
          const SizedBox(height: 12),
          Container(
            width: 36,
            height: 4,
            decoration: BoxDecoration(
              color: AcmeColors.of(context).line,
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(height: 8),
          Expanded(
            child: SingleChildScrollView(
              controller: scrollController,
              padding: const EdgeInsets.fromLTRB(24, 8, 24, 32),
              child: _buildForm(context),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildForm(BuildContext context) {
    final applicationId = dotenv.env['THUNDERID_APP_ID'] ?? '';
    // The bottom sheet is pushed via the Navigator, so it doesn't automatically dismiss
    // just because the app's root widget swaps from AuthScreen to HomeScreen once signed in.
    // It must be popped explicitly once the flow completes, or it's left stuck showing its
    // final "complete" spinner on top of the (already rendered) home screen underneath.
    if (mode == 'signup') {
      return SignUp(
        applicationId: applicationId,
        onSuccess: () => Navigator.of(context).pop(),
      );
    }
    return SignIn(
      applicationId: applicationId,
      onSuccess: (_) => Navigator.of(context).pop(),
    );
  }
}
