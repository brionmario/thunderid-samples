// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';
import 'theme.dart';

const _kSetupGuideUrl =
    'https://thunderid.dev/docs/getting-started/connect-your-application/flutter';

Future<void> openLink(String url) =>
    launchUrl(Uri.parse(url), mode: LaunchMode.externalApplication);

/// Whether text is enlarged so much that side-by-side columns should stack.
bool isLargeText(BuildContext context) => MediaQuery.textScalerOf(context).scale(1) > 1.3;

/// For titles and navigation: already large, or in a fixed space, so they grow less than body text.
TextScaler limitedTextScaler(BuildContext context) =>
    MediaQuery.textScalerOf(context).clamp(maxScaleFactor: 1.3);

class AppHeader extends StatelessWidget {
  final bool showThemeToggle;
  final Widget? account;

  const AppHeader({super.key, this.showThemeToggle = true, this.account});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 64),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: Row(
          children: [
            ExcludeSemantics(
              child: Container(
                width: 28,
                height: 28,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: colors.ink,
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  'A',
                  textScaler: TextScaler.noScaling,
                  style: TextStyle(
                    color: colors.background,
                    fontSize: 16,
                    height: 1,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                'ACME Quickstart',
                textScaler: limitedTextScaler(context),
                style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: colors.ink),
              ),
            ),
            if (showThemeToggle) const ThemeToggle(),
            if (account != null) ...[const SizedBox(width: 8), account!],
          ],
        ),
      ),
    );
  }
}

class ThemeToggle extends StatelessWidget {
  const ThemeToggle({super.key});

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return IconButton(
      onPressed: ThemeScope.of(context).onToggle,
      tooltip: isDark ? 'Switch to light theme' : 'Switch to dark theme',
      color: AcmeColors.of(context).ink,
      iconSize: 20,
      icon: Icon(isDark ? Icons.light_mode_outlined : Icons.dark_mode_outlined),
    );
  }
}

/// A scrolling page column, kept to a readable width on tablets.
class PageBody extends StatelessWidget {
  final List<Widget> children;

  const PageBody({super.key, required this.children});

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(24, 24, 24, 32),
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 640),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
        ),
      ),
    );
  }
}

class PageTitle extends StatelessWidget {
  final String text;
  final double size;

  const PageTitle(this.text, {super.key, this.size = 40});

  @override
  Widget build(BuildContext context) {
    return Semantics(
      header: true,
      child: Text(
        text,
        textScaler: limitedTextScaler(context),
        style: TextStyle(
          fontSize: size,
          height: 1.02,
          fontWeight: FontWeight.w700,
          letterSpacing: size * -0.04,
          color: AcmeColors.of(context).ink,
        ),
      ),
    );
  }
}

class LeadText extends StatelessWidget {
  final String text;

  const LeadText(this.text, {super.key});

  @override
  Widget build(BuildContext context) {
    return Text(
      text,
      style: TextStyle(fontSize: 17, height: 1.5, color: AcmeColors.of(context).muted),
    );
  }
}

class SectionLabel extends StatelessWidget {
  final String text;

  const SectionLabel(this.text, {super.key});

  @override
  Widget build(BuildContext context) {
    return Semantics(
      header: true,
      child: Text(
        text,
        style: TextStyle(
          fontSize: 13,
          height: 1.5,
          fontWeight: FontWeight.w500,
          color: AcmeColors.of(context).muted,
        ),
      ),
    );
  }
}

/// Rows with thin rules between them and a black rule on top.
class RuledRows extends StatelessWidget {
  final List<Widget> children;

  const RuledRows({super.key, required this.children});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Divider(height: 1, thickness: 1, color: colors.ink),
        for (final child in children) ...[
          child,
          Divider(height: 1, thickness: 1, color: colors.line),
        ],
      ],
    );
  }
}

/// A label on the left and its value on the right, read out as one item. The value moves below
/// the label when they don't fit on one line.
class ValueRow extends StatelessWidget {
  final String label;
  final String value;
  final TextStyle? valueStyle;

  const ValueRow({super.key, required this.label, required this.value, this.valueStyle});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return MergeSemantics(
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 14),
        child: Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 24,
          children: [
            Text(
              label,
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w500, color: colors.muted),
            ),
            Text(
              value,
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: colors.ink)
                  .merge(valueStyle),
            ),
          ],
        ),
      ),
    );
  }
}

class CodeBox extends StatelessWidget {
  final Widget child;

  const CodeBox({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
      decoration: BoxDecoration(color: colors.soft, borderRadius: kRadius),
      child: DefaultTextStyle.merge(style: kMono.copyWith(color: colors.ink), child: child),
    );
  }
}

/// Back control used by every screen nested under the home tab.
///
/// It carries a fixed Semantics id rather than relying on [label] text for E2E targeting, since
/// that text differs per screen. One shared id is unambiguous here: exactly one of these is ever
/// on screen at a time.
class BackLink extends StatelessWidget {
  final String label;
  final VoidCallback onTap;

  const BackLink({super.key, required this.label, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return Align(
      alignment: Alignment.centerLeft,
      child: Semantics(
        identifier: 'thunderid-nav-back',
        button: true,
        // The chevron glyph carries its own built-in padding, so the tap target's box left edge
        // doesn't line up with the text below it. Shifting the whole control left compensates,
        // rather than a negative Padding, which Flutter rejects.
        child: Transform.translate(
          offset: const Offset(-7, 0),
          child: InkWell(
            key: const Key('thunderid-nav-back'),
            onTap: onTap,
            borderRadius: kRadius,
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 44),
              child: Padding(
                padding: const EdgeInsets.only(right: 8),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.chevron_left, color: colors.muted, size: 24),
                    const SizedBox(width: 2),
                    Text(
                      label,
                      style: TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w500,
                        color: colors.muted,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class AppFooter extends StatelessWidget {
  const AppFooter({super.key});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Divider(height: 1, thickness: 1, color: colors.line),
        const SizedBox(height: 4),
        Row(
          children: [
            const FlutterLogo(size: 18),
            const SizedBox(width: 8),
            Expanded(
              child: Text(
                'Flutter',
                style: TextStyle(fontSize: 14, fontWeight: FontWeight.w500, color: colors.ink),
              ),
            ),
            Semantics(
              link: true,
              child: InkWell(
                onTap: () => openLink(_kSetupGuideUrl),
                borderRadius: kRadius,
                child: Container(
                  constraints: const BoxConstraints(minHeight: 44),
                  alignment: Alignment.center,
                  child: Text(
                    'Setup guide',
                    style: TextStyle(
                      fontSize: 14,
                      color: colors.link,
                      decoration: TextDecoration.underline,
                      decorationColor: colors.link,
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
        Text.rich(
          TextSpan(
            text: 'base URL ',
            children: [
              TextSpan(
                text: dotenv.env['THUNDERID_BASE_URL'],
                style: TextStyle(color: colors.ink),
              ),
            ],
          ),
          style: kMono.copyWith(color: colors.muted),
        ),
      ],
    );
  }
}
