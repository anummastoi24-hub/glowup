import 'package:flutter/material.dart';

class PinkTheme {
  static const Color canvas = Color(0xFFFDF8F8);
  static const Color card = Color(0xFFFFFFFF);
  static const Color primaryPink = Color(0xFFD48698);
  static const Color roseDark = Color(0xFFC5788C);
  static const Color softPink = Color(0xFFF8EAEF);
  static const Color morningCream = Color(0xFFFDF8EE);
  static const Color nightLavender = Color(0xFFF6F2FA);
  static const Color textPrimary = Color(0xFF2D2226);
  static const Color textMuted = Color(0xFF8C7A80);
  static const Color border = Color(0xFFF4E7EA);

  static Color categoryBackdrop(String category) {
    switch (category) {
      case 'Cleanser':
        return const Color(0xFFE4F0EF);
      case 'Toner':
        return const Color(0xFFE8EEF5);
      case 'Serum':
        return const Color(0xFFF7E8EC);
      case 'Moisturizer':
        return const Color(0xFFF6F2E1);
      case 'Sunscreen':
        return const Color(0xFFF9E9E0);
      default:
        return softPink;
    }
  }

  static ThemeData get themeData {
    return ThemeData(
      useMaterial3: true,
      scaffoldBackgroundColor: canvas,
      colorScheme: ColorScheme.fromSeed(
        seedColor: primaryPink,
        primary: primaryPink,
        surface: card,
      ),
      textTheme: const TextTheme(
        headlineSmall: TextStyle(
          fontSize: 26,
          fontWeight: FontWeight.w700,
          color: textPrimary,
        ),
        titleMedium: TextStyle(
          fontSize: 16,
          fontWeight: FontWeight.w600,
          color: textPrimary,
        ),
        bodyMedium: TextStyle(
          fontSize: 14,
          color: textPrimary,
        ),
      ),
    );
  }
}
