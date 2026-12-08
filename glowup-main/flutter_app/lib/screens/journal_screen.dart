import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../firebase_options.dart';
import '../theme/pink_theme.dart';

class JournalScreen extends StatefulWidget {
  const JournalScreen({
    super.key,
    required this.entries,
  });

  final List<QueryDocumentSnapshot<Map<String, dynamic>>> entries;

  @override
  State<JournalScreen> createState() => _JournalScreenState();
}

class _JournalScreenState extends State<JournalScreen> {
  final _noteCtrl = TextEditingController();
  String _mood = 'Glowing';
  int _hydration = 4;
  bool _saving = false;

  static const List<String> _moods = [
    'Glowing',
    'Hydrated',
    'Balanced',
    'Sensitive',
    'Dry',
  ];

  @override
  void dispose() {
    _noteCtrl.dispose();
    super.dispose();
  }

  Future<void> _saveEntry() async {
    final text = _noteCtrl.text.trim();
    if (text.isEmpty) return;
    final uid = FirebaseAuth.instance.currentUser?.uid;
    if (uid == null) return;

    setState(() => _saving = true);
    try {
      final docRef = DefaultFirebaseOptions.db
          .collection('users')
          .doc(uid)
          .collection('journalEntries')
          .doc();
      await docRef.set({
        'id': docRef.id,
        'ownerId': uid,
        'dateIso': DateFormat('yyyy-MM-dd').format(DateTime.now()),
        'mood': _mood,
        'hydration': _hydration,
        'note': text,
        'createdAt': FieldValue.serverTimestamp(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      _noteCtrl.clear();
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
      children: [
        const Text(
          'Skin Journal',
          style: TextStyle(
            fontSize: 28,
            fontWeight: FontWeight.w700,
            color: PinkTheme.textPrimary,
          ),
        ),
        const SizedBox(height: 4),
        const Text(
          'Track how your skin feels each day',
          style: TextStyle(color: PinkTheme.textMuted),
        ),
        const SizedBox(height: 16),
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
              const Text(
                "Today's Check-In",
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: _moods.map((m) {
                  final active = _mood == m;
                  return ChoiceChip(
                    label: Text(m),
                    selected: active,
                    onSelected: (_) => setState(() => _mood = m),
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
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Hydration Level',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                  ),
                  Text(
                    '$_hydration / 5',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: PinkTheme.roseDark,
                    ),
                  ),
                ],
              ),
              Slider(
                value: _hydration.toDouble(),
                min: 1,
                max: 5,
                divisions: 4,
                activeColor: PinkTheme.primaryPink,
                onChanged: (v) => setState(() => _hydration = v.round()),
              ),
              TextField(
                controller: _noteCtrl,
                maxLines: 3,
                decoration: InputDecoration(
                  hintText: 'How did your skin respond today?',
                  filled: true,
                  fillColor: const Color(0xFFFDFBFC),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(16),
                    borderSide: const BorderSide(color: PinkTheme.border),
                  ),
                ),
              ),
              const SizedBox(height: 14),
              FilledButton(
                onPressed: _saving ? null : _saveEntry,
                style: FilledButton.styleFrom(
                  backgroundColor: PinkTheme.primaryPink,
                  minimumSize: const Size.fromHeight(48),
                  shape: const StadiumBorder(),
                ),
                child: Text(_saving ? 'Saving...' : 'Save Journal Entry'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        if (widget.entries.isEmpty)
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 20),
            child: Center(
              child: Text(
                'No journal notes yet.',
                style: TextStyle(color: PinkTheme.textMuted),
              ),
            ),
          )
        else
          ...widget.entries.map((doc) {
            final d = doc.data();
            return Container(
              margin: const EdgeInsets.only(bottom: 12),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: PinkTheme.card,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: PinkTheme.border),
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${d['dateIso']} · ${d['mood']} · ${d['hydration']}/5 hydration',
                          style: const TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w700,
                            color: PinkTheme.roseDark,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(d['note']?.toString() ?? ''),
                      ],
                    ),
                  ),
                  IconButton(
                    onPressed: () => doc.reference.delete(),
                    icon: const Icon(
                      Icons.delete_outline,
                      size: 18,
                      color: PinkTheme.textMuted,
                    ),
                  ),
                ],
              ),
            );
          }),
      ],
    );
  }
}
