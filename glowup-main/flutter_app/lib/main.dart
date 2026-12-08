import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter/material.dart';
import 'firebase_options.dart';
import 'screens/auth_screen.dart';
import 'screens/todo_home_screen.dart';
import 'theme/pink_theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );
  runApp(const GlowupApp());
}

class GlowupApp extends StatelessWidget {
  const GlowupApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Glowup',
      debugShowCheckedModeBanner: false,
      theme: PinkTheme.themeData,
      home: StreamBuilder<User?>(
        stream: FirebaseAuth.instance.authStateChanges(),
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Scaffold(
              body: Center(
                child: CircularProgressIndicator(color: PinkTheme.primaryPink),
              ),
            );
          }
          if (snapshot.data != null) {
            return const TodoHomeScreen();
          }
          return const AuthScreen();
        },
      ),
    );
  }
}
