import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../firebase_options.dart';
import '../theme/pink_theme.dart';

enum AuthMode { signIn, signUp, forgot }

class AuthScreen extends StatefulWidget {
  const AuthScreen({super.key});

  @override
  State<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends State<AuthScreen> {
  AuthMode _mode = AuthMode.signIn;
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _passwordCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();

  bool _loading = false;
  bool _obscurePassword = true;
  String? _error;
  String? _resetSentEmail;

  @override
  void dispose() {
    _nameCtrl.dispose();
    _emailCtrl.dispose();
    _passwordCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  void _switchMode(AuthMode next) {
    setState(() {
      _mode = next;
      _error = null;
      _resetSentEmail = null;
    });
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    setState(() {
      _loading = true;
      _error = null;
    });

    try {
      final auth = FirebaseAuth.instance;
      final email = _emailCtrl.text.trim();

      if (_mode == AuthMode.signIn) {
        await auth.signInWithEmailAndPassword(
          email: email,
          password: _passwordCtrl.text,
        );
      } else if (_mode == AuthMode.signUp) {
        final cred = await auth.createUserWithEmailAndPassword(
          email: email,
          password: _passwordCtrl.text,
        );
        final name = _nameCtrl.text.trim();
        await cred.user?.updateDisplayName(name);
        await DefaultFirebaseOptions.db
            .collection('users')
            .doc(cred.user!.uid)
            .set({
          'uid': cred.user!.uid,
          'displayName': name,
          'email': email,
          'skinType': 'Combination',
          'createdAt': FieldValue.serverTimestamp(),
        });
      } else {
        await auth.sendPasswordResetEmail(email: email);
        setState(() => _resetSentEmail = email);
      }
    } on FirebaseAuthException catch (e) {
      setState(() => _error = e.message ?? 'Authentication failed.');
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(20),
            child: Container(
              constraints: const BoxConstraints(maxWidth: 420),
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: PinkTheme.card,
                borderRadius: BorderRadius.circular(28),
                border: Border.all(color: PinkTheme.border),
                boxShadow: [
                  BoxShadow(
                    color: PinkTheme.primaryPink.withValues(alpha: 0.14),
                    blurRadius: 30,
                    offset: const Offset(0, 12),
                  ),
                ],
              ),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (_mode == AuthMode.forgot)
                      Align(
                        alignment: Alignment.centerLeft,
                        child: TextButton.icon(
                          onPressed: () => _switchMode(AuthMode.signIn),
                          icon: const Icon(Icons.arrow_back, size: 18),
                          label: const Text('Back to Sign In'),
                        ),
                      ),
                    Row(
                      children: [
                        Container(
                          width: 34,
                          height: 34,
                          decoration: BoxDecoration(
                            color: PinkTheme.primaryPink,
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: const Icon(
                            Icons.auto_awesome,
                            color: Colors.white,
                            size: 18,
                          ),
                        ),
                        const SizedBox(width: 10),
                        const Text(
                          'GlowUp',
                          style: TextStyle(
                            fontSize: 20,
                            fontWeight: FontWeight.w700,
                            color: PinkTheme.textPrimary,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Text(
                      _mode == AuthMode.signIn
                          ? 'Welcome back'
                          : _mode == AuthMode.signUp
                              ? 'Create account'
                              : 'Reset password',
                      style: Theme.of(context).textTheme.headlineSmall,
                    ),
                    const SizedBox(height: 6),
                    Text(
                      _mode == AuthMode.signIn
                          ? 'Sign in to open your skincare routine and cabinet.'
                          : _mode == AuthMode.signUp
                              ? 'Sign up with your email to save your GlowUp shelf.'
                              : 'Enter your email to receive a password reset link.',
                      style: const TextStyle(color: PinkTheme.textMuted),
                    ),
                    const SizedBox(height: 20),
                    if (_error != null)
                      Container(
                        margin: const EdgeInsets.only(bottom: 14),
                        padding: const EdgeInsets.all(12),
                        decoration: BoxDecoration(
                          color: PinkTheme.softPink,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: Text(
                          _error!,
                          style: const TextStyle(
                            color: Color(0xFF9C485B),
                            fontSize: 13,
                          ),
                        ),
                      ),
                    if (_resetSentEmail != null && _mode == AuthMode.forgot)
                      Column(
                        children: [
                          Text(
                            'Password reset link sent to $_resetSentEmail',
                            textAlign: TextAlign.center,
                            style: const TextStyle(fontWeight: FontWeight.w600),
                          ),
                          const SizedBox(height: 16),
                          FilledButton(
                            onPressed: () => _switchMode(AuthMode.signIn),
                            style: FilledButton.styleFrom(
                              backgroundColor: PinkTheme.primaryPink,
                              minimumSize: const Size.fromHeight(48),
                              shape: const StadiumBorder(),
                            ),
                            child: const Text('Return to Sign In'),
                          ),
                        ],
                      )
                    else ...[
                      if (_mode == AuthMode.signUp) ...[
                        TextFormField(
                          controller: _nameCtrl,
                          decoration: _inputDecoration('Full Name'),
                          validator: (v) =>
                              (v == null || v.trim().isEmpty) ? 'Required' : null,
                        ),
                        const SizedBox(height: 12),
                      ],
                      TextFormField(
                        controller: _emailCtrl,
                        keyboardType: TextInputType.emailAddress,
                        decoration: _inputDecoration('Email Address'),
                        validator: (v) => (v == null || !v.contains('@'))
                            ? 'Enter a valid email'
                            : null,
                      ),
                      if (_mode != AuthMode.forgot) ...[
                        const SizedBox(height: 12),
                        TextFormField(
                          controller: _passwordCtrl,
                          obscureText: _obscurePassword,
                          decoration: _inputDecoration('Password').copyWith(
                            suffixIcon: IconButton(
                              onPressed: () => setState(
                                () => _obscurePassword = !_obscurePassword,
                              ),
                              icon: Icon(
                                _obscurePassword
                                    ? Icons.visibility_outlined
                                    : Icons.visibility_off_outlined,
                              ),
                            ),
                          ),
                          validator: (v) => (v == null || v.length < 6)
                              ? 'Minimum 6 characters'
                              : null,
                        ),
                      ],
                      if (_mode == AuthMode.signUp) ...[
                        const SizedBox(height: 12),
                        TextFormField(
                          controller: _confirmCtrl,
                          obscureText: _obscurePassword,
                          decoration: _inputDecoration('Confirm Password'),
                          validator: (v) => v != _passwordCtrl.text
                              ? 'Passwords do not match'
                              : null,
                        ),
                      ],
                      if (_mode == AuthMode.signIn)
                        Align(
                          alignment: Alignment.centerRight,
                          child: TextButton(
                            onPressed: () => _switchMode(AuthMode.forgot),
                            child: const Text(
                              'Forgot password?',
                              style: TextStyle(color: PinkTheme.roseDark),
                            ),
                          ),
                        )
                      else
                        const SizedBox(height: 16),
                      FilledButton(
                        onPressed: _loading ? null : _submit,
                        style: FilledButton.styleFrom(
                          backgroundColor: PinkTheme.primaryPink,
                          minimumSize: const Size.fromHeight(48),
                          shape: const StadiumBorder(),
                        ),
                        child: Text(
                          _loading
                              ? 'Please wait...'
                              : _mode == AuthMode.signIn
                                  ? 'Sign In'
                                  : _mode == AuthMode.signUp
                                      ? 'Sign Up'
                                      : 'Send Reset Link',
                        ),
                      ),
                      if (_mode != AuthMode.forgot) ...[
                        const SizedBox(height: 14),
                        Wrap(
                          alignment: WrapAlignment.center,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            Text(
                              _mode == AuthMode.signIn
                                  ? 'New here?'
                                  : 'Already have an account?',
                              style: const TextStyle(color: PinkTheme.textMuted),
                            ),
                            TextButton(
                              onPressed: () => _switchMode(
                                _mode == AuthMode.signIn
                                    ? AuthMode.signUp
                                    : AuthMode.signIn,
                              ),
                              child: Text(
                                _mode == AuthMode.signIn
                                    ? 'Create an account'
                                    : 'Sign In',
                                style: const TextStyle(
                                  color: PinkTheme.roseDark,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ],
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  InputDecoration _inputDecoration(String label) {
    return InputDecoration(
      labelText: label,
      filled: true,
      fillColor: const Color(0xFFFDFBFC),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: PinkTheme.border),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: PinkTheme.border),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(16),
        borderSide: const BorderSide(color: PinkTheme.primaryPink),
      ),
    );
  }
}
