// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'package:material_ui/material_ui.dart';
import 'package:thunderid_flutter/thunderid_flutter.dart';
import '../theme.dart';
import '../widgets.dart';

/// Account hub: one row per section. The section rows push a screen holding the actual SDK
/// component. The styled `UserProfile` and `ChangeCredential` widgets carry their own
/// presentation, so neither this screen nor `_AccountSectionScreen` hand-roll any of it.
class AccountScreen extends StatelessWidget {
  final VoidCallback onBack;

  const AccountScreen({super.key, required this.onBack});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return PageBody(
      children: [
        BackLink(label: 'Home', onTap: onBack),
        const SizedBox(height: 8),
        const PageTitle('Account'),
        const SizedBox(height: 16),
        const LeadText('Manage your info and security across ACME apps.'),
        const SizedBox(height: 28),
        RuledRows(
          children: [
            _SettingsRow(
              label: 'Personal info',
              onTap: () => _openSection(
                context,
                'Personal info',
                UserProfile(
                  onSaved: () => ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Profile saved')),
                  ),
                ),
              ),
            ),
            _SettingsRow(
              label: 'Security',
              onTap: () => _openSection(context, 'Security', const ChangeCredential()),
            ),
            const _SettingsRow(label: 'Theme', trailing: ThemeToggle()),
            BaseSignOutButton(
              builder: (context, isLoading) => Semantics(
                button: true,
                child: _SettingsRow(
                  label: 'Sign out',
                  color: colors.bad,
                  trailing: isLoading ? const _RowSpinner() : const SizedBox.shrink(),
                ),
              ),
            ),
          ],
        ),
      ],
    );
  }

  void _openSection(BuildContext context, String title, Widget child) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (context) => _AccountSectionScreen(title: title, child: child),
      ),
    );
  }
}

class _SettingsRow extends StatelessWidget {
  final String label;
  final Color? color;
  final VoidCallback? onTap;
  final Widget? trailing;

  const _SettingsRow({required this.label, this.color, this.onTap, this.trailing});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    final row = ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 56),
      child: Row(
        children: [
          Expanded(
            child: Text(
              label,
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: color ?? colors.ink,
              ),
            ),
          ),
          trailing ?? Icon(Icons.chevron_right, color: colors.muted, size: 20),
        ],
      ),
    );
    if (onTap == null) return row;
    return Semantics(button: true, child: InkWell(onTap: onTap, child: row));
  }
}

class _RowSpinner extends StatelessWidget {
  const _RowSpinner();

  @override
  Widget build(BuildContext context) {
    return SizedBox.square(
      dimension: 20,
      child: CircularProgressIndicator(strokeWidth: 2, color: AcmeColors.of(context).bad),
    );
  }
}

class _AccountSectionScreen extends StatelessWidget {
  final String title;
  final Widget child;

  const _AccountSectionScreen({required this.title, required this.child});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: PageBody(
          children: [
            BackLink(label: 'Account', onTap: () => Navigator.of(context).pop()),
            const SizedBox(height: 8),
            PageTitle(title),
            const SizedBox(height: 20),
            child,
          ],
        ),
      ),
    );
  }
}
