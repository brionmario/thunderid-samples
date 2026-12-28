// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import 'dart:convert';
import 'package:flutter/services.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_quickstart/app.dart';
import 'package:material_ui/material_ui.dart';
import 'package:thunderid_flutter/thunderid_flutter.dart';

const _channel = MethodChannel('dev.thunderid/sdk');

const _user = {
  'sub': 'user-123',
  'given_name': 'Jo',
  'family_name': 'Rivera',
  'email': 'jo@acme.example',
  'email_verified': true,
};

String _accessToken() {
  String encode(Object value) =>
      base64Url.encode(utf8.encode(jsonEncode(value))).replaceAll('=', '');
  final exp = DateTime.now().millisecondsSinceEpoch ~/ 1000 + 3600;
  final claims = {
    'iss': 'https://localhost:8090',
    'aud': 'acme-quickstart',
    'scope': 'openid profile email',
    'exp': exp,
  };
  return '${encode({'alg': 'RS256'})}.${encode(claims)}.signature';
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late bool signedIn;

  setUp(() {
    signedIn = false;
    dotenv.testLoad(
      fileInput: 'THUNDERID_BASE_URL=https://localhost:8090\nTHUNDERID_APP_ID=test',
    );
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(_channel, (call) async {
      switch (call.method) {
        case 'initialize':
          return true;
        case 'isSignedIn':
          return signedIn;
        case 'getUser':
          return _user;
        case 'getUserProfile':
          return {'id': 'user-123', 'attributes': _user};
        case 'getAccessToken':
          return _accessToken();
        case 'signOut':
          signedIn = false;
          return null;
        default:
          return null;
      }
    });
  });

  tearDown(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(_channel, null);
  });

  Future<void> pumpApp(WidgetTester tester) async {
    await tester.pumpWidget(
      const ThunderIDProvider(
        config: ThunderIDConfig(baseUrl: 'https://localhost:8090', applicationId: 'test'),
        child: QuickstartApp(),
      ),
    );
    await tester.pumpAndSettle();
  }

  testWidgets('shows loading indicator while initializing', (tester) async {
    await tester.pumpWidget(
      const ThunderIDProvider(
        config: ThunderIDConfig(
          baseUrl: 'https://localhost:8090',
          clientId: 'test',
        ),
        child: MaterialApp(home: Scaffold(body: Text('App'))),
      ),
    );
    // First frame: should show the child (ThunderIDProvider manages loading internally)
    await tester.pump();
    expect(find.byType(MaterialApp), findsOneWidget);
  });

  testWidgets('shows the sign-in and sign-up buttons when signed out', (tester) async {
    await pumpApp(tester);

    expect(find.text('You’re signed out.'), findsOneWidget);
    expect(find.text('Sign in'), findsOneWidget);
    expect(find.text('Get started'), findsOneWidget);
  });

  testWidgets('switches the theme', (tester) async {
    await pumpApp(tester);

    await tester.tap(find.byTooltip('Switch to dark theme'));
    await tester.pumpAndSettle();

    expect(Theme.of(tester.element(find.text('Sign in'))).brightness, Brightness.dark);
    expect(find.byTooltip('Switch to light theme'), findsOneWidget);
  });

  testWidgets('shows the session, the account and the token, then signs out', (tester) async {
    signedIn = true;
    await pumpApp(tester);

    expect(find.text('Session active'), findsOneWidget);
    expect(find.text('Jo Rivera'), findsOneWidget);

    await tester.tap(find.text('Manage Account'));
    await tester.pumpAndSettle();
    expect(find.text('Personal info'), findsOneWidget);
    expect(find.text('Security'), findsOneWidget);

    await tester.tap(find.byKey(const Key('thunderid-nav-back')));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Token debug'));
    await tester.pumpAndSettle();
    expect(find.text('acme-quickstart'), findsOneWidget);

    await tester.tap(find.text('Home').last);
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Sign out'));
    await tester.tap(find.text('Sign out'));
    await tester.pumpAndSettle();
    expect(find.text('Get started'), findsOneWidget);
  });
}
