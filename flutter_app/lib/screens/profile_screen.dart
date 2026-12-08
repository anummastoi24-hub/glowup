import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../firebase_options.dart';
import '../theme/pink_theme.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({
    super.key,
    required this.routineCount,
    required this.productCount,
    this.user,
    this.onLoadStarter,
    this.onSignOut,
  });

  final int routineCount;
  final int productCount;
  final User? user;
  final Future<void> Function()? onLoadStarter;
  final Future<void> Function()? onSignOut;

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  final _formKey = GlobalKey<FormState>();
  late final TextEditingController _nameCtrl;
  String _skinType = 'Combination';
  bool _saving = false;
  bool _sendingReset = false;
  String? _statusMessage;
  String? _errorMessage;

  static const List<String> _skinTypes = [
    'Normal',
    'Dry',
    'Oily',
    'Combination',
    'Sensitive',
  ];

  @override
  void initState() {
    super.initState();
    final initialName = widget.user?.displayName?.trim().isNotEmpty == true
        ? widget.user!.displayName!
        : (widget.user?.email?.split('@').first ?? 'Anila Balouch');
    _nameCtrl = TextEditingController(text: initialName);
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    super.dispose();
  }

  String _initials(String name) {
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
    if (parts.isEmpty) return 'AB';
    if (parts.length == 1) {
      return parts.first.substring(0, parts.first.length >= 2 ? 2 : 1).toUpperCase();
    }
    return '${parts[0][0]}${parts[1][0]}'.toUpperCase();
  }

  Future<void> _saveProfile() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    final user = widget.user;
    if (user == null) return;

    setState(() {
      _saving = true;
      _statusMessage = null;
      _errorMessage = null;
    });

    try {
      final cleanName = _nameCtrl.text.trim();
      await user.updateDisplayName(cleanName);
      await DefaultFirebaseOptions.db.collection('users').doc(user.uid).update({
        'displayName': cleanName,
        'email': user.email ?? 'unknown@example.com',
        'skinType': _skinType,
      });
      if (mounted) {
        setState(() => _statusMessage = 'Profile updated.');
      }
    } catch (e) {
      if (mounted) {
        setState(() => _errorMessage = 'Could not update profile: $e');
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Future<void> _sendResetEmail() async {
    final email = widget.user?.email;
    if (email == null || email.isEmpty) return;

    setState(() {
      _sendingReset = true;
      _statusMessage = null;
      _errorMessage = null;
    });

    try {
      await FirebaseAuth.instance.sendPasswordResetEmail(email: email);
      if (mounted) {
        setState(() => _statusMessage = 'Password reset link sent to $email.');
      }
    } on FirebaseAuthException catch (e) {
      if (mounted) {
        setState(() => _errorMessage = e.message ?? 'Could not send reset email.');
      }
    } finally {
      if (mounted) setState(() => _sendingReset = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final displayName = _nameCtrl.text.trim().isNotEmpty ? _nameCtrl.text.trim() : 'Beautiful';
    final email = widget.user?.email ?? 'glowup@example.com';

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
      children: [
        const Text(
          'My Profile',
          style: TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w700,
            color: PinkTheme.textPrimary,
          ),
        ),
        const SizedBox(height: 4),
        const Text(
          'Your skin preferences and account',
          style: TextStyle(color: PinkTheme.textMuted),
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: PinkTheme.card,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: PinkTheme.border),
          ),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Row(
                  children: [
                    CircleAvatar(
                      radius: 28,
                      backgroundColor: PinkTheme.softPink,
                      child: Text(
                        _initials(displayName),
                        style: const TextStyle(
                          color: PinkTheme.textPrimary,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            displayName,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          Text(
                            email,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 12.5,
                              color: PinkTheme.textMuted,
                            ),
                          ),
                          Text(
                            '$_skinType skin · ${widget.routineCount} steps · ${widget.productCount} products',
                            style: const TextStyle(
                              fontSize: 11.5,
                              color: PinkTheme.roseDark,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 18),
                TextFormField(
                  controller: _nameCtrl,
                  decoration: const InputDecoration(labelText: 'Display Name'),
                  validator: (v) => (v == null || v.trim().length < 2)
                      ? 'Enter at least 2 characters'
                      : null,
                ),
                const SizedBox(height: 14),
                const Text(
                  'Skin Type',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _skinTypes.map((type) {
                    final active = _skinType == type;
                    return ChoiceChip(
                      label: Text(type),
                      selected: active,
                      onSelected: (_) => setState(() => _skinType = type),
                      selectedColor: PinkTheme.primaryPink,
                      backgroundColor: PinkTheme.canvas,
                      labelStyle: TextStyle(
                        color: active ? Colors.white : PinkTheme.textMuted,
                        fontWeight: FontWeight.w600,
                        fontSize: 12,
                      ),
                      shape: const StadiumBorder(),
                      side: BorderSide(
                        color: active ? PinkTheme.primaryPink : PinkTheme.border,
                      ),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _saving ? null : _saveProfile,
                  style: FilledButton.styleFrom(
                    backgroundColor: PinkTheme.primaryPink,
                    minimumSize: const Size.fromHeight(48),
                    shape: const StadiumBorder(),
                  ),
                  child: Text(_saving ? 'Saving...' : 'Save Profile'),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        if (_statusMessage != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Text(
              _statusMessage!,
              style: const TextStyle(color: Color(0xFF2B6E59), fontSize: 13),
            ),
          ),
        if (_errorMessage != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 10),
            child: Text(
              _errorMessage!,
              style: const TextStyle(color: Color(0xFF9C485B), fontSize: 13),
            ),
          ),
        Container(
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: PinkTheme.card,
            borderRadius: BorderRadius.circular(24),
            border: Border.all(color: PinkTheme.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (widget.onLoadStarter != null) ...[
                OutlinedButton.icon(
                  onPressed: () => widget.onLoadStarter!(),
                  icon: const Icon(Icons.auto_awesome),
                  label: const Text('Load Starter Routine & Cabinet'),
                  style: OutlinedButton.styleFrom(
                    foregroundColor: PinkTheme.textPrimary,
                    side: const BorderSide(color: PinkTheme.border),
                    minimumSize: const Size.fromHeight(48),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                ),
                const SizedBox(height: 10),
              ],
              OutlinedButton.icon(
                onPressed: _sendingReset ? null : _sendResetEmail,
                icon: const Icon(Icons.key_outlined),
                label: Text(_sendingReset ? 'Sending...' : 'Send Password Reset Email'),
                style: OutlinedButton.styleFrom(
                  foregroundColor: PinkTheme.textPrimary,
                  side: const BorderSide(color: PinkTheme.border),
                  minimumSize: const Size.fromHeight(48),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
              const SizedBox(height: 10),
              FilledButton.icon(
                onPressed: () async {
                  if (widget.onSignOut != null) {
                    await widget.onSignOut!();
                  } else {
                    await FirebaseAuth.instance.signOut();
                  }
                },
                icon: const Icon(Icons.logout),
                label: const Text('Sign Out'),
                style: FilledButton.styleFrom(
                  backgroundColor: PinkTheme.softPink,
                  foregroundColor: const Color(0xFFA95065),
                  minimumSize: const Size.fromHeight(48),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
