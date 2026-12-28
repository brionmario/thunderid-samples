// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'dart:convert';
import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';
import 'package:thunderid_flutter/thunderid_flutter.dart';
import '../theme.dart';
import '../widgets.dart';

class TokenScreen extends StatefulWidget {
  final VoidCallback onBack;

  const TokenScreen({super.key, required this.onBack});

  @override
  State<TokenScreen> createState() => _TokenScreenState();
}

class _TokenScreenState extends State<TokenScreen> {
  String? _token;
  Map<String, dynamic>? _claims;
  bool _loading = true;
  String? _error;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_loading) {
      _loadToken();
    }
  }

  Future<void> _loadToken() async {
    final thunder = ThunderIDProvider.of(context);
    try {
      final token = await thunder.client.getAccessToken();
      if (!mounted) return;
      setState(() {
        _token = token;
        _claims = _decodeClaims(token);
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  /// Returns `null` for an opaque token, which has no claims to decode.
  Map<String, dynamic>? _decodeClaims(String token) {
    try {
      final parts = token.split('.');
      if (parts.length != 3) return null;
      final json = utf8.decode(base64Url.decode(base64Url.normalize(parts[1])));
      return jsonDecode(json) as Map<String, dynamic>;
    } catch (_) {
      return null;
    }
  }

  Future<void> _copyToken() async {
    await Clipboard.setData(ClipboardData(text: _token!));
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Token copied to clipboard'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    return PageBody(
      children: [
        BackLink(label: 'Home', onTap: widget.onBack),
        const SizedBox(height: 8),
        const PageTitle('Token debug'),
        const SizedBox(height: 16),
        const LeadText('The access token and every claim in its payload.'),
        if (_loading)
          const Padding(
            padding: EdgeInsets.all(40),
            child: Center(child: CircularProgressIndicator()),
          )
        else if (_error != null) ...[
          const SizedBox(height: 20),
          Text('Error: $_error', style: TextStyle(fontSize: 15, color: colors.bad)),
        ] else
          ..._buildToken(colors),
      ],
    );
  }

  List<Widget> _buildToken(AcmeColors colors) {
    final claims = _claims;
    final exp = claims?['exp'];
    final audience = claims?['aud'];
    final scopes = claims?['scope'] ?? claims?['scp'];
    final details = [
      ('Issuer', claims?['iss']),
      ('Audience', audience is List ? audience.join(', ') : audience),
      ('Scopes', scopes is List ? scopes.join(' ') : scopes),
    ];

    return [
      if (exp is num) ...[
        const SizedBox(height: 12),
        _TokenStatus(exp: exp.toInt()),
      ],
      const SizedBox(height: 28),
      Row(
        children: [
          const Expanded(child: SectionLabel('Access token')),
          Semantics(
            label: 'Copy access token',
            button: true,
            excludeSemantics: true,
            onTap: _copyToken,
            child: OutlinedButton(
              onPressed: _copyToken,
              style: OutlinedButton.styleFrom(
                minimumSize: const Size(64, 44),
                padding: const EdgeInsets.symmetric(horizontal: 16),
                textStyle: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
              ),
              child: const Text('Copy'),
            ),
          ),
        ],
      ),
      const SizedBox(height: 8),
      CodeBox(child: _RawToken(token: _token!)),
      const SizedBox(height: 28),
      if (claims == null)
        Text(
          'This access token is opaque, so it has no claims to decode.',
          style: TextStyle(fontSize: 15, color: colors.muted),
        )
      else ...[
        const SectionLabel('JWT payload'),
        const SizedBox(height: 8),
        CodeBox(
          child: SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: _HighlightedJson(value: claims),
          ),
        ),
        const SizedBox(height: 28),
        RuledRows(
          children: [
            for (final (label, value) in details)
              if (value != null)
                ValueRow(
                  label: label,
                  value: '$value',
                  valueStyle: kMono.copyWith(fontWeight: FontWeight.w400),
                ),
          ],
        ),
      ],
    ];
  }
}

class _TokenStatus extends StatelessWidget {
  final int exp;

  const _TokenStatus({required this.exp});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    final secondsLeft = exp - DateTime.now().millisecondsSinceEpoch ~/ 1000;
    final isExpired = secondsLeft <= 0;
    return Text(
      isExpired ? 'Expired' : 'Valid, expires in ${secondsLeft ~/ 60} min',
      style: TextStyle(
        fontSize: 15,
        fontWeight: FontWeight.w500,
        color: isExpired ? colors.bad : colors.ok,
      ),
    );
  }
}

/// The token with its header, payload and signature in different colors.
class _RawToken extends StatelessWidget {
  final String token;

  const _RawToken({required this.token});

  @override
  Widget build(BuildContext context) {
    final colors = AcmeColors.of(context);
    final parts = token.split('.');
    if (parts.length != 3) return Text(token);
    return Text.rich(
      TextSpan(
        children: [
          TextSpan(text: parts[0], style: TextStyle(color: colors.bad)),
          const TextSpan(text: '.'),
          TextSpan(text: parts[1], style: TextStyle(color: colors.link)),
          const TextSpan(text: '.'),
          TextSpan(text: parts[2], style: TextStyle(color: colors.ok)),
        ],
      ),
    );
  }
}

/// Pretty-prints JSON with its keys highlighted.
class _HighlightedJson extends StatelessWidget {
  static final _keyPattern = RegExp(r'^(\s*)("(?:[^"\\]|\\.)*")(:.*)$');

  final Map<String, dynamic> value;

  const _HighlightedJson({required this.value});

  @override
  Widget build(BuildContext context) {
    final keyStyle = TextStyle(color: AcmeColors.of(context).link);
    final lines = const JsonEncoder.withIndent('  ').convert(value).split('\n');
    return Text.rich(
      TextSpan(
        children: [
          for (final (index, line) in lines.indexed) ...[
            if (index > 0) const TextSpan(text: '\n'),
            if (_keyPattern.firstMatch(line) case final match?) ...[
              TextSpan(text: match[1]),
              TextSpan(text: match[2], style: keyStyle),
              TextSpan(text: match[3]),
            ] else
              TextSpan(text: line),
          ],
        ],
      ),
    );
  }
}
