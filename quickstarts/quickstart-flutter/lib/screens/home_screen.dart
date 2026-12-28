// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'dart:async';
import 'package:material_ui/material_ui.dart';
import 'package:thunderid_flutter/thunderid_flutter.dart';
import '../theme.dart';
import '../widgets.dart';
import 'account_screen.dart';
import 'token_screen.dart';

enum _Tab {
  home('Home'),
  token('Token debug'),
  account('Account');

  final String label;
  const _Tab(this.label);
}

/// The signed-in shell: the header, the selected tab and the tab bar.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  _Tab _tab = _Tab.home;

  void _select(_Tab tab) => setState(() => _tab = tab);

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      bottomNavigationBar: _TabBar(selected: _tab, onSelect: _select),
      body: SafeArea(
        child: Column(
          children: [
            AppHeader(
              // The account tab has its own theme row.
              showThemeToggle: _tab != _Tab.account,
              // The avatar has a fixed size, so enlarged initials would not fit in it.
              account: MediaQuery.withNoTextScaling(child: const UserAvatar(size: 32)),
            ),
            Expanded(
              child: switch (_tab) {
                _Tab.home => _HomeTab(onManageAccount: () => _select(_Tab.account)),
                _Tab.token => TokenScreen(onBack: () => _select(_Tab.home)),
                _Tab.account => AccountScreen(onBack: () => _select(_Tab.home)),
              },
            ),
          ],
        ),
      ),
    );
  }
}

class _TabBar extends StatelessWidget {
  final _Tab selected;
  final ValueChanged<_Tab> onSelect;

