import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:glowup/screens/auth_screen.dart';
import 'package:glowup/screens/journal_screen.dart';
import 'package:glowup/screens/products_screen.dart';
import 'package:glowup/screens/profile_screen.dart';
import 'package:glowup/screens/routine_screen.dart';
import 'package:glowup/theme/pink_theme.dart';

void main() {
  testWidgets('GlowUp auth screen renders Sign In form without overflow',
      (WidgetTester tester) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));
    await tester.pumpWidget(
      MaterialApp(
        theme: PinkTheme.themeData,
        home: const AuthScreen(),
      ),
    );

    expect(find.text('GlowUp'), findsOneWidget);
    expect(find.text('Welcome back'), findsOneWidget);
    expect(find.text('Sign In'), findsOneWidget);
    expect(find.text('Forgot password?'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  testWidgets('GlowUp Routine, Products, Journal, and Profile screens render',
      (WidgetTester tester) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));

    await tester.pumpWidget(
      MaterialApp(
        theme: PinkTheme.themeData,
        home: Scaffold(
          body: RoutineScreen(
            routineTime: 'morning',
            onChangeTime: (_) {},
            steps: const [],
            onAddStep: () {},
          ),
        ),
      ),
    );
    expect(find.text('My Skincare Routine'), findsOneWidget);
    expect(find.text('Morning'), findsOneWidget);
    expect(find.text('Night'), findsOneWidget);

    await tester.pumpWidget(
      MaterialApp(
        theme: PinkTheme.themeData,
        home: Scaffold(
          body: ProductsScreen(
            products: const [],
            onAddProduct: () {},
          ),
        ),
      ),
    );
    expect(find.text('My Products'), findsOneWidget);
    expect(find.text('Add New Product'), findsOneWidget);

    await tester.pumpWidget(
      MaterialApp(
        theme: PinkTheme.themeData,
        home: const Scaffold(
          body: JournalScreen(entries: []),
        ),
      ),
    );
    expect(find.text('Skin Journal'), findsOneWidget);

    await tester.pumpWidget(
      MaterialApp(
        theme: PinkTheme.themeData,
        home: const Scaffold(
          body: ProfileScreen(
            routineCount: 5,
            productCount: 4,
          ),
        ),
      ),
    );
    expect(find.text('My Profile'), findsOneWidget);
    expect(find.text('Save Profile'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
