import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../firebase_options.dart';
import '../theme/pink_theme.dart';

class AddProductScreen extends StatefulWidget {
  const AddProductScreen({super.key});

  @override
  State<AddProductScreen> createState() => _AddProductScreenState();
}

class _AddProductScreenState extends State<AddProductScreen> {
  final _formKey = GlobalKey<FormState>();
  final _nameCtrl = TextEditingController();
  final _brandCtrl = TextEditingController();
  String _category = 'Serum';
  bool _addToRoutine = true;
  bool _saving = false;

  static const List<String> _categories = [
    'Cleanser',
    'Toner',
    'Serum',
    'Moisturizer',
    'Sunscreen',
  ];

  @override
  void dispose() {
    _nameCtrl.dispose();
    _brandCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return;

    setState(() => _saving = true);
    try {
      final docRef = DefaultFirebaseOptions.db
          .collection('users')
          .doc(uid)
          .collection('products')
          .doc();

      await docRef.set({
        'id': docRef.id,
        'ownerId': uid,
        'name': _nameCtrl.text.trim(),
        'brand': _brandCtrl.text.trim(),
        'category': _category,
        'addedToRoutine': _addToRoutine,
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      if (mounted) Navigator.of(context).pop();
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: PinkTheme.canvas,
        elevation: 0,
        centerTitle: true,
        title: const Text(
          'Add New Product',
          style: TextStyle(color: PinkTheme.textPrimary, fontWeight: FontWeight.w700),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Container(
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
                TextFormField(
                  controller: _nameCtrl,
                  decoration: const InputDecoration(labelText: 'Product Name'),
                  validator: (v) =>
                      (v == null || v.trim().isEmpty) ? 'Enter a product name' : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _brandCtrl,
                  decoration: const InputDecoration(labelText: 'Brand'),
                  validator: (v) =>
                      (v == null || v.trim().isEmpty) ? 'Enter a brand name' : null,
                ),
                const SizedBox(height: 16),
                const Text(
                  'Category',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _categories.map((cat) {
                    final selected = _category == cat;
                    return ChoiceChip(
                      label: Text(cat),
                      selected: selected,
                      onSelected: (_) => setState(() => _category = cat),
                      selectedColor: PinkTheme.primaryPink,
                      backgroundColor: PinkTheme.canvas,
                      labelStyle: TextStyle(
                        color: selected ? Colors.white : PinkTheme.textMuted,
                        fontWeight: FontWeight.w600,
                        fontSize: 12,
                      ),
                      shape: const StadiumBorder(),
                      side: BorderSide(
                        color: selected ? PinkTheme.primaryPink : PinkTheme.border,
                      ),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 12),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  value: _addToRoutine,
                  activeThumbColor: PinkTheme.primaryPink,
                  title: const Text(
                    'Mark as added to routine',
                    style: TextStyle(fontSize: 14, color: PinkTheme.textPrimary),
                  ),
                  onChanged: (val) => setState(() => _addToRoutine = val),
                ),
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _saving ? null : _save,
                  style: FilledButton.styleFrom(
                    backgroundColor: PinkTheme.primaryPink,
                    minimumSize: const Size.fromHeight(48),
                    shape: const StadiumBorder(),
                  ),
                  child: Text(_saving ? 'Saving...' : 'Save Product'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class AddRoutineStepScreen extends StatefulWidget {
  const AddRoutineStepScreen({
    super.key,
    required this.initialTimeOfDay,
    required this.nextOrder,
  });

  final String initialTimeOfDay;
  final int nextOrder;

  @override
  State<AddRoutineStepScreen> createState() => _AddRoutineStepScreenState();
}

class _AddRoutineStepScreenState extends State<AddRoutineStepScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleCtrl = TextEditingController();
  final _noteCtrl = TextEditingController(text: 'Apply gently');
  late String _timeOfDay;
  String _category = 'Serum';
  bool _saving = false;

  static const List<String> _categories = [
    'Cleanser',
    'Toner',
    'Serum',
    'Moisturizer',
    'Sunscreen',
  ];

  @override
  void initState() {
    super.initState();
    _timeOfDay = widget.initialTimeOfDay;
  }

  @override
  void dispose() {
    _titleCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return;

    setState(() => _saving = true);
    try {
      final docRef = DefaultFirebaseOptions.db
          .collection('users')
          .doc(uid)
          .collection('routineSteps')
          .doc();

      await docRef.set({
        'id': docRef.id,
        'ownerId': uid,
        'title': _titleCtrl.text.trim(),
        'category': _category,
        'timeOfDay': _timeOfDay,
        'stepOrder': widget.nextOrder,
        'note': _noteCtrl.text.trim(),
        'completed': false,
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      if (mounted) Navigator.of(context).pop();
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: PinkTheme.canvas,
        elevation: 0,
        centerTitle: true,
        title: const Text(
          'Add Routine Step',
          style: TextStyle(color: PinkTheme.textPrimary, fontWeight: FontWeight.w700),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Container(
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
                TextFormField(
                  controller: _titleCtrl,
                  decoration: const InputDecoration(labelText: 'Product / Step Name'),
                  validator: (v) =>
                      (v == null || v.trim().isEmpty) ? 'Enter a step name' : null,
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _noteCtrl,
                  decoration: const InputDecoration(labelText: 'Application Note'),
                ),
                const SizedBox(height: 16),
                const Text(
                  'Routine Time',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  children: [
                    ChoiceChip(
                      label: const Text('Morning'),
                      selected: _timeOfDay == 'morning',
                      onSelected: (_) => setState(() => _timeOfDay = 'morning'),
                      selectedColor: PinkTheme.primaryPink,
                      backgroundColor: PinkTheme.canvas,
                      labelStyle: TextStyle(
                        color: _timeOfDay == 'morning' ? Colors.white : PinkTheme.textMuted,
                        fontWeight: FontWeight.w600,
                      ),
                      shape: const StadiumBorder(),
                    ),
                    ChoiceChip(
                      label: const Text('Night'),
                      selected: _timeOfDay == 'night',
                      onSelected: (_) => setState(() => _timeOfDay = 'night'),
                      selectedColor: PinkTheme.primaryPink,
                      backgroundColor: PinkTheme.canvas,
                      labelStyle: TextStyle(
                        color: _timeOfDay == 'night' ? Colors.white : PinkTheme.textMuted,
                        fontWeight: FontWeight.w600,
                      ),
                      shape: const StadiumBorder(),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                const Text(
                  'Step Category',
                  style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: _categories.map((cat) {
                    final selected = _category == cat;
                    return ChoiceChip(
                      label: Text(cat),
                      selected: selected,
                      onSelected: (_) => setState(() => _category = cat),
                      selectedColor: PinkTheme.primaryPink,
                      backgroundColor: PinkTheme.canvas,
                      labelStyle: TextStyle(
                        color: selected ? Colors.white : PinkTheme.textMuted,
                        fontWeight: FontWeight.w600,
                        fontSize: 12,
                      ),
                      shape: const StadiumBorder(),
                      side: BorderSide(
                        color: selected ? PinkTheme.primaryPink : PinkTheme.border,
                      ),
                    );
                  }).toList(),
                ),
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: _saving ? null : _save,
                  style: FilledButton.styleFrom(
                    backgroundColor: PinkTheme.primaryPink,
                    minimumSize: const Size.fromHeight(48),
                    shape: const StadiumBorder(),
                  ),
                  child: Text(_saving ? 'Saving...' : 'Add Step'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