  const _TabBar({required this.selected, required this.onSelect});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return DecoratedBox(
      decoration: BoxDecoration(border: Border(top: BorderSide(color: colors.line))),
      child: SafeArea(
        top: false,
        child: Row(
          children: [
            for (final tab in _Tab.values)
              Expanded(
                child: Semantics(
                  button: true,
                  selected: tab == selected,
                  child: InkWell(
                    onTap: () => onSelect(tab),
                    child: Container(
                      constraints: const BoxConstraints(minHeight: 56),
                      decoration: BoxDecoration(
                        border: Border(
                          top: BorderSide(
                            width: 2,
                            color: tab == selected ? colors.ink : Colors.transparent,
                          ),
                        ),
                      ),
                      // Without a height factor, the bar would fill the screen.
                      child: Center(
                        heightFactor: 1,
                        child: Text(
                          tab.label,
                          textScaler: limitedTextScaler(context),
                          textAlign: TextAlign.center,
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: tab == selected ? FontWeight.w600 : FontWeight.w500,
                            color: tab == selected ? colors.ink : colors.muted,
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

/// Converts a raw claim value (typically a JSON number bridged from the
/// platform channel) into whole seconds-since-epoch, or `null` if the claim
/// is absent or not numeric.
int? _epochSecondsFromClaim(dynamic value) {
  if (value is num) return value.toInt();
  return null;
}

/// Formats the number of whole seconds remaining until session expiry.
String _formatCountdown(int? secondsLeft) {
  if (secondsLeft == null) return '…';
  if (secondsLeft <= 0) return 'Expired';
  if (secondsLeft < 3600) return '${secondsLeft ~/ 60}m ${secondsLeft % 60}s';
  return '${secondsLeft ~/ 3600}h ${(secondsLeft % 3600) ~/ 60}m';
}

/// Returns a time-of-day-aware greeting, e.g. "Good afternoon, Alex.".
String _greeting(String name) {
  final hour = DateTime.now().hour;
  final timeOfDay = hour < 12
      ? 'morning'
      : hour < 17
          ? 'afternoon'
          : 'evening';
  return 'Good $timeOfDay, $name.';
}

/// Returns the first value that is a non-empty string.
String? _firstText(List<dynamic> values) =>
    values.whereType<String>().where((value) => value.isNotEmpty).firstOrNull;

class _HomeTab extends StatelessWidget {
  final VoidCallback onManageAccount;

  const _HomeTab({required this.onManageAccount});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    final thunder = ThunderIDProvider.of(context);
    final user = thunder.user;
    final givenName = _firstText([user?['given_name']]);
    final familyName = _firstText([user?['family_name']]);
    final greetingName = _firstText([givenName, user?.email?.split('@').first]) ?? 'there';
    final fullName = [givenName, familyName].nonNulls.join(' ');
    final name = _firstText([fullName, user?.displayName, user?.username]);
    final signedInAs = _firstText([user?.email, user?.username]);
    final organisation =
        _firstText([user?['ouName'], thunder.widget.config.organizationHandle]) ?? 'Default';
    final emailVerified = user?['email_verified'];

    return PageBody(
      children: [
        PageTitle(_greeting(greetingName), size: 44),
        const SizedBox(height: 16),
        if (signedInAs != null) Text(signedInAs, style: kMono.copyWith(color: colors.muted)),
        const SizedBox(height: 4),
        Text(
          'Session active',
          style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: colors.ok),
        ),
        const SizedBox(height: 28),
        _SessionStats(
          signedInAt: _epochSecondsFromClaim(user?['auth_time'] ?? user?['iat']),
          expiresAt: _epochSecondsFromClaim(user?['exp']),
        ),
        const SizedBox(height: 28),
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            const SectionLabel('Profile'),
            Semantics(
              button: true,
              child: InkWell(
                onTap: onManageAccount,
                borderRadius: kRadius,
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 12),
                  child: Text(
                    'Manage Account',
                    style: TextStyle(
                      fontSize: 14,
                      height: 1.43,
                      fontWeight: FontWeight.w500,
                      color: colors.link,
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
        RuledRows(
          children: [
            if (name != null) ValueRow(label: 'Name', value: name),
            ValueRow(label: 'Organisation', value: organisation),
            if (emailVerified is bool)
              ValueRow(
                label: 'Email verified',
                value: emailVerified ? 'Yes' : 'No',
                valueStyle: TextStyle(color: emailVerified ? colors.ok : colors.bad),
              ),
          ],
        ),
        const SizedBox(height: 40),
        const SectionLabel('What’s next'),
        const SizedBox(height: 12),
        const RuledRows(
          children: [
            _StepRow(
              title: 'Explore use cases',
              subtitle: 'Auth flows for web, mobile, APIs and agents.',
              href: 'https://thunderid.dev/docs/next/use-cases/overview/',
            ),
            _StepRow(
              title: 'Learn about flows',
              subtitle: 'Authorization code, PKCE, client credentials and device flows.',
              href: 'https://thunderid.dev/docs/next/guides/flows/what-are-flows/',
            ),
            _StepRow(
              title: 'Style your experience',
              subtitle: 'Login UI, branding and email templates.',
              href: 'https://thunderid.dev/docs/next/guides/design/overview/',
            ),
            _StepRow(
              title: 'Explore SDK APIs',
              subtitle: 'Widgets and configuration for Flutter.',
              href: 'https://thunderid.dev/docs/next/sdks/flutter/overview/',
            ),
          ],
        ),
        const SizedBox(height: 32),
        BaseSignOutButton(
          builder: (context, isLoading) => Semantics(
            button: true,
            child: Container(
              constraints: const BoxConstraints(minHeight: kButtonHeight),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                border: Border.all(color: colors.edge),
                borderRadius: kRadius,
              ),
              child: isLoading
                  ? const SizedBox.square(
                      dimension: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : Text('Sign out', style: kButtonText.copyWith(color: colors.ink)),
            ),
          ),
        ),
        const SizedBox(height: 32),
        const AppFooter(),
      ],
    );
  }
}

class _SessionStats extends StatefulWidget {
  final int? signedInAt;
  final int? expiresAt;

  const _SessionStats({required this.signedInAt, required this.expiresAt});

  @override
  State<_SessionStats> createState() => _SessionStatsState();
}

class _SessionStatsState extends State<_SessionStats> {
  late final Timer _ticker;

  @override
  void initState() {
    super.initState();
    _ticker = Timer.periodic(const Duration(seconds: 1), (_) => setState(() {}));
  }

  @override
  void dispose() {
    _ticker.cancel();
    super.dispose();
  }

  String _formatTime(int? epochSeconds) {
    if (epochSeconds == null) return '…';
    final time = DateTime.fromMillisecondsSinceEpoch(epochSeconds * 1000);
    return MaterialLocalizations.of(context).formatTimeOfDay(
      TimeOfDay.fromDateTime(time),
      alwaysUse24HourFormat: MediaQuery.alwaysUse24HourFormatOf(context),
    );
  }

  @override
  Widget build(BuildContext context) {
    final expiresAt = widget.expiresAt;
    final secondsLeft =
        expiresAt == null ? null : expiresAt - DateTime.now().millisecondsSinceEpoch ~/ 1000;
    final signedIn = _Stat(label: 'Signed in at', value: _formatTime(widget.signedInAt));
    final expires = _Stat(
      label: 'Session expires in',
      value: _formatCountdown(secondsLeft),
      isUrgent: secondsLeft != null && secondsLeft < 300,
    );

    if (isLargeText(context)) {
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [signedIn, const SizedBox(height: 16), expires],
      );
    }
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [Expanded(child: signedIn), Expanded(child: expires)],
    );
  }
}

class _Stat extends StatelessWidget {
  final String label;
  final String value;
  final bool isUrgent;

  const _Stat({required this.label, required this.value, this.isUrgent = false});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return MergeSemantics(
      child: Container(
        padding: const EdgeInsets.only(top: 16),
        decoration: BoxDecoration(border: Border(top: BorderSide(color: colors.ink))),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              label,
              style: TextStyle(fontSize: 13, fontWeight: FontWeight.w500, color: colors.muted),
            ),
            const SizedBox(height: 6),
            Text(
              value,
              style: TextStyle(
                fontSize: 28,
                fontWeight: FontWeight.w600,
                letterSpacing: -0.84,
                fontFeatures: const [FontFeature.tabularFigures()],
                color: isUrgent ? colors.bad : colors.ink,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StepRow extends StatelessWidget {
  final String title;
  final String subtitle;
  final String href;

  const _StepRow({required this.title, required this.subtitle, required this.href});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return Semantics(
      link: true,
      child: InkWell(
        onTap: () => openLink(href),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 14),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w600,
                        color: colors.ink,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(subtitle, style: TextStyle(fontSize: 15, color: colors.muted)),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              Icon(Icons.arrow_outward, color: colors.muted, size: 18),
            ],
          ),
        ),
      ),
    );
  }
}
